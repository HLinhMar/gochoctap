/* Nhận tin báo có bài mới của trang Bài tập Toán. Không lưu trang, không lưu bài làm. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  e.waitUntil(self.registration.showNotification('Thầy vừa giao bài Toán mới', { body: 'Bấm để xem đề và hạn nộp.', icon: 'anh/bai-tap-192.png', badge: 'anh/bai-tap-192.png', tag: 'bai-moi', renotify: true }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    var c = L.filter(function (x) { return /BaiTap\.html/.test(x.url); })[0];
    if (c) return c.navigate(c.url.split('#')[0]).catch(function () {}).then(function () { return c.focus(); });
    return self.clients.openWindow('BaiTap.html');
  }));
});
