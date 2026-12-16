// SMARTEX DF: отметка присутствия по личному коду (для сотрудников, у которых не работает Wi-Fi/геопозиция).
// set/off — только директор; checkin — сотрудник с флагом code_ok. Код хранится только в виде хеша в secrets/{uid}
// (коллекция закрыта правилами для всех клиентов — читает только сервер).
const admin = require('firebase-admin');
const crypto = require('crypto');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const DB_ID = 'default';
let ready = false;
function init() { if (ready) return; const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT); if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(sa) }); ready = true; }
const hash = (code, salt) => crypto.scryptSync(String(code), salt, 32).toString('hex');
module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
    init();
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    let dec; try { dec = await admin.auth().verifyIdToken(String(b.idToken || '')); } catch (_) { return res.status(401).json({ error: 'auth' }); }
    const db = getFirestore(admin.app(), DB_ID);
    const me = (await db.doc(`employees/${dec.uid}`).get()).data() || null;
    const isAdmin = dec.email === 'tbizhanov@smartexdf.com' || (me && me.role === 'admin');
    const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
    if (b.action === 'set' || b.action === 'off') {
      if (!isAdmin) return res.status(403).json({ error: 'forbidden' });
      const uid = String(b.uid || ''); if (!uid || !(await db.doc(`employees/${uid}`).get()).exists) return res.status(400).json({ error: 'no_employee' });
      if (b.action === 'off') { await db.doc(`secrets/${uid}`).delete().catch(() => {}); await db.doc(`employees/${uid}`).update({ code_ok: FieldValue.delete() }); return res.json({ ok: true }); }
      const code = String(b.code || ''); if (!/^\d{4,8}$/.test(code)) return res.status(400).json({ error: 'bad_code' });
      const salt = crypto.randomBytes(16).toString('hex');
      await db.doc(`secrets/${uid}`).set({ salt, hash: hash(code, salt), fails: 0, day: '', set_by: dec.uid, set_at: FieldValue.serverTimestamp() });
      await db.doc(`employees/${uid}`).update({ code_ok: true });
      return res.json({ ok: true });
    }
    if (b.action === 'checkin') {
      if (!me || !me.code_ok) return res.status(403).json({ error: 'not_allowed' });
      const ar = db.doc(`attendance/${dec.uid}_${today}`);
      if ((await ar.get()).exists) return res.json({ ok: true, already: true });
      const sr = db.doc(`secrets/${dec.uid}`), sec = (await sr.get()).data(); if (!sec) return res.status(403).json({ error: 'not_allowed' });
      const fails = sec.day === today ? (sec.fails || 0) : 0; if (fails >= 5) return res.status(429).json({ error: 'locked' });
      const a = Buffer.from(hash(String(b.code || ''), sec.salt), 'hex'), c = Buffer.from(sec.hash, 'hex');
      if (!(a.length === c.length && crypto.timingSafeEqual(a, c))) { await sr.update({ fails: fails + 1, day: today }); return res.status(403).json({ error: 'wrong', left: Math.max(0, 4 - fails) }); }
      await sr.update({ fails: 0, day: today });
      await ar.set({ user_id: dec.uid, email: dec.email || '', scan_date: today, device_fingerprint: String(b.device || 'code').slice(0, 80), method: 'code', scanned_at: FieldValue.serverTimestamp() });
      return res.json({ ok: true });
    }
    return res.status(400).json({ error: 'action' });
  } catch (e) { return res.status(500).json({ error: String(e.message || e).slice(0, 120) }); }
};
