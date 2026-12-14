// SMARTEX DF: ежедневная рассылка о днях рождения (Vercel Cron, 08:00 по Актобе).
// Сотрудникам: «С днём рождения, ИМЯ!». Самому именинникам: поздравление. Менеджеру по персоналу и директору: напоминание о завтрашних.
const admin = require('firebase-admin');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const DB_ID = 'default';
let ready = false;
function init() { if (ready) return; const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT); if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(sa) }); ready = true; }
async function tokensOf(db, uids) {
  const out = [];
  await Promise.all([...new Set(uids)].map(async (u) => { const s = await db.doc(`push_tokens/${u}`).get(); ((s.data() || {}).tokens || []).forEach((token) => out.push({ uid: u, token })); }));
  return out;
}
async function send(db, uids, { title, body, tag, go }) {
  const list = await tokensOf(db, uids); if (!list.length) return 0;
  const res = await admin.messaging().sendEachForMulticast({ tokens: list.map((x) => x.token), data: { title, body: String(body).slice(0, 160), tag: tag || '', go: go || '', url: go ? './?go=' + go : './' }, webpush: { headers: { Urgency: 'high', TTL: '43200' } } });
  const bad = {};
  res.responses.forEach((r, i) => { const c = r.error && r.error.code; if (c === 'messaging/registration-token-not-registered' || c === 'messaging/invalid-registration-token') (bad[list[i].uid] = bad[list[i].uid] || []).push(list[i].token); });
  await Promise.all(Object.entries(bad).map(([u, t]) => db.doc(`push_tokens/${u}`).update({ tokens: FieldValue.arrayRemove(...t) })));
  return res.successCount;
}
const leap = (y) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
const mdOf = (d) => `${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
function mds(d) { const a = [mdOf(d)]; if (a[0] === '02-28' && !leap(d.getUTCFullYear())) a.push('02-29'); return a; }
module.exports = async (req, res) => {
  try {
    if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).json({ error: 'unauthorized' });
    init(); const db = getFirestore(admin.app(), DB_ID);
    const now = new Date(Date.now() + 5 * 3600e3), key = now.toISOString().slice(0, 10), flag = db.doc('settings/bday_sent');
    if (req.query && req.query.force !== '1' && ((await flag.get()).data() || {}).date === key) return res.json({ skipped: 'already sent', key });
    const emps = (await db.collection('employees').get()).docs.map((d) => ({ id: d.id, ...d.data() })).filter((e) => e.group !== 'guard');
    const all = emps.map((e) => e.id), hr = emps.filter((e) => e.group === 'hr' || e.role === 'admin').map((e) => e.id);
    const get = async (d) => { const out = []; for (const md of mds(d)) (await db.collection('birthdays').where('md', '==', md).get()).docs.forEach((x) => out.push(x.data())); return out; };
    const today = await get(now), tmrw = await get(new Date(now.getTime() + 864e5));
    let sent = 0;
    for (const b of today) {
      sent += await send(db, all.filter((u) => u !== b.uid), { title: 'SMARTEX DF', body: `С днём рождения, ${b.name}!`, tag: 'bd_' + key + '_' + (b.uid || b.name), go: 'home' });
      if (b.uid) sent += await send(db, [b.uid], { title: 'SMARTEX DF', body: 'Поздравляем вас с днём рождения!', tag: 'bds_' + key, go: 'home' });
    }
    if (tmrw.length) sent += await send(db, hr, { title: 'Завтра день рождения', body: tmrw.map((b) => b.name).join(', '), tag: 'bdt_' + key, go: 'bdays' });
    await flag.set({ date: key, today: today.length, tomorrow: tmrw.length, at: FieldValue.serverTimestamp() });
    return res.json({ ok: true, key, today: today.length, tomorrow: tmrw.length, sent });
  } catch (e) { console.error(e); return res.status(500).json({ error: String(e && e.message || e) }); }
};
