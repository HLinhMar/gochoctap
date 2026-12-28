/* Khóa và mở từng dạng của bộ Olympic Toán 11. Viết ES5 để chạy được iOS 9+.
   Nội dung mỗi dạng nằm trong trang ở dạng đã mã hóa. Dạng nào được mở thì chìa của dạng đó có trong mo-khoa.json. */
(function () {
  var K = window.OLKHOA = {}, B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', RV = {}, i0;
  for (i0 = 0; i0 < 64; i0++) RV[B64.charAt(i0)] = i0;
  function unb64(s) {
    var o = new Uint8Array(Math.floor(s.replace(/=+$/, '').length * 3 / 4)), n = 0, b = 0, c = 0, v;
    for (var i = 0; i < s.length; i++) { v = RV[s.charAt(i)]; if (v === undefined) continue; b = (b << 6 | v) & 0xffffff; c += 6; if (c >= 8) { c -= 8; o[n++] = b >> c & 255; } }
    return o;
  }
  function b64(a) {
    var s = '', i, x;
    for (i = 0; i < a.length; i += 3) { x = a[i] << 16 | (a[i + 1] || 0) << 8 | (a[i + 2] || 0); s += B64.charAt(x >> 18) + B64.charAt(x >> 12 & 63) + (i + 1 < a.length ? B64.charAt(x >> 6 & 63) : '=') + (i + 2 < a.length ? B64.charAt(x & 63) : '='); }
    return s;
  }
  function ascii(s, n) { var a = new Uint8Array(n); for (var i = 0; i < s.length && i < n; i++) a[i] = s.charCodeAt(i); return a; }
  /* ChaCha20 (RFC 8439), bộ đếm bắt đầu từ 0 */
  function chacha(key, nonce, data) {
    function w(a, i) { return a[i] | a[i + 1] << 8 | a[i + 2] << 16 | a[i + 3] << 24; }
    var S = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574], X = new Int32Array(16), out = new Uint8Array(data.length), i, p, r, v;
    for (i = 0; i < 8; i++) S.push(w(key, i * 4));
    S.push(0); for (i = 0; i < 3; i++) S.push(w(nonce, i * 4));
    function q(a, b, c, d) {
      X[a] += X[b]; v = X[d] ^ X[a]; X[d] = v << 16 | v >>> 16; X[c] += X[d]; v = X[b] ^ X[c]; X[b] = v << 12 | v >>> 20;
      X[a] += X[b]; v = X[d] ^ X[a]; X[d] = v << 8 | v >>> 24; X[c] += X[d]; v = X[b] ^ X[c]; X[b] = v << 7 | v >>> 25;
    }
    for (p = 0; p < data.length; p += 64) {
      for (i = 0; i < 16; i++) X[i] = S[i];
      for (r = 0; r < 10; r++) { q(0, 4, 8, 12); q(1, 5, 9, 13); q(2, 6, 10, 14); q(3, 7, 11, 15); q(0, 5, 10, 15); q(1, 6, 11, 12); q(2, 7, 8, 13); q(3, 4, 9, 14); }
      for (i = 0; i < 16; i++) X[i] = X[i] + S[i];
      for (i = 0; i < 64 && p + i < data.length; i++) out[p + i] = data[p + i] ^ (X[i >> 2] >>> (i % 4 * 8) & 255);
      S[12]++;
    }
    return out;
  }
  /* giải nén deflate */
  function inflate(src) {
    var pos = 0, bit = 0, nb = 0, out = new Uint8Array(src.length * 6 + 1024), n = 0;
    var LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    var DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    function bits(k) { var v; while (nb < k) { if (pos >= src.length) throw new Error('het'); bit |= src[pos++] << nb; nb += 8; } v = bit & (1 << k) - 1; bit >>>= k; nb -= k; return v; }
    function put(b) { if (n >= out.length) { var t = new Uint8Array(out.length * 2); t.set(out); out = t; } out[n++] = b; }
    function tree(L) {
      var c = [], o = [0], s = [], i; for (i = 0; i < 16; i++) c[i] = 0;
      for (i = 0; i < L.length; i++) c[L[i]]++; c[0] = 0;
      for (i = 0; i < 15; i++) o[i + 1] = o[i] + c[i];
      for (i = 0; i < L.length; i++) if (L[i]) s[o[L[i]]++] = i;
      return { c: c, s: s };
    }
    function sym(t) { var code = 0, first = 0, idx = 0; for (var l = 1; l < 16; l++) { code |= bits(1); var c = t.c[l]; if (code - c < first) return t.s[idx + code - first]; idx += c; first = first + c << 1; code <<= 1; } throw new Error('ma'); }
    var last, ty, i, L, lt, dt, a, k;
    do {
      last = bits(1); ty = bits(2);
      if (ty === 0) { bit = nb = 0; k = src[pos] | src[pos + 1] << 8; pos += 4; if (pos + k > src.length) throw new Error('het'); while (k--) put(src[pos++]); continue; }
      if (ty === 3) throw new Error('loai');
      L = [];
      if (ty === 1) { for (i = 0; i < 288; i++) L.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); lt = tree(L); L = []; for (i = 0; i < 30; i++) L.push(5); dt = tree(L); }
      else {
        var hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
        for (i = 0; i < 19; i++) L[i] = 0; for (i = 0; i < hc; i++) L[O[i]] = bits(3);
        var ct = tree(L); L = [];
        while (L.length < hl + hd) { a = sym(ct); if (a < 16) L.push(a); else { var pv = 0; if (a === 16) { pv = L[L.length - 1]; k = 3 + bits(2); } else k = a === 17 ? 3 + bits(3) : 11 + bits(7); while (k--) L.push(pv); } }
        lt = tree(L.slice(0, hl)); dt = tree(L.slice(hl, hl + hd));
      }
      while ((a = sym(lt)) !== 256) {
        if (a < 256) { put(a); continue; }
        a -= 257; k = LB[a] + bits(LE[a]); a = sym(dt); a = DB[a] + bits(DE[a]); if (a > n) throw new Error('xa');
        while (k--) put(out[n - a]);
      }
    } while (!last);
    return out.subarray(0, n);
  }
  function utf8(a) {
    var s = '', p = [], c;
    for (var i = 0; i < a.length;) {
      c = a[i++];
      if (c >= 240) { c = (c & 7) << 18 | (a[i++] & 63) << 12 | (a[i++] & 63) << 6 | a[i++] & 63; c -= 65536; p.push(55296 + (c >> 10), 56320 + (c & 1023)); }
      else { if (c >= 224) c = (c & 15) << 12 | (a[i++] & 63) << 6 | a[i++] & 63; else if (c >= 192) c = (c & 31) << 6 | a[i++] & 63; p.push(c); }
      if (p.length > 4000) { s += String.fromCharCode.apply(null, p); p = []; }
    }
    return s + String.fromCharCode.apply(null, p);
  }
  function kho(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  K.kho = kho;
  K.chuan = function (m) { return String(m).toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  /* chìa của một dạng, tính từ mã quản trị */
  K.chia = function (ma, id) { return b64(chacha(ascii(ma, 32), ascii(id, 12), new Uint8Array(32))); };
  K.giai = function (chia, goi) {
    try {
      var a = unb64(goi), r = chacha(unb64(chia), a.subarray(0, 12), a.subarray(12));
      if (r[0] !== 79 || r[1] !== 76) return null;
      return JSON.parse(utf8(inflate(r.subarray(2))));
    } catch (e) { return null; }
  };
  /* tên mục trong đường link: dang-N hoặc de-N */
  K.ten = function (i, D) { var n = 0, j; if (!D[i].de) return 'dang-' + (i + 1); for (j = 0; j <= i; j++) if (D[j].de) n++; return 'de-' + n; };
  /* đọc danh sách đã mở. Mất mạng thì dùng danh sách đọc được lần trước */
  K.doc = function (xong) {
    var x = new XMLHttpRequest(), het = false;
    function ra(t, mang) { if (het) return; het = true; var o = null; try { o = JSON.parse(t); } catch (e) {} if (!o || !o.mo) { if (mang) return cu(true); o = null; } else if (mang) kho('ol11_mk', t); xong(o ? o.mo : {}, !!o); }
    function cu(lai) { if (lai) het = false; ra(kho('ol11_mk'), false); }
    try {
      x.open('GET', 'olympic11/mo-khoa.json?t=' + new Date().getTime()); x.timeout = 10000;
      x.onload = function () { if (x.status === 200 || x.status === 0) ra(x.responseText, true); else cu(); };
      x.onerror = x.ontimeout = function () { cu(); }; x.send();
    } catch (e) { cu(); }
  };
  /* quyền giáo viên: có mã quản trị và không ở chế độ xem như học sinh (chỉ tính trong thẻ trình duyệt này) */
  function phien(v) { try { if (v === undefined) return sessionStorage.getItem('ol11_hs'); if (v) sessionStorage.setItem('ol11_hs', '1'); else sessionStorage.removeItem('ol11_hs'); } catch (e) {} return null; }
  if (/[?&]xem=hs/.test(location.search)) phien(true);
  K.quyen = function () { return phien() ? null : kho('ol11_qt'); };
  K.thanh = function () {
    if (!kho('ol11_qt')) return;
    var hs = !!phien(), d = document.createElement('div'), N = 'min-height:36px;padding:0 14px;border:1.5px solid #241a02;border-radius:9px;background:none;color:#241a02;font:700 15px/1.2 inherit;font-family:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center';
    d.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 14px;padding:6px 12px;background:#f8bd2f;color:#241a02;font-size:15px;font-weight:600;line-height:1.4';
    d.innerHTML = '<span>' + (hs ? 'Đang xem như học sinh' : 'Quyền giáo viên: bạn vào được cả dạng đang khóa') + '</span><button type="button" style="' + N + '">' + (hs ? 'Về quyền giáo viên' : 'Xem như học sinh') + '</button><a href="Olympic11_QuanTri.html" style="' + N + '">Mở khóa bài</a>';
    d.querySelector('button').onclick = function () { phien(!hs); var u = location.pathname + location.hash; if (location.search) location.replace(u); if (!location.search) location.reload(); };
    document.body.insertBefore(d, document.body.firstChild);
  };
  /* trang đang mở sẵn: quay lại trang mà danh sách đã đổi thì tải lại */
  K.canh = function (nay) {
    var t = JSON.stringify(nay);
    function xem() { if (document.visibilityState === 'hidden') return; K.doc(function (mo, duoc) { if (duoc && JSON.stringify(mo) !== t) location.reload(); }); }
    document.addEventListener('visibilitychange', xem); window.addEventListener('pageshow', function (e) { if (e.persisted) xem(); });
  };
  /* trang chương: ghép nội dung các dạng đã mở vào window.C4 rồi chạy */
  K.chay = function (ch, app) {
    var ma = K.quyen(), D = window.C4.dang;
    if (kho('ol11_mau') === 'toi') document.documentElement.setAttribute('data-mau', 'toi');
    K.thanh();
    K.doc(function (mo, duoc) {
      if (duoc) K.canh(mo);
      var m = mo[ch] || {}; K.loi = !duoc;
      for (var i = 0; i < D.length; i++) {
        var id = K.ten(i, D), dm = m[id], o = dm ? K.giai(dm, window.C4K[i]) : null;
        D[i].an = !o;
        if (!o && ma) o = K.giai(K.chia(ma, ch + '-' + id), window.C4K[i]);
        D[i].khoa = !o;
        if (o) { D[i].pp = o.pp; D[i].goiy = o.goiy; D[i].bai = o.bai; for (var h in o.hinh) window.C4.hinh[h] = o.hinh[h]; }
      }
      app();
    });
  };
})();
