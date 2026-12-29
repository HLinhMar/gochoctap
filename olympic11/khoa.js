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
    function ra(t, mang) { if (het) return; het = true; var o = null; try { o = JSON.parse(t); } catch (e) {} if (!o || !o.mo) { if (mang) return cu(true); o = null; } else if (mang) kho('ol11_mk', t); K.mc = o && o.mc || ''; K.pi = !!(o && o.pi); K.hoc = o && o.hoc || ''; K.giao = o && o.giao || null; K.mo = o ? o.mo : {}; xong(o ? o.mo : {}, !!o); }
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
    document.body.insertBefore(d, document.body.firstChild); vua();
  };
  /* trang đang mở sẵn: quay lại trang mà danh sách đã đổi thì tải lại */
  K.canh = function (nay) {
    var t = JSON.stringify(nay);
    function xem() { if (document.visibilityState === 'hidden') return; K.doc(function (mo, duoc) { if (duoc && JSON.stringify(mo) !== t) location.reload(); }); }
    document.addEventListener('visibilitychange', xem); window.addEventListener('pageshow', function (e) { if (e.persisted) xem(); });
  };
  /* ===== Tài khoản học sinh: tên và mã PIN, lưu ở máy chủ K.mc (ứng dụng web của giáo viên) ===== */
  function em() { try { return kho('ol11_qt') ? null : JSON.parse(kho('ol11_em') || 'null'); } catch (e) { return null; } }
  K.em = em;
  /* người mà trợ lí Pi trò chuyện cùng: học sinh đã đăng nhập, hoặc giáo viên đang xem như học sinh */
  K.nguoi = function () { var e = em(); if (e) return K.mc ? e : null; return kho('ol11_qt') && phien() ? { i: 'thu', thu: true } : null; };
  /* cờ mọi bài của mọi chương, bản trên máy này */
  K.dl = function (moi) { var n = K.nguoi(); if (!n) return {}; if (moi) { kho('ol11_dl_' + n.i, JSON.stringify(moi)); return moi; } try { return JSON.parse(kho('ol11_dl_' + n.i)) || {}; } catch (e) { return {}; } };
  function pi(ten, a, b, c, d, e) { if (window.OLPI) window.OLPI[ten](a, b, c, d, e); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  K.gui = function (d, xong, url) {
    var x = new XMLHttpRequest(), het = false;
    function ra(o) { if (!het) { het = true; xong(o); } }
    try {
      x.open('POST', url || K.mc); x.timeout = 25000; x.setRequestHeader('Content-Type', 'text/plain;charset=utf-8');
      x.onload = function () { var o; try { o = JSON.parse(x.responseText); } catch (e) { o = null; } ra(o && typeof o === 'object' ? o : { loi: 'mang' }); };
      x.onerror = x.ontimeout = function () { ra({ loi: 'mang' }); }; x.send(JSON.stringify(d));
    } catch (e) { ra({ loi: 'mang' }); }
  };
  K.ra = function () { kho('ol11_em', null); location.reload(); };
  /* cờ của một bài: 1 đã làm, 2 mở gợi ý, 4 xem lời giải, 8 gặp khó khăn, 16 máy chấm đúng */
  function co(x) { return (x.ok === true || x.ok === false || x.xem || x.lg || x.da ? 1 : 0) | (x.gy ? 2 : 0) | (x.lg ? 4 : 0) | (x.kho ? 8 : 0) | (x.ok === true || x.da === 2 ? 16 : 0); }
  function choDoc() { try { return JSON.parse(kho('ol11_cho_e' + em().i) || '{}') || {}; } catch (e) { return {}; } }
  function choGhi(o) { kho('ol11_cho_e' + em().i, JSON.stringify(o)); }
  /* số hiệu lượt gửi: gửi lại cùng một lượt thì máy chủ bỏ qua, nên không dựng lại bài khó mà giáo viên đã sửa */
  function lo(moi) { var k = 'ol11_lo_e' + em().i, v = kho(k); if (moi) { kho(k, null); return ''; } if (!v) { v = new Date().getTime() + '-' + Math.random().toString(36).slice(2, 8); kho(k, v); } return v; }
  var hen = null, vt = null, dang = false;
  function gui() {
    clearTimeout(hen); hen = null; if (!em() || dang) return;
    var c = choDoc(), v = vt; if (!v && !Object.keys(c).length) return;
    dang = true;
    var so = lo();
    K.gui({ v: 'luu', t: em().t, d: c, vt: v, lo: so }, function (r) {
      dang = false; if (r.loi === 'het') return K.ra(); if (r.loi) return;
      if (vt === v) vt = null; if (lo() === so) lo(true);
      var n = choDoc(), a, b; for (a in c) for (b in c[a]) if (n[a] && n[a][b] === c[a][b]) delete n[a][b];
      for (a in n) if (!Object.keys(n[a]).length) delete n[a];
      choGhi(n); if (vt || Object.keys(n).length) henGui(1500);
    });
  }
  function henGui(ms) { clearTimeout(hen); hen = setTimeout(gui, ms); }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'hidden' || !K.mc || !em() || dang || !navigator.sendBeacon) return;
    var c = choDoc(); if (!vt && !Object.keys(c).length) return;
    navigator.sendBeacon(K.mc, JSON.stringify({ v: 'luu', t: em().t, d: c, vt: vt, lo: lo() }));
  });
  /* khung trang gọi khi một bài đổi trạng thái, khi mở một bài */
  K.ghi = function (ch, k, x) { if (K.nguoi()) { var L = K.dl(), cu = (L[ch] = L[ch] || {})[k] || 0; L[ch][k] = co(x); K.dl(L); pi('ghi', ch, k, co(x), cu, x); }
    if (!K.mc || !em()) return; var c = choDoc(); (c[ch] = c[ch] || {})[k] = co(x); choGhi(c); lo(true); henGui(1200); };
  K.vt = function (ch, d, b) { var n = K.nguoi(); if (n && n.thu) kho('ol11_vt_ethu', JSON.stringify([ch, d, b])); if (n) pi('den', ch, d, b);
    if (!K.mc || !em()) return; vt = [ch, d, b]; kho('ol11_vt_e' + em().i, JSON.stringify(vt)); henGui(3000); };
  /* em đánh dấu xong một dạng được giao: ô riêng 'số dạng.999', chỉ dùng bit 8 để bỏ dấu được. Không có v là hỏi */
  K.xong = function (ch, d, v) {
    var k = d + '.999', n = K.nguoi(), s = K.mc && em(), c = s ? choDoc() : {}, L = K.dl(); if (!n) return false;
    if (v === undefined) return !!(((c[ch] || {})[k] !== undefined ? c[ch][k] : (L[ch] || {})[k]) & 8);
    (L[ch] = L[ch] || {})[k] = v ? 8 : 0; K.dl(L);
    if (s) { (c[ch] = c[ch] || {})[k] = v ? 8 : 0; choGhi(c); lo(true); henGui(600); }
    return v;
  };
  /* mỗi em một ngăn lưu riêng trên máy. Em đầu tiên đăng nhập nhận phần đã học trước khi có tài khoản */
  K.ngan = function (ch, KEY) {
    var e = K.mc && em(), n, cu, o, k, c; if (!e) return KEY;
    n = KEY + '_e' + e.i;
    if (kho(n) === null) {
      cu = kho(KEY);
      if (cu) { kho(n, cu); kho(KEY, null); try { o = JSON.parse(cu); c = choDoc(); c[ch] = c[ch] || {}; for (k in o) if (/^\d+\.\d+$/.test(k) && co(o[k])) c[ch][k] = co(o[k]); choGhi(c); henGui(1200); } catch (x) {} }
      else if (kho('ol11_co_e')) kho('olympic11_c4_v1', null);
      kho('ol11_co_e', '1');
    }
    return n;
  };
  /* lấy phần đã học ở máy khác về, ghép vào phần trên máy này */
  K.dong = function (ch) {
    K.gui({ v: 'lay', t: em().t }, function (r) {
      if (r.loi === 'het') return K.ra(); if (r.loi) return;
      K.dl(r.d); pi('nhap', r.d, r.r, r.vt);
      var S = window.C4st, B = r.d[ch] || {}, c = choDoc(), P = c[ch] || {}, k, x, f, l, doi = false, cr = '';
      for (k in B) {
        if (/\.999$/.test(k)) continue;
        f = B[k]; x = S[k] || (S[k] = {}); l = co(x);
        if (f & 2 && !x.gy) { x.gy = 1; doi = true; } if (f & 4 && !x.lg) { x.lg = x.xem = 1; doi = true; }
        if (f & 17 & ~l) { x.da = f & 16 ? 2 : 1; doi = true; }
        if (P[k] === undefined && !!(f & 8) !== !!x.kho) { x.kho = f & 8 ? 1 : 0; doi = true; }
      }
      for (k in S) if (/^\d+\.\d+$/.test(k) && P[k] === undefined) {
        if (S[k].kho && !((B[k] || 0) & 8)) { S[k].kho = 0; doi = true; }
        l = co(S[k]); if (l & ~(B[k] || 0)) { (c[ch] = c[ch] || {})[k] = l; cr = '1'; }
      }
      if (cr) { choGhi(c); lo(true); }
      if (Object.keys(c).length) henGui(500);
      if (doi) window.C4ve();
    });
  };
  K.dangnhap = function (el, xong) {
    var ds = null, ai = -1, lan1 = '';
    function khung(h) { el.innerHTML = '<div class="dn">' + h + '</div>'; }
    function loiMang() { khung('<h2>Chưa kết nối được</h2><div class="acts"><button class="cta" id="dn1">Thử lại</button><button class="sec" id="dn2">Vào học, không lưu kết quả</button></div>'); document.getElementById('dn1').onclick = dau; document.getElementById('dn2').onclick = xong; }
    function dau() {
      khung('<h2>Đang mở…</h2>');
      K.gui({ v: 'ten' }, function (r) { if (!r.ten) return loiMang(); ds = r.ten; chon(); });
    }
    function chon() {
      khung('<h2>Em là ai?</h2><div class="dnt">' + ds.map(function (x, i) { return '<button class="sec" data-ai="' + i + '">' + esc(x.t) + '</button>'; }).join('') + '</div>');
      var B = el.querySelectorAll('[data-ai]'); for (var i = 0; i < B.length; i++) B[i].onclick = function () { ai = +this.getAttribute('data-ai'); lan1 = ''; pin(''); };
    }
    function pin(loi) {
      var tao = !ds[ai].co;
      khung('<h2>' + esc(ds[ai].t) + (tao ? lan1 ? ', nhập lại mã PIN' : ', tạo mã PIN 4 số' : ', nhập mã PIN') + '</h2><form><input id="pin" type="tel" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Mã PIN 4 số"><p class="kq no" role="alert">' + esc(loi) + '</p>' + (tao && !lan1 ? '<p class="hd2">Em nhớ mã này để đăng nhập lần sau. Giáo viên xem được bài em đã học và bài em báo khó.</p>' : '') + '<div class="acts"><button class="cta">' + (tao && !lan1 ? 'Tiếp' : 'Vào học') + '</button><button type="button" class="sec" id="dn3">Chọn tên khác</button></div></form>');
      var o = document.getElementById('pin'); o.focus(); document.getElementById('dn3').onclick = chon;
      el.querySelector('form').onsubmit = function (e) {
        e.preventDefault(); var p = o.value.trim(); if (!/^\d{4}$/.test(p)) return pin('Mã PIN gồm đúng 4 chữ số.');
        if (tao && !lan1) { lan1 = p; return pin(''); }
        if (tao && lan1 !== p) { lan1 = ''; return pin('Hai lần nhập chưa giống nhau, em tạo lại nhé.'); }
        el.querySelector('.cta').disabled = true;
        K.gui({ v: 'vao', i: ai, pin: p, tao: tao ? 1 : 0 }, function (r) {
          if (r.t) { kho('ol11_em', JSON.stringify({ i: ai, t: r.t, ten: r.ten })); return xong(); }
          if (r.loi === 'chuaco' || r.loi === 'daco') { ds[ai].co = r.loi === 'daco'; lan1 = ''; return pin(r.loi === 'daco' ? 'Tên này đã có mã PIN. Nếu không phải em tạo, em báo giáo viên.' : 'Mã PIN đã được đặt lại, em tạo mã mới.'); }
          pin(r.loi === 'sai' ? 'Mã PIN chưa đúng, em còn ' + r.con + ' lần thử.' : r.loi === 'cho' ? 'Em nhập sai nhiều lần, chờ ' + r.phut + ' phút rồi thử lại.' : 'Chưa kết nối được, em thử lại.');
        });
      };
    }
    dau();
  };
  /* thanh chào ở mục lục: học tiếp bài đang dở, đổi người */
  K.chao = function (CH) {
    pi('chay', '');
    var e = K.mc && em(); if (!e) return;
    var d = document.createElement('div'); d.className = 'chao'; document.body.insertBefore(d, document.body.firstChild);
    function ve(v) {
      var c = v && CH[+v[0].slice(1) - 1], n = c && c.dang ? c.dang.length : 0, t = '';
      if (c && c.link && v[1] < n) t = 'Chương ' + v[0].slice(1) + ', Dạng ' + (v[1] + 1); else if (c && c.link) t = 'Chương ' + v[0].slice(1);
      d.innerHTML = '<span>Chào ' + esc(e.ten) + '</span>' + (t ? '<a href="' + c.link + '#d' + (v[1] + 1) + '-' + (v[2] + 1) + '">Học tiếp: ' + t + '</a>' : '') + '<button type="button">Đổi người</button>';
      d.querySelector('button').onclick = K.ra;
    }
    var v0 = null; try { v0 = JSON.parse(kho('ol11_vt_e' + e.i)); } catch (x) {} ve(v0); vua();
    K.gui({ v: 'lay', t: e.t }, function (r) { if (r.loi === 'het') return K.ra(); if (r.d) { K.dl(r.d); pi('nhap', r.d, r.r, r.vt); } if (r.vt) ve(r.vt); });
  };
  /* mục lục vừa khít màn hình máy tính, có thêm thanh ở trên thì thu lại đúng bằng thanh đó */
  function vua() { var b = document.body.firstChild, s = document.querySelector('.sanh'); if (s && window.innerWidth >= 1000) s.style.height = 'calc(100vh - ' + (76 + b.offsetHeight) + 'px)'; }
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
      function chay() { app(); pi('chay', ch); if (K.mc && em()) K.dong(ch); }
      if (!K.mc || kho('ol11_qt') || em()) chay(); else K.dangnhap(document.getElementById('main'), chay);
    });
  };
})();
