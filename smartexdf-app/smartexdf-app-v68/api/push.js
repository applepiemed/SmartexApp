// SMARTEX DF: отправка push-уведомлений (Firebase Cloud Messaging) через Vercel, без тарифа Blaze.
// Приложение после отправки сообщения / согласования / записи в ленте вызывает POST /api/push
// с токеном входа Firebase. Функция проверяет токен, сама читает данные из Firestore, определяет
// адресатов и отправляет push. Адресатов клиент не передаёт, поэтому подделать рассылку нельзя.
const admin = require('firebase-admin');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

const DB_ID = 'default';
let ready = false;
function init() {
  if (ready) return;
  const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(sa) });
  ready = true;
}
const ms = (t) => (t && t.toMillis ? t.toMillis() : 0);

async function tokensOf(db, uids) {
  const out = [];
  await Promise.all([...new Set(uids)].map(async (u) => {
    const s = await db.doc(`push_tokens/${u}`).get();
    ((s.data() || {}).tokens || []).forEach((token) => out.push({ uid: u, token }));
  }));
  return out;
}

async function send(db, uids, { title, body, tag, go }) {
  const list = await tokensOf(db, uids);
  if (!list.length) return 0;
  const res = await admin.messaging().sendEachForMulticast({
    tokens: list.map((x) => x.token),
    data: { title: String(title || 'SMARTEX DF'), body: String(body || '').slice(0, 160), tag: tag || '', go: go || '', url: go ? './?go=' + go : './' },
    webpush: { headers: { Urgency: 'high', TTL: '86400' } },
  });
  const bad = {};
  res.responses.forEach((r, i) => {
    const c = r.error && r.error.code;
    if (c === 'messaging/registration-token-not-registered' || c === 'messaging/invalid-registration-token') (bad[list[i].uid] = bad[list[i].uid] || []).push(list[i].token);
  });
  await Promise.all(Object.entries(bad).map(([u, t]) => db.doc(`push_tokens/${u}`).update({ tokens: FieldValue.arrayRemove(...t) })));
  return res.successCount;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    init();
    const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
    if (!m) return res.status(401).json({ error: 'no token' });
    let uid; try { uid = (await admin.auth().verifyIdToken(m[1])).uid; } catch (_) { return res.status(401).json({ error: 'bad token' }); }
    const db = getFirestore(admin.app(), DB_ID);
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const emp = (await db.doc(`employees/${uid}`).get()).data();
    if (!emp) return res.status(403).json({ error: 'not an employee' });
    const now = Date.now();

    if (body.type === 'chat') {
      const id = String(body.chat || ''), snap = await db.doc(`chats/${id}`).get(), c = snap.data();
      if (!c || !(c.members || []).includes(uid) || c.last_from !== uid || now - ms(c.last_at) > 120000) return res.json({ sent: 0 });
      const to = c.members.filter((u) => u !== uid);
      const n = await send(db, to, { title: c.group ? `${c.name}: ${emp.name}` : emp.name, body: c.last_text, tag: 'chat_' + id, go: 'chats' });
      return res.json({ sent: n });
    }

    if (body.type === 'appr') {
      const q = await db.collection('approvals').where('batch', '==', String(body.batch || '')).get();
      const docs = q.docs.filter((d) => d.data().from_uid === uid && !d.data().pushed && now - ms(d.data().created_at) < 300000);
      if (!docs.length) return res.json({ sent: 0 });
      const x = docs[0].data();
      const n = await send(db, docs.map((d) => d.data().to_uid), { title: 'На согласование', body: `${emp.name}: ${x.title}`, tag: 'ap_' + body.batch, go: 'appr' });
      const ob = [...new Set(docs.flatMap((d) => d.data().observer_uids || []))].filter((u) => u !== uid && !docs.some((d) => d.data().to_uid === u));
      const n2 = ob.length ? await send(db, ob, { title: 'Вы наблюдатель', body: `${emp.name}: ${x.title}`, tag: 'apo_' + body.batch, go: 'appr' }) : 0;
      await Promise.all(docs.map((d) => d.ref.update({ pushed: true })));
      return res.json({ sent: n + n2 });
    }

    if (body.type === 'post') {
      const q = await db.collection('announcements').where('batch', '==', String(body.batch || '')).get();
      const docs = q.docs.filter((d) => d.data().author_uid === uid && !d.data().pushed && now - ms(d.data().created_at) < 300000);
      if (!docs.length) return res.json({ sent: 0 });
      const emps = (await db.collection('employees').get()).docs.map((d) => ({ id: d.id, ...d.data() })), ids = new Set();
      docs.forEach((d) => { const to = d.data().to; if (!to || to === 'all') emps.forEach((e) => ids.add(e.id)); else if (emps.some((e) => e.id === to)) ids.add(to); else emps.filter((e) => e.group === to).forEach((e) => ids.add(e.id)); });
      ids.delete(uid);
      const a = docs[0].data();
      const n = await send(db, [...ids], { title: a.title || 'SMARTEX DF', body: a.text || '', tag: 'pn_' + body.batch, go: 'feed' });
      await Promise.all(docs.map((d) => d.ref.update({ pushed: true })));
      return res.json({ sent: n });
    }

    if (body.type === 'disc') {
      const ref = db.doc(`discuss/${String(body.id || '')}`), d = (await ref.get()).data();
      if (!d || d.from !== uid || d.pushed || now - ms(d.at) > 120000) return res.json({ sent: 0 });
      const n = await send(db, (d.parts || []).filter((u) => u !== uid), { title: '💬 ' + (d.ttl || 'Обсуждение'), body: `${emp.name}: ${d.text || ((d.files || []).length ? '🎤 Голосовое сообщение' : '')}`, tag: 'dsc_' + d.thread, go: d.kind === 'appr' ? 'appr' : 'tasks' });
      await ref.update({ pushed: true });
      return res.json({ sent: n });
    }

    if (body.type === 'tstat') {
      const r = (await db.doc(`reports/${String(body.report || '')}`).get()).data();
      if (!r || r.user_id !== uid || !r.task_author || r.task_author === uid || now - ms(r.updated_at) > 120000) return res.json({ sent: 0 });
      const L = { progress: 'в работе', blocked: 'нужна помощь', done: 'выполнено' };
      const n = await send(db, [r.task_author], { title: 'Задача: ' + (L[r.status] || 'обновлена'), body: `${emp.name}: ${r.task_title || ''}`, tag: 'ts_' + body.report, go: 'tasks' });
      return res.json({ sent: n });
    }

    if (body.type === 'apdec') {
      const a = (await db.doc(`approvals/${String(body.id || '')}`).get()).data();
      if (!a || a.to_uid !== uid || !['approved', 'rejected'].includes(a.status) || now - ms(a.decided_at) > 120000) return res.json({ sent: 0 });
      const to = [...new Set([a.from_uid, ...(a.rcpt_uids || []), ...(a.observer_uids || [])])].filter((u) => u !== uid);
      const n = await send(db, to, { title: a.status === 'approved' ? '✅ Согласовано' : '⛔ Отклонено', body: `${emp.name}: ${a.title}`, tag: 'ad_' + body.id, go: 'appr' });
      return res.json({ sent: n });
    }

    if (body.type === 'task') {
      const q = await db.collection('tasks').where('batch', '==', String(body.batch || '')).get();
      const docs = q.docs.filter((d) => d.data().author_uid === uid && !d.data().pushed && now - ms(d.data().created_at) < 300000);
      if (!docs.length) return res.json({ sent: 0 });
      const emps = (await db.collection('employees').get()).docs.map((d) => ({ id: d.id, ...d.data() })), ids = new Set();
      docs.forEach((d) => { const to = d.data().to; if (!to || to === 'all') emps.forEach((e) => ids.add(e.id)); else if (emps.some((e) => e.id === to)) ids.add(to); else emps.filter((e) => e.group === to).forEach((e) => ids.add(e.id)); });
      ids.delete(uid);
      const a = docs[0].data();
      const n = await send(db, [...ids], { title: 'Новая задача', body: `${emp.name}: ${a.title || ''}`, tag: 'tk_' + body.batch, go: 'tasks' });
      await Promise.all(docs.map((d) => d.ref.update({ pushed: true })));
      return res.json({ sent: n });
    }

    if (body.type === 'tchain') {
      const tref = db.doc(`tasks/${String(body.id || '')}`), d = (await tref.get()).data();
      const last = d && (d.history || [])[(d.history || []).length - 1];
      if (!d || !last || last.uid !== uid || now - (+last.at || 0) > 120000 || last.pushed || d.tc_pushed === last.at) return res.json({ sent: 0 });
      await tref.update({ tc_pushed: last.at });
      let n = 0;
      if (d.cur_uid && d.cur_uid !== uid) n += await send(db, [d.cur_uid], { title: 'Вам передана задача', body: `${emp.name} → ${d.title || ''}`, tag: 'tc_' + body.id, go: 'tasks' });
      if (d.author_uid && d.author_uid !== uid && d.author_uid !== d.cur_uid) n += await send(db, [d.author_uid], { title: d.done ? 'Задача завершена' : 'Задача передана дальше', body: `${emp.name}: ${d.title || ''}`, tag: 'tca_' + body.id, go: 'tasks' });
      return res.json({ sent: n });
    }

    if (body.type === 'tdue') {
      const q = await db.collection('tasks').where('batch', '==', String(body.batch || '')).get();
      const docs = q.docs.filter((d) => { const x = d.data(); return (x.author_uid === uid || emp.role === 'admin') && !x.due_pushed && now - ms(x.due_changed_at) < 120000; });
      if (!docs.length) return res.json({ sent: 0 });
      const emps = (await db.collection('employees').get()).docs.map((d) => ({ id: d.id, ...d.data() })), ids = new Set();
      docs.forEach((d) => { const x = d.data(); if ((x.rcpt_uids || []).length) x.rcpt_uids.forEach((u) => ids.add(u)); else { const to = x.to; if (!to || to === 'all') emps.forEach((e) => ids.add(e.id)); else if (emps.some((e) => e.id === to)) ids.add(to); else emps.filter((e) => e.group === to).forEach((e) => ids.add(e.id)); } if (x.cur_uid) ids.add(x.cur_uid); });
      ids.delete(uid);
      const a = docs[0].data();
      const n = await send(db, [...ids], { title: 'Срок задачи изменён', body: `${a.title || ''}: ${a.due_prev || 'без срока'} → ${a.due || 'без срока'}`, tag: 'td_' + body.batch, go: 'tasks' });
      await Promise.all(docs.map((d) => d.ref.update({ due_pushed: true })));
      return res.json({ sent: n });
    }
    return res.status(400).json({ error: 'unknown type' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: String(e.message || e) });
  }
};
