/* Service worker cho trang Ôn tập HK1 Toán 10.
   Chỉ điều khiển trang OnTap_HK1_Toan10 (phạm vi đăng kí hẹp), các trang khác của gochoctap không bị ảnh hưởng.
   - Trang: lấy bản mới từ mạng trước, mạng hỏng hoặc quá chậm thì dùng bản đã lưu.
   - MathJax và phông chữ: dùng bản đã lưu trước, chưa có thì tải về rồi lưu lại. */
var V = 'ot10-v1';
var PAGE = new URL('./OnTap_HK1_Toan10.html', self.location).href;
var MJ = 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js';

function put(key, res) {
  return caches.open(V).then(function (c) { return c.put(key, res); });
}

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all([
    fetch(PAGE, { cache: 'no-cache' }).then(function (r) { if (r.ok) return put(PAGE, r); }),
    fetch(MJ, { mode: 'cors' }).then(function (r) { if (r.ok) return put(MJ, r); })
  ]).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('ot10-') === 0 && k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = req.url;

  if (req.mode === 'navigate') {
    e.respondWith(new Promise(function (resolve) {
      var done = false;
      function finish(r) { if (!done && r) { done = true; resolve(r); } }
      /* mạng quá 4 giây chưa trả lời thì dùng bản đã lưu (nếu có) */
      var timer = setTimeout(function () { caches.match(PAGE).then(finish); }, 4000);
      fetch(req).then(function (r) {
        clearTimeout(timer);
        if (r.ok) { var cl = r.clone(); put(PAGE, cl); }
        finish(r);
      }).catch(function () {
        clearTimeout(timer);
        caches.match(PAGE).then(function (m) { finish(m || Response.error()); });
      });
    }));
    return;
  }

  if (url.indexOf('https://cdn.jsdelivr.net/npm/mathjax@3.2.2/') === 0 || url.indexOf('https://fonts.googleapis.com/') === 0 || url.indexOf('https://fonts.gstatic.com/') === 0) {
    e.respondWith(caches.match(req).then(function (m) {
      return m || fetch(req).then(function (r) {
        if (r.ok || r.type === 'opaque') { var cl = r.clone(); put(req, cl); }
        return r;
      });
    }));
  }
});
