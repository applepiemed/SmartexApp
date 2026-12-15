// SMARTEX DF: ежедневная сводка календаря (Vercel Cron, 08:10 по Актобе).
// Каждому сотруднику одним уведомлением: свои события (по выбранным «напомнить за …») и сроки задач (по его настройкам).
const admin = require('firebase-admin');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const DB_ID = 'default';
let ready = false;
function init() { if (ready) return; const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT); if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(sa) }); ready = true; }
async function send(db, uid, { title, body, tag, go }) {
  const s = await db.doc(`push_tokens/${uid}`).get(); const tokens = ((s.data() || {}).tokens || []); if (!tokens.length) return 0;
  const res = await admin.messaging().sendEachForMulticast({ tokens, data: { title, body: String(body).slice(0, 180), tag: tag || '', go: go || '', url: go ? './?go=' + go : './' }, webpush: { headers: { Urgency: 'high', TTL: '43200' } } });
  const bad = []; res.responses.forEach((r, i) => { const c = r.error && r.error.code; if (c === 'messaging/registration-token-not-registered' || c === 'messaging/invalid-registration-token') bad.push(tokens[i]); });
  if (bad.length) await db.doc(`push_tokens/${uid}`).update({ tokens: FieldValue.arrayRemove(...bad) });
  return res.successCount;
}
const ymd = (d) => d.toISOString().slice(0, 10);
const addDays = (key, n) => ymd(new Date(Date.parse(key + 'T00:00:00Z') + n * 864e5));
const when = (n) => (n === 0 ? 'сегодня' : n === 1 ? 'завтра' : `через ${n} дн.`);
module.exports = async (req, res) => {
  try {
    if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).json({ error: 'unauthorized' });
    init(); const db = getFirestore(admin.app(), DB_ID);
    const today = ymd(new Date(Date.now() + 5 * 3600e3)), flag = db.doc('settings/cal_sent');
    if (!(req.query && req.query.force === '1') && ((await flag.get()).data() || {}).date === today) return res.json({ skipped: 'already sent', today });
    const emps = (await db.collection('employees').get()).docs.map((d) => ({ id: d.id, ...d.data() })).filter((e) => e.group !== 'guard' && e.group !== 'labor');
    const prefs = {}; (await db.collection('user_prefs').get()).docs.forEach((d) => { prefs[d.id] = d.data(); });
    const P = (u) => ({ tasks: true, days: [1, 0], events: true, ...((prefs[u] || {}).calp || {}) });
    const lines = {}; const add = (u, l) => (lines[u] = lines[u] || []).push(l);
    // события календаря
    const horizon = addDays(today, 30);
    (await db.collection('cal_events').where('date', '>=', today).where('date', '<=', horizon).get()).docs.forEach((d) => {
      const e = d.data(); if (!e.uid || P(e.uid).events === false) return;
      const n = Math.round((Date.parse(e.date + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 864e5);
      if ((e.remind && e.remind.length ? e.remind : [0]).includes(n)) add(e.uid, `${e.kind === 'contract' ? 'Договор' : 'Событие'}: ${e.title} — ${when(n)}${e.time ? ' в ' + e.time : ''}`);
    });
    // сроки задач
    const maxN = 30; const tasks = (await db.collection('tasks').where('due', '>=', today).where('due', '<=', addDays(today, maxN)).get()).docs.map((d) => ({ id: d.id, ...d.data() }));
    const reps = {}; (await db.collection('reports').get()).docs.forEach((d) => { const r = d.data(); if (r.status === 'done') reps[r.task_id + '|' + r.user_id] = 1; });
    for (const x of tasks) {
      const n = Math.round((Date.parse(x.due + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 864e5);
      let rc = []; if (x.cur_uid) rc = x.done ? [] : [x.cur_uid]; else if (x.to === 'all') rc = emps.map((e) => e.id); else if (emps.some((e) => e.id === x.to)) rc = [x.to]; else rc = emps.filter((e) => e.group === x.to).map((e) => e.id);
      for (const u of rc) { if (u === x.author_uid || reps[x.id + '|' + u]) continue; const p = P(u); if (p.tasks === false || !(p.days || []).includes(n)) continue; if (((prefs[u] || {}).closed || {})['t_' + (x.batch || x.id)]) continue; add(u, `Срок задачи: ${x.title} — ${when(n)}`); }
    }
    let sent = 0, users = 0;
    for (const [u, l] of Object.entries(lines)) { users++; sent += await send(db, u, { title: 'Календарь', body: l.length > 3 ? l.slice(0, 3).join('\n') + `\n…и ещё ${l.length - 3}` : l.join('\n'), tag: 'cal_' + today, go: 'mycal' }); }
    await flag.set({ date: today, users, at: FieldValue.serverTimestamp() });
    return res.json({ ok: true, today, users, sent });
  } catch (e) { console.error(e); return res.status(500).json({ error: String(e && e.message || e) }); }
};
