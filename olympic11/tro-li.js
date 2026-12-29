/* Pi, trợ lí học tập. Đề xuất bài theo quy tắc, lời nhắn soạn sẵn, không gửi dữ liệu cho dịch vụ nào khác.
   Nguyên tắc: chỉ lên tiếng khi có việc, mỗi lần một câu, tắt được. Không so sánh các em, không trách khi nghỉ lâu. Viết ES5. */
(function () {
  var K = window.OLKHOA, P = window.OLPI = {}, MUC, mo, ai, CH = null, R = {}, D = {}, tam = '', cac = [], vi = 0, nut, bong, bang, hen, truoc = {}, sai = {}, batDau = new Date().getTime();
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function ngay(t) { return Math.floor(((t || new Date().getTime()) + 252e5) / 864e5); }
  function doc(k, m) { try { return JSON.parse(K.kho(k)) || m; } catch (e) { return m; } }
  function luuR() { K.kho('ol11_pi_' + ai.i, JSON.stringify(R)); clearTimeout(hen); if (ai.t && P.daNhan) hen = setTimeout(function () { hen = 0; K.gui({ v: 'so', t: ai.t, r: R }, function () {}); }, 4000); }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && hen && ai && ai.t && P.daNhan && navigator.sendBeacon) { clearTimeout(hen); hen = 0; navigator.sendBeacon(K.mc, JSON.stringify({ v: 'so', t: ai.t, r: R })); } });
  function so(x) { return typeof x[4] === 'number' ? x[4] : x[4].length; }
  function duocMo(c, x) { return !!(mo[c] || {})[x[0]]; }
  function muc(c, d) { var r = null; if (MUC[c]) MUC[c].phan.forEach(function (p, j) { p.muc.forEach(function (x) { if (x[3] === d) r = { x: x, p: j, lt: p.lt }; }); }); return r; }
  function tenBai(c, x, b) { return (x[2] && c !== 'c3' ? 'Bài ' : 'Câu ') + (typeof x[4] === 'number' ? b + 1 : x[4][b]); }
  function ten(c, d, b) { var m = muc(c, d); return 'Chương ' + c.slice(1) + ', ' + m.x[1] + ', ' + tenBai(c, m.x, b); }
  function lk(c, d, b) { return MUC[c].link + '#d' + (d + 1) + '-' + (b + 1); }

  /* ===== chọn bài ===== */
  function chuaLam(c, x, tu) { var n = so(x), b; for (b = tu || 0; b < n; b++) if (!((D[c] || {})[x[3] + '.' + b] & 15)) return b; return -1; }
  function demKho(c, x) { var n = 0; for (var b = 0; b < so(x); b++) if ((D[c] || {})[x[3] + '.' + b] & 8) n++; return n; }
  function deXuat() {
    var L = [], da = {}, nay = ngay(), vt = ai.vt, k, a, m, b;
    function them(c, d, b, vs) { var id = c + '.' + d + '.' + b; if (da[id]) return; da[id] = 1; L.push({ t: ten(c, d, b), u: lk(c, d, b), vs: vs, c: c, d: d, b: b }); }
    var O = Object.keys(R.o || {}).filter(function (k) { var o = R.o[k]; return nay - o[0] >= (o[1] ? 7 : 3); }).sort(function (p, q) { return R.o[p][0] - R.o[q][0]; });
    function on(n) { O.slice(0, n).forEach(function (k) { a = k.split('.'); m = muc(a[0], +a[1]); if (m && duocMo(a[0], m.x)) them(a[0], +a[1], +a[2], (D[a[0]] || {})[a[1] + '.' + a[2]] & 8 ? 'Bài này hôm trước bạn thấy khó. Giờ xem lại thường dễ hơn.' : 'Hôm trước bạn đã xem lời giải bài này. Thử tự làm lại để nhớ lâu.'); }); }
    var dl = vt && muc(vt[0], vt[1]), hoc = MUC[K.hoc] ? K.hoc : '';
    if (dl && !duocMo(vt[0], dl.x)) dl = null;
    var lop = hoc && !CH && !(dl && vt[0] === hoc);   /* em đang ở chương khác: chương lớp đang học lên trước */
    if (tam === 'met') {   /* mệt: một bài ở đầu dạng, bài trong dạng xếp từ dễ đến khó */
      if (dl && !lop) { b = chuaLam(vt[0], dl.x); if (b >= 0 && b < 6) them(vt[0], vt[1], b, 'Một bài vừa sức thôi, xong thì nghỉ cũng được.'); }
      moiDang(function (c, x) { b = chuaLam(c, x); if (b >= 0 && b < 3) them(c, x[3], b, 'Bài đầu dạng, nhẹ nhàng để khởi động.'); return L.length > 4; });
    }
    on(1);
    if (lop) moiDang(function (c, x) { if (c !== hoc) return true; b = chuaLam(c, x); if (b >= 0) them(c, x[3], b, 'Lớp mình đang học chương này.'); return b >= 0; });
    if (dl) {
      if (demKho(vt[0], dl.x) >= 3 && dl.lt) L.push({ t: 'Lí thuyết ' + MUC[vt[0]].phan[dl.p].ten.replace(/^P/, 'p'), u: MUC[vt[0]].link + '#li-thuyet-' + (dl.p + 1), vs: 'Dạng này đang hơi nặng. Xem lại công thức một lượt rồi làm tiếp sẽ dễ thở hơn.' });
      b = chuaLam(vt[0], dl.x, vt[2]); if (b < 0) b = chuaLam(vt[0], dl.x);
      if (b >= 0) them(vt[0], vt[1], b, 'Bạn đang học dở dạng này.');
    }
    on(3);
    moiDang(function (c, x) { b = chuaLam(c, x); if (b >= 0) them(c, x[3], b, b ? 'Dạng này bạn đã bắt đầu, còn vài bài nữa.' : 'Dạng mới, bắt đầu từ bài dễ nhất.'); return L.length > 7; });
    return L;
  }
  /* lần lượt các dạng đang mở: chương em đang mở, rồi chương lớp đang học (giáo viên chọn), rồi chương em học gần nhất, đề tự luyện sau cùng */
  function moiDang(f) {
    var C = Object.keys(MUC), c0 = CH || MUC[K.hoc] && K.hoc || ai.vt && ai.vt[0], q, i, het; if (c0) C = [c0].concat(C.filter(function (c) { return c !== c0; }));
    for (q = 0; q < 2 && !het; q++) for (i = 0; i < C.length && !het; i++) MUC[C[i]].phan.forEach(function (p) { p.muc.forEach(function (x) { if (!het && !x[2] === !!q && duocMo(C[i], x)) het = f(C[i], x); }); });
  }

  /* ===== phần giáo viên giao trong tập đề in: em làm trên giấy rồi tự đánh dấu ===== */
  function soNgay(s) { s = s.split('-'); return Date.UTC(+s[0], s[1] - 1, +s[2]) / 864e5; }
  function tenNgay(d) { var t = new Date(d * 864e5); return ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'][(d + 4) % 7] + ' ' + t.getUTCDate() + '/' + (t.getUTCMonth() + 1); }
  function giao() {
    var G = K.giao, d; if (!G || !MUC[G.c] || !G.han || !ai.thu && G.em && G.em.indexOf(ai.i) < 0) return null;
    d = soNgay(G.han);
    var L = []; MUC[G.c].phan.forEach(function (p) { p.muc.forEach(function (x) { if (G.d.indexOf(x[0]) >= 0) L.push({ x: x, xong: K.xong(G.c, x[3]), mo: duocMo(G.c, x) }); }); });
    if (!L.length) return null;
    var m = G.mo ? soNgay(G.mo) : 0;   /* mo: ngày giáo viên dự định mở lời giải các dạng còn khóa, chỉ để báo cho em */
    return { c: G.c, L: L, dang: L.filter(function (x) { return !x.xong; }), con: d - ngay(), han: tenNgay(d), moLg: m >= ngay() ? tenNgay(m) : '' };
  }
  function keDang(L) { var d = [], k = []; L.forEach(function (x) { if (/^Dạng /.test(x.x[1])) d.push(x.x[1].slice(5)); else k.push(x.x[1]); }); return (d.length ? ['Dạng ' + d.join(', ')] : []).concat(k).join(', '); }
  function loiGiao(g) {
    var k = keDang(g.dang), t;
    if (g.con < 0) return 'Bạn còn ' + k + ' trong phần được giao. Xong lúc nào thì đánh dấu lúc đó, vướng chỗ nào thì nhắn giáo viên nhé.';
    if (!g.con) return 'Hôm nay là hạn phần được giao, bạn còn ' + k + '. Làm được tới đâu hay tới đó.';
    if (g.con < 3) return 'Còn ' + g.con + ' ngày là tới hạn, bạn còn ' + k + '. Mình làm từng dạng một nhé.';
    t = Math.floor(g.con / g.dang.length);
    return 'Phần được giao còn ' + k + ', hạn ' + g.han + '.' + (t > 1 && g.dang.length > 1 ? ' Khoảng ' + t + ' ngày một dạng là vừa.' : '');
  }
  function theGiao(g) {
    return '<div class="piba"><b>Phần được giao</b><p>Chương ' + g.c.slice(1) + ' trong tập đề, hạn ' + g.han + (g.con > 0 ? ', còn ' + g.con + ' ngày' : g.con ? '' : ', là hôm nay') + '.</p>' + g.L.map(function (x) {
      return '<div class="pig"><button type="button" role="checkbox" aria-checked="' + x.xong + '" data-xong="' + x.x[3] + '"><i></i><span>' + esc(x.x[1]) + '<small>' + esc(x.x[2]) + '</small></span></button>' + (x.mo ? '<a href="' + lk(g.c, x.x[3], 0) + '">Lời giải</a>' : '<em>Chưa mở</em>') + '</div>';
    }).join('') + '<p class="pinho">Làm xong trên giấy thì bạn đánh dấu, giáo viên thấy phần này.' + (g.L.some(function (x) { return !x.mo; }) ? ' Dạng ghi "Chưa mở" thì bạn tự làm trước, lời giải mở ' + (g.moLg || 'sau') + '.' : '') + '</p></div>';
  }

  /* ===== lời nói ===== */
  function chon(k, A) { var i = Math.floor(Math.random() * A.length); if (R.l && R.l[k] === i) i = (i + 1) % A.length; (R.l = R.l || {})[k] = i; var s = A[i].replace(/%t/g, ai.goi); return s.charAt(0).toUpperCase() + s.slice(1); }
  function chao() {
    var g = new Date().getHours(), hq = (R.n || {})[ngay() - 1] || 0, hn = (R.n || {})[ngay()] || 0, lan = R.d ? ngay() - R.d : 0;
    if (g >= 23 || g < 5) return chon('khuya', ['Khuya rồi %t ơi. Làm một bài ngắn rồi ngủ nhé, mai đầu óc tỉnh hơn.', 'Giờ này còn học, Pi thương %t ghê. Đừng thức quá muộn nhé.']);
    if (!R.d) return 'Chào %t, mình là Pi. Mỗi lần bạn vào học, Pi tìm sẵn một bài hợp với bạn.'.replace('%t', ai.goi);
    if (lan > 6) return chon('lau', ['Gặp lại %t rồi, vui quá. Mình khởi động nhẹ một bài nhé.', '%t quay lại rồi. Bài vở vẫn ở đây, mình đi tiếp từ chỗ cũ.']);
    if (hn >= 5) return chon('nhieu', ['Hôm nay bạn đã học ' + hn + ' bài. Làm thêm hay nghỉ đều được nhé.', hn + ' bài trong một ngày, chắc tay lắm rồi.']);
    if (hq >= 3) return chon('homqua', ['Hôm qua bạn học được ' + hq + ' bài. Hôm nay mình đi tiếp nhé.', 'Chào %t. ' + hq + ' bài hôm qua là một bước dài đấy.']);
    return chon('chao', ['Chào %t. Pi chọn sẵn một bài cho bạn rồi.', '%t đến rồi. Mình bắt đầu bằng một bài nhé.', 'Chào %t. Hôm nay làm từng bài một thôi, không cần vội.', 'Chào %t. Chỉ cần một bài thật kĩ là đã đáng một buổi học.']);
  }
  var TAM = {
    vui: ['Thoải mái', ['Tốt quá. Vậy mình thử một bài nhé.', 'Nghe vậy Pi vui theo. Mình vào bài thôi.']],
    met: ['Hơi mệt', ['Mệt thì mình làm ít thôi. Pi để sẵn một bài vừa sức, hoặc bạn nghỉ hôm nay cũng được.', 'Cảm ơn bạn đã nói với Pi. Một bài nhẹ là đủ cho hôm nay.']],
    cang: ['Căng thẳng', ['Căng thẳng trước kì thi là chuyện thường gặp. Bạn thử thở chậm vài nhịp, uống ngụm nước đã. Nếu thấy quá sức, bạn nói với giáo viên hoặc người nhà nhé.']]
  };

  /* ===== hình Pi: bạn robot nhỏ, ăng ten là cây bút chì ===== */
  function hinh(m) {
    var mat = m === 'cuoi' ? '<path d="M31 50q6-8 12 0M57 50q6-8 12 0" fill="none" stroke="#f8bd2f" stroke-width="4.5" stroke-linecap="round"/>' : m === 'ngu' ? '<path d="M31 48q6 5 12 0M57 48q6 5 12 0" fill="none" stroke="#f8bd2f" stroke-width="4" stroke-linecap="round"/>' : '<g class="pimat" fill="#f8bd2f"><ellipse cx="37" cy="48" rx="5" ry="6.5"/><ellipse cx="63" cy="48" rx="5" ry="6.5"/></g>';
    return '<svg viewBox="0 0 100 104" aria-hidden="true"><g transform="rotate(12 56 20)"><path d="M52 6l4-6 4 6v16h-8z" fill="#f8bd2f"/><path d="M52 6l4-6 4 6z" fill="#fdf3da"/><path d="M54.5 2.2L56 0l1.5 2.2z" fill="#12306e"/><path d="M52 17h8v5h-8z" fill="#e5452f"/></g><rect x="5" y="42" width="10" height="18" rx="5" fill="#1b4fd0"/><rect x="85" y="42" width="10" height="18" rx="5" fill="#1b4fd0"/><rect x="11" y="21" width="78" height="56" rx="24" fill="#fdf3da" stroke="#12306e" stroke-width="3"/><rect x="20" y="30" width="60" height="38" rx="17" fill="#12306e"/>' + mat + '<path d="M44 58q6 5 12 0" fill="none" stroke="#fdf3da" stroke-width="3" stroke-linecap="round"/><path d="M30 80h40l4 21H26z" fill="#1b4fd0" stroke="#12306e" stroke-width="3" stroke-linejoin="round"/><path d="M41 87h18M46 87v9M54 87v6q0 3 3 3" fill="none" stroke="#fdf3da" stroke-width="3" stroke-linecap="round"/></svg>';
  }
  var CSS = '.pi{position:fixed;z-index:40;right:16px;bottom:14px;width:64px;height:68px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 5px 7px rgba(16,37,74,.28))}.pi svg{display:block;width:100%;height:100%}.pi:hover svg{transform:translateY(-3px)}.pi svg{transition:transform .2s}.pi:focus-visible{outline:3px solid #f8bd2f;border-radius:16px}' +
    '.pimat{transform-origin:50px 48px;animation:pichop 5.5s infinite}@keyframes pichop{0%,95%,100%{transform:scaleY(1)}97.5%{transform:scaleY(.1)}}.pi.gat svg{animation:pigat .7s}@keyframes pigat{30%{transform:translateY(-8px)}60%{transform:translateY(0)}80%{transform:translateY(-3px)}}' +
    '.pibong,.pibang{position:fixed;z-index:41;right:16px;background:var(--paper);color:var(--ink);border:1.5px solid var(--line2);box-shadow:0 14px 30px -14px rgba(16,37,74,.45)}.pibong{bottom:90px;width:290px;max-width:calc(100vw - 32px);padding:12px 38px 12px 16px;border-radius:16px 16px 4px 16px;font-size:15.5px;line-height:1.5}.pibong p{margin:0}.pibong a,.pibang a.pil{display:inline-flex;align-items:center;min-height:42px;margin-top:8px;padding:0 16px;border-radius:10px;background:var(--btn);color:#fff;font-weight:700;text-decoration:none}' +
    '.pix{position:absolute;top:2px;right:2px;width:40px;height:40px;padding:0;border:0;background:none;color:var(--sub);font-size:22px;line-height:1;cursor:pointer}' +
    '.pibang{bottom:14px;width:360px;max-width:calc(100vw - 32px);max-height:calc(100vh - 28px);overflow-y:auto;border-radius:18px;padding:16px 18px 10px}.pidau{display:flex;gap:12px;align-items:center;padding-right:26px}.pidau svg{flex:none;width:58px;height:60px}.pidau p{margin:0;font-size:16px;line-height:1.5}' +
    '.piba{margin:14px 0 0;padding:12px 14px 14px;border-radius:12px;background:var(--soft)}.piba b{display:block;font:800 17px/1.35 var(--fd)}.piba p{margin:3px 0 0;font-size:15px;line-height:1.5}.pih{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.pih .pin,.pin{min-height:42px;padding:0 14px;border:1.5px solid var(--line2);border-radius:10px;background:var(--paper);color:var(--nav,var(--accent));font:inherit;font-weight:600;font-size:15px;cursor:pointer}.piba .pin{margin-top:8px}.pin:hover{border-color:var(--accent)}' +
    '.pig{display:flex;align-items:center;gap:10px;border-top:1px solid var(--line2)}.pig:first-of-type{margin-top:10px}.pig button{flex:1;display:flex;align-items:center;gap:12px;min-height:50px;padding:6px 0;border:0;background:none;color:inherit;font:inherit;font-weight:700;font-size:15.5px;line-height:1.3;text-align:left;cursor:pointer}.pig small{display:block;font-weight:400;font-size:13.5px;color:var(--sub)}.pig i{flex:none;position:relative;width:24px;height:24px;border:2px solid var(--line2);border-radius:7px;background:var(--paper)}.pig [aria-checked=true] i{background:#0e734f;border-color:#0e734f}.pig [aria-checked=true] i::after{content:"";position:absolute;left:6px;top:1px;width:6px;height:12px;border:solid #fff;border-width:0 3px 3px 0;transform:rotate(45deg)}.pig a{flex:none;padding:12px 0;color:var(--accent);font-weight:600;font-size:14.5px}.pig em{flex:none;font-style:normal;font-size:14px;color:var(--sub)}' +
    '.pihoi{margin:14px 0 0}.pihoi>span{display:block;font-weight:600;margin-bottom:6px;font-size:15px}.pinho{margin:6px 0 0;font-size:13.5px;line-height:1.45;color:var(--sub)}.picuoi{display:flex;justify-content:space-between;gap:10px;margin-top:10px;border-top:1px solid var(--line)}.picuoi button{min-height:44px;padding:0;border:0;background:none;color:var(--accent);font:inherit;font-weight:600;font-size:14.5px;cursor:pointer}.pibang textarea{width:100%;min-height:92px;margin-top:12px;padding:10px 12px;border:2px solid var(--line2);border-radius:10px;background:var(--paper);color:inherit;font:inherit}.pibang textarea:focus{border-color:var(--accent);outline:0}' +
    'body.copi{padding-bottom:84px}@media(max-width:699px){.pi{width:54px;height:58px;right:10px;bottom:10px}.pibong{right:10px;bottom:76px}.pibang{right:0;left:0;bottom:0;width:auto;max-width:none;border-radius:18px 18px 0 0;padding-bottom:max(10px,env(safe-area-inset-bottom))}.pi.gõ{display:none}}@media(prefers-reduced-motion:reduce){.pimat,.pi.gat svg{animation:none}.pi svg{transition:none}}@media print{.pi,.pibong,.pibang{display:none}}';

  function boBong() { if (bong) { bong.parentNode.removeChild(bong); bong = null; } }
  /* bong bóng tự ẩn. tuBam = em vừa bấm việc đó, nên Pi được trả lời ngay */
  function noi(t, u, chu, tuBam) {
    if (bang) return; var gio = new Date().getTime();
    if (!tuBam && (R.im || gio - (P.lan || 0) < 48e4)) return;
    if (!tuBam) P.lan = gio;
    boBong(); bong = document.createElement('div'); bong.className = 'pibong'; bong.setAttribute('role', 'status');
    bong.innerHTML = '<p>' + esc(t) + '</p>' + (u ? '<a href="' + esc(u) + '">' + esc(chu) + '</a>' : '') + '<button type="button" class="pix" aria-label="Đóng">×</button>';
    document.body.appendChild(bong); bong.querySelector('.pix').onclick = boBong;
    var a = bong.querySelector('a'); if (a) a.onclick = u === '#giao' ? function (e) { e.preventDefault(); moBang(chao(), 'cuoi'); } : di;
    var b0 = bong, h; function an() { h = setTimeout(function () { if (bong === b0) boBong(); }, u ? 16000 : 9000); } an();
    b0.onmouseenter = function () { clearTimeout(h); }; b0.onmouseleave = an;
  }
  function gat() { if (!nut) return; nut.className = 'pi'; void nut.offsetWidth; nut.className = 'pi gat'; }
  /* bài nằm ngay trong trang này thì đổi địa chỉ rồi tải lại để khung trang mở đúng bài */
  function di(e) { var u = this.getAttribute('href'); if (CH && u.split('#')[0] === MUC[CH].link) { e.preventDefault(); location.hash = u.split('#')[1]; location.reload(); } }
  function dong() { if (bang) { bang.parentNode.removeChild(bang); bang = null; nut.style.display = ''; nut.focus(); } }
  function moBang(loi, m) {
    boBong(); if (!bang) { bang = document.createElement('div'); bang.className = 'pibang'; bang.setAttribute('role', 'dialog'); bang.setAttribute('aria-label', 'Pi, trợ lí học tập'); document.body.appendChild(bang); cac = deXuat(); vi = 0; }
    nut.style.display = 'none';
    var g = giao(), x = cac[vi], hoi = K.kho('ol11_tam_' + ai.i) !== String(ngay());
    bang.innerHTML = '<div class="pidau">' + hinh(m || 'thuong') + '<p>' + esc(loi) + '</p></div><button type="button" class="pix" aria-label="Đóng">×</button>' + (g && (g.dang.length || g.con >= 0) ? theGiao(g) : '') +
      (g && g.dang.length ? '' : x ? '<div class="piba"><b>' + esc(x.t) + '</b><p>' + esc(x.vs) + '</p><div class="pih"><a class="pil" href="' + esc(x.u) + '">Làm bài này</a>' + (cac.length > 1 ? '<button type="button" class="pin" data-p="khac">Bài khác</button>' : '') + '</div></div>' : '<div class="piba"><p>Bạn đã đi hết các bài đang mở. Nghỉ ngơi nhé, có bài mới Pi báo.</p></div>') +
      (hoi ? '<div class="pihoi"><span>Hôm nay bạn thấy thế nào?</span><div class="pih">' + Object.keys(TAM).map(function (k) { return '<button type="button" class="pin" data-tam="' + k + '">' + TAM[k][0] + '</button>'; }).join('') + '</div><p class="pinho">Câu trả lời chỉ ở trên máy này, Pi không gửi cho ai.</p></div>' : '') +
      '<div class="picuoi"><button type="button" data-p="nhan">Nhắn giáo viên</button><button type="button" data-p="im">' + (R.im ? 'Cho Pi tự nhắc' : 'Để Pi im lặng') + '</button></div>';
    [].forEach.call(bang.querySelectorAll('.pil,.pig a'), function (l) { l.onclick = di; }); bang.querySelector('.pix').onclick = dong;
  }
  function soan(loi) {
    bang.innerHTML = '<div class="pidau">' + hinh('thuong') + '<p>' + esc(loi || 'Bạn muốn nói gì với giáo viên? Chỉ giáo viên đọc được.') + '</p></div><button type="button" class="pix" aria-label="Đóng">×</button><textarea maxlength="300" aria-label="Lời nhắn cho giáo viên"></textarea><div class="pih" style="margin:8px 0"><button type="button" class="pin" data-p="gui">Gửi</button><button type="button" class="pin" data-p="ve">Quay lại</button></div>';
    bang.querySelector('.pix').onclick = dong; bang.querySelector('textarea').focus();
  }
  function bam(e) {
    var t = e.target.closest ? e.target.closest('[data-p],[data-tam],[data-xong]') : null, a; if (!t || !bang) return;
    if ((a = t.getAttribute('data-tam'))) { K.kho('ol11_tam_' + ai.i, String(ngay())); tam = a; K.kho('ol11_tamv_' + ai.i, ngay() + a); cac = deXuat(); vi = 0; var g = giao(); if (g && g.dang.length && a !== 'cang') return moBang(a === 'vui' ? 'Tốt quá. Vậy mình làm tiếp ' + g.dang[0].x[1] + ' nhé.' : g.con > 1 ? 'Mệt thì nghỉ trước đã. Hạn còn ' + g.con + ' ngày, mai mình làm tiếp.' : 'Mệt thì làm ít thôi. Xong dạng nào, bạn đánh dấu dạng đó.', a === 'vui' ? 'cuoi' : 'thuong'); return moBang(chon('tam' + a, TAM[a][1]), a === 'vui' ? 'cuoi' : 'thuong'); }
    if ((a = t.getAttribute('data-xong'))) {
      a = +a; var h = giao(), da = !K.xong(h.c, a), cuon = bang.scrollTop; K.xong(h.c, a, da); h = giao();
      moBang(!da ? 'Pi bỏ dấu rồi, bạn làm tiếp nhé.' : h.dang.length ? chon('dau', ['Xong thêm một dạng rồi. ', 'Ghi nhận rồi nhé. ', 'Tốt lắm. ']) + 'Còn ' + keDang(h.dang) + '.' : 'Bạn đã xong hết phần được giao. Nghỉ ngơi thoải mái nhé.', da ? 'cuoi' : 'thuong');
      bang.scrollTop = cuon; bang.querySelector('[data-xong="' + a + '"]').focus(); return;
    }
    a = t.getAttribute('data-p');
    if (a === 'khac') { vi = (vi + 1) % cac.length; moBang(chon('khac', ['Vậy thử bài này xem.', 'Còn bài này thì sao?', 'Được, Pi đổi bài khác.'])); }
    if (a === 'im') { R.im = R.im ? 0 : 1; luuR(); moBang(R.im ? 'Pi sẽ im lặng. Khi cần, bạn cứ bấm vào Pi.' : 'Pi sẽ nhắc khi có việc cần thôi.', R.im ? 'ngu' : 'cuoi'); }
    if (a === 'nhan') soan(); if (a === 've') moBang(chao());
    if (a === 'gui') {
      var o = bang.querySelector('textarea'), s = o.value.trim(); if (!s) return o.focus();
      if (!ai.t) return moBang('Đây là bản xem thử nên lời nhắn chưa gửi đi.'); t.disabled = true;
      K.gui({ v: 'nhan', t: ai.t, s: s }, function (r) { if (!bang) return; if (r.ok) moBang('Pi đã chuyển lời nhắn tới giáo viên.', 'cuoi'); else { soan('Chưa gửi được, bạn thử lại nhé.'); bang.querySelector('textarea').value = s; } });
    }
  }

  /* ===== khung trang báo cho Pi ===== */
  function xong(k) { return k & 7; }
  P.ghi = function (c, k, f, cu, x) {
    if (!nut) return; D[c] = D[c] || {}; D[c][k] = f; var id = c + '.' + k, h = ngay(), a = k.split('.'), m = muc(c, +a[0]);
    if (xong(f) && !xong(cu)) { R.n = R.n || {}; R.n[h] = (R.n[h] || 0) + 1; for (var z in R.n) if (z < h - 10) delete R.n[z]; }
    R.o = R.o || {};
    if (f & 12 && !(cu & 12) && !R.o[id]) { R.o[id] = [h, 0]; var ks = Object.keys(R.o); if (ks.length > 150) delete R.o[ks.sort(function (p, q) { return R.o[p][0] - R.o[q][0]; })[0]]; }
    luuR();
    if (f & 8 && !(cu & 8)) return noi(chon('kho', ['Pi báo cho giáo viên rồi. Vài hôm nữa mình cùng xem lại bài này.', 'Biết chỗ mình chưa hiểu là đã đi được nửa đường rồi. Bài này sẽ được nói kĩ hơn.', 'Bạn báo như vậy là giúp giáo viên biết cần giảng thêm chỗ nào.']), '', '', true);
    if (x && x.ok === false && x.inp !== truoc[id]) { truoc[id] = x.inp; sai[id] = (sai[id] || 0) + 1; if (sai[id] === 2) return noi(x.gy ? 'Chưa ra cũng không sao. Bạn dò lại từng dòng, nhất là chỗ đổi dấu và điều kiện.' : 'Chưa ra cũng không sao. Bạn mở gợi ý thử một bước xem.'); }
    if (f & 16 && !(cu & 16)) { gat(); if (sai[id] >= 2) return noi(chon('kien', ['Sai rồi tự sửa được, bài này bạn sẽ nhớ lâu.', 'Bạn không bỏ cuộc, và ra rồi.'])); }
    if (xong(f) && !xong(cu) && m && m.x[2] && chuaLam(c, m.x) < 0) return noi('Bạn đã đi hết ' + m.x[1] + '. Nghỉ mắt một chút rồi hãy sang dạng mới.');
  };
  P.den = function (c, d, b) {
    if (!nut) return; ai.vt = [c, d, b]; var id = c + '.' + d + '.' + b, o = (R.o || {})[id], h = ngay();
    if (o && h - o[0] >= (o[1] ? 7 : 3)) { if (o[1]) delete R.o[id]; else R.o[id] = [h, 1]; luuR(); }
  };
  P.nhap = function (d, r, vt) {   /* dữ liệu từ máy chủ */
    if (!nut) return; if (vt && !ai.vt) ai.vt = vt; for (var c in d) { D[c] = D[c] || {}; for (var k in d[c]) if (D[c][k] === undefined) D[c][k] = d[c][k]; }
    if (r && r.o) { R.o = R.o || {}; for (k in r.o) if (!R.o[k]) R.o[k] = r.o[k]; } if (r && r.im !== undefined && R.im === undefined) R.im = r.im; if (r && r.d && !R.d) R.d = r.d;
    P.daNhan = true; luuR(); if (P.choChao) P.choChao();
  };
  P.chay = function (ch) {
    ai = K.nguoi(); MUC = window.OLMUC; if (!ai || !MUC || nut || !K.pi && !ai.thu) return;
    CH = ch; mo = K.mo; ai.goi = ai.thu ? 'bạn' : ai.ten; ai.vt = doc('ol11_vt_e' + ai.i, null); R = doc('ol11_pi_' + ai.i, {}); D = K.dl();
    var v = K.kho('ol11_tamv_' + ai.i) || ''; if (v.indexOf(String(ngay())) === 0) tam = v.slice(String(ngay()).length);
    var s = document.createElement('style'); s.textContent = CSS.replace('.gõ', '.go'); document.head.appendChild(s); document.body.className += ' copi';
    nut = document.createElement('button'); nut.type = 'button'; nut.className = 'pi'; nut.setAttribute('aria-label', 'Hỏi Pi nên làm bài nào'); nut.innerHTML = hinh('thuong'); document.body.appendChild(nut);
    nut.onclick = function () { moBang(chao(), 'cuoi'); bang.querySelector('.pix').focus(); };
    document.addEventListener('click', bam); document.addEventListener('keydown', function (e) { if (e.keyCode === 27) { if (bang) dong(); else boBong(); } });
    /* điện thoại: đang gõ đáp số thì Pi tránh chỗ */
    document.addEventListener('focusin', function (e) { if (e.target.tagName === 'INPUT') { nut.className = 'pi go'; boBong(); } }); document.addEventListener('focusout', function () { nut.className = 'pi'; });
    /* chào một lần mỗi buổi, chỉ ở mục lục */
    if (!ch) { var k = 'ol11_pic', co = null; try { co = sessionStorage.getItem(k); sessionStorage.setItem(k, '1'); } catch (e) {} if (!co) { P.choChao = function () { P.choChao = null; var x = deXuat()[0], g = giao(); if (g && g.dang.length && g.con > -4) noi((R.d ? '' : 'Chào ' + ai.goi + ', mình là Pi. ') + loiGiao(g), '#giao', 'Xem phần được giao'); else noi(chao(), x && x.u, x && x.t.replace(/^Chương \d+, /, '')); R.d = ngay(); luuR(); }; setTimeout(function () { if (P.choChao) P.choChao(); }, ai.t ? 6000 : 1200); } }
    else if (R.d !== ngay()) { R.d = ngay(); luuR(); }
    if (ch) setTimeout(function () { noi('Bạn học 40 phút rồi. Đứng dậy vươn vai, uống ngụm nước nhé.'); }, 24e5);
  };
})();
