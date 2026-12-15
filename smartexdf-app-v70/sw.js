// Service worker: всегда свежая загрузка + push-уведомления (Firebase Cloud Messaging)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
self.addEventListener('fetch', () => {});

try {
  importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
  firebase.initializeApp({
  "apiKey": "AIzaSyAibaKL8XhDT8MmRZR284aI7slwCAOIfqE",
  "authDomain": "attendance-firebase-fb758.firebaseapp.com",
  "projectId": "attendance-firebase-fb758",
  "storageBucket": "attendance-firebase-fb758.firebasestorage.app",
  "messagingSenderId": "975665451402",
  "appId": "1:975665451402:web:89e561cd0258b9419ff873"
});
  const m = firebase.messaging();
  // push с данными (data-only) показываем сами — с иконкой SMARTEX DF; уведомления с полем notification Firebase показывает сам
  m.onBackgroundMessage((p) => { if (p.notification) return; const d = p.data || {}; self.registration.showNotification(d.title || 'SMARTEX DF', { body: d.body || '', icon: 'icon-192.png', badge: 'badge-96.png', tag: d.tag || undefined, renotify: !!d.tag, data: { url: d.url || './', go: d.go || '' } }); });
} catch (e) {}

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const dd = e.notification.data || {};
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => { if (l.length) { const c = l[0]; try { if (dd.go) c.postMessage({ go: dd.go }); } catch (_) {} return c.focus(); } return clients.openWindow(dd.url || './'); }));
});
