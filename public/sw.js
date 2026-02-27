self.addEventListener('push', function (event) {
    if (event.data) {
        try {
            const data = event.data.json();
            const options = {
                body: data.body,
                icon: data.icon || '/icon-192.png',
                badge: data.badge || '/icon-192.png',
                vibrate: [100, 50, 100],
                data: {
                    dateOfArrival: Date.now(),
                    primaryKey: '2',
                    url: data.url || '/'
                }
            };
            event.waitUntil(self.registration.showNotification(data.title, options));
        } catch (e) {
            // If it's not JSON, just show it as text
            const options = {
                body: event.data.text(),
                icon: '/icon-192.png',
                vibrate: [100, 50, 100]
            };
            event.waitUntil(self.registration.showNotification('Discipline OS', options));
        }
    }
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    if (event.notification.data && event.notification.data.url) {
        event.waitUntil(
            clients.openWindow(event.notification.data.url)
        );
    } else {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});
