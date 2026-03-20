// ============================================================
// firebase-messaging-sw.js
// এই file টা index.html এর পাশে রাখতে হবে (same folder)
// ============================================================

importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js');

firebase.initializeApp({
    apiKey: "AIzaSyBdfYAvyoXI-THhEYmcn78eZDiFiUVY-jQ",
    authDomain: "ultracall.com",
    databaseURL: "https://calling-70556-default-rtdb.firebaseio.com",
    projectId: "calling-70556",
    storageBucket: "calling-70556.firebasestorage.app",
    messagingSenderId: "357733360906",
    appId: "1:357733360906:web:b54ee01912615d258806f3"
});

const messaging = firebase.messaging();

// ── Background message handler ──
// App বন্ধ বা background-এ থাকলে এখান থেকে notification দেখাবে
messaging.onBackgroundMessage(payload => {
    console.log('[SW] Background message received:', payload);

    const title = payload.notification?.title || '📞 CallingApp';
    const body  = payload.notification?.body  || 'Incoming call...';

    self.registration.showNotification(title, {
        body,
        icon:  '/icon-192.png',
        badge: '/icon-192.png',
        tag:   'call-notification',
        requireInteraction: true,
        vibrate: [300, 100, 300, 100, 300],
        actions: [
            { action: 'accept', title: '✅ Accept' },
            { action: 'reject', title: '❌ Reject'  }
        ],
        data: payload.data || {}
    });
});

// ── Notification click handler ──
self.addEventListener('notificationclick', event => {
    event.notification.close();

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then(clientList => {
                // যদি app ইতিমধ্যে খোলা থাকে → focus করো
                for (const client of clientList) {
                    if (client.url.includes(self.location.origin) && 'focus' in client) {
                        return client.focus();
                    }
                }
                // না থাকলে নতুন tab খোলো
                if (clients.openWindow) {
                    return clients.openWindow('/');
                }
            })
    );
});

// ── Push event fallback (FCM data-only message) ──
self.addEventListener('push', event => {
    if (event.data) {
        try {
            const payload = event.data.json();
            const title = payload.notification?.title || '📞 Incoming Call';
            const body  = payload.notification?.body  || 'Someone is calling you...';

            event.waitUntil(
                self.registration.showNotification(title, {
                    body,
                    icon: '/icon-192.png',
                    tag:  'call-notification',
                    requireInteraction: true,
                    vibrate: [300, 100, 300]
                })
            );
        } catch (e) {
            console.warn('[SW] Push parse error:', e);
        }
    }
});
