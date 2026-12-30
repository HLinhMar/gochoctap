/* Ô nhập đáp số hiện như máy tính cầm tay: phân số, căn, số mũ, logarit nhập tới đâu thấy tới đó.
   Ô <input> cũ vẫn còn (ẩn đi) và giữ đáp số ở dạng một dòng, ví dụ -((√(7))/(4)), nên máy chấm không phải đổi.
   Trang gọi OLNHAP.gan(khóa bài) sau mỗi lần vẽ. Viết ES5. */
(function () {
  var CON = { frac: ['a', 'b'], can: ['a'], can3: ['a'], mu: ['a'], log: ['a', 'b'], ln: ['a'] };
  var MO = /^[(\[]$/, DONG = /^[)\]]$/, NGAN = /^[;<>≤≥=∪∈≠]$/;
  var O = [], CHU = null, NHO = {}, RS = [];   /* các ô đang có, ô đang nhập, đáp số chưa chấm */

  /* ---------- cây công thức ---------- */
  function hang(n, f) { return { k: [], n: n || null, f: f || '' }; }
  function nut(t, s) { var n = { t: t }, F = CON[t] || []; if (s) n.s = s; for (var i = 0; i < F.length; i++) n[F[i]] = hang(n, F[i]); return n; }
  function dat(r, i, n) { n.r = r; r.k.splice(i, 0, n); }
  function chuyen(r, i, L) { for (var j = 0; j < L.length; j++) dat(r, i + j, L[j]); }
  function vt(n) { return n.r.k.indexOf(n); }
  function goc(r) { while (r.n) r = r.n.r; return r; }
  function rong(n) { return (CON[n.t] || []).every(function (f) { return !n[f].k.length; }); }

  /* cây -> một dòng cho máy chấm */
  function dong(r) {
    return r.k.map(function (n) {
      switch (n.t) {
        case 'frac': return '((' + dong(n.a) + ')/(' + dong(n.b) + '))';
        case 'can': return '√(' + dong(n.a) + ')';
        case 'can3': return '∛(' + dong(n.a) + ')';
        case 'mu': return '^(' + dong(n.a) + ')';
        case 'log': return (n.a.k.length ? 'log_(' + dong(n.a) + ')' : 'log') + '(' + dong(n.b) + ')';
        case 'ln': return 'ln(' + dong(n.a) + ')';
        case 'w': return /^(hoặc|và)$/.test(n.s) ? ' ' + n.s + ' ' : n.s;
      }
      return n.s === '·' ? '*' : n.s;
    }).join('');
  }
  /* ngoặc đóng khớp với ngoặc mở ở vị trí i của dãy kí tự */
  function khop(A, i) { for (var d = 0, j = i; j < A.length; j++) { if (MO.test(A[j])) d++; else if (DONG.test(A[j]) && !--d) return j; } return -1; }
  function khopL(A, i) { for (var d = 0, j = i; j >= 0; j--) { if (DONG.test(A[j])) d++; else if (MO.test(A[j]) && !--d) return j; } return -1; }
  function kt(L) { return L.map(function (n) { return n.t === 'c' ? n.s : '@'; }); }
  /* rút phần đứng ngay trước vị trí i ra làm tử số */
  function tuso(r, i) {
    var A = kt(r.k), j = i;
    while (j > 0) {
      var n = r.k[j - 1], c = A[j - 1];
      if (n.t === 'w') break;
      if (DONG.test(c)) { var m = khopL(A, j - 1); if (m < 0) break; j = m; continue; }
      if (n.t !== 'c' || /[0-9.,πxnmae°!]/.test(c)) { j--; continue; }
      if (c === 'k' && j === i) { j--; continue; }
      break;
    }
    var L = r.k.splice(j, i - j);
    if (L.length > 1 && L[0].s === '(' && khop(kt(L), 0) === L.length - 1) L = L.slice(1, -1);
    return { i: j, L: L };
  }
  /* một dòng -> cây, dùng cho đáp số đã lưu và khi dán */
  function doc(s) {
    s = String(s).replace(/[−–]/g, '-').replace(/[×*]/g, '·').replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/sqrt|căn/gi, '√').replace(/pi/gi, 'π').replace(/²/g, '^2').replace(/³/g, '^3').replace(/ⁿ/g, '^n').replace(/^\s+|\s+$/g, '');
    function vao(r, s) {
      var A = s.split(''), i = 0, n, m, j;
      function them(n) { dat(r, r.k.length, n); return n; }
      function mot(q) {   /* đọc đúng một thừa số vào hàng q */
        var e;
        if (A[i] === '(' && (e = khop(A, i)) > 0) { vao(q, s.slice(i + 1, e)); i = e + 1; return; }
        var x = /^(-?\d+([.,]\d+)?|-?[√∛](\(|\d+)?|log|ln|-?[a-zπ∞])/.exec(s.slice(i)); if (!x) return;
        if (/[√∛]/.test(x[0])) { if (A[i] === '-') { dat(q, q.k.length, nut('c', '-')); i++; } var g = nut(A[i++] === '√' ? 'can' : 'can3'); dat(q, q.k.length, g); mot(g.a); return; }
        vao(q, x[0]); i += x[0].length;
      }
      while (i < A.length) {
        var c = A[i], t = s.slice(i);
        if ((m = /^\s*(vô nghiệm|không có|mọi x|không|hoặc|và|hay)\s*/i.exec(t))) { them(nut('w', m[1])); i += m[0].length; continue; }
        if (/\s/.test(c)) { i++; continue; }
        if (c === '(' && A[i + 1] === '(' && (j = khop(A, i)) > 0) {
          m = khop(A, i + 1);
          if (A[m + 1] === '/' && A[m + 2] === '(' && khop(A, m + 2) === j - 1) { n = them(nut('frac')); vao(n.a, s.slice(i + 2, m)); vao(n.b, s.slice(m + 3, j - 1)); i = j + 1; continue; }
        }
        if (c === '√' || c === '∛') { i++; n = them(nut(c === '√' ? 'can' : 'can3')); mot(n.a); continue; }
        if (c === '^') { i++; n = them(nut('mu')); mot(n.a); continue; }
        if (c === '/') { i++; var u = tuso(r, r.k.length); n = nut('frac'); chuyen(n.a, 0, u.L); them(n); mot(n.b); while (A[i] === '^' || A[i] === '!') { if (A[i] === '!') dat(n.b, n.b.k.length, nut('c', A[i++])); else { i++; u = nut('mu'); dat(n.b, n.b.k.length, u); mot(u.a); } } continue; }
        if (/^log/.test(t)) { i += 3; n = them(nut('log')); if (A[i] === '_') { i++; mot(n.a); } mot(n.b); continue; }
        if (/^ln/.test(t)) { i += 2; n = them(nut('ln')); mot(n.a); continue; }
        them(nut('c', c)); i++;
      }
    }
    var r = hang(); vao(r, s); return r;
  }

  /* ---------- vẽ ---------- */
  var CANSVG = '<svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12.5L2.4 11L5.4 19L9.9 .8"/></svg>';
  function cao(n) {
    switch (n.t) {
      case 'frac': return .92 * (caoH(n.a) + caoH(n.b));
      case 'can': case 'can3': return caoH(n.a) * 1.08;
      case 'mu': return 1 + .45 * caoH(n.a);
      case 'log': return Math.max(1, caoH(n.b));
      case 'ln': return caoH(n.a);
    }
    return 1;
  }
  function caoH(r) { return r.k.reduce(function (h, n) { return Math.max(h, cao(n)); }, 1); }
  function E(s) { return s === '<' ? '&lt;' : s === '>' ? '&gt;' : s; }
  function ngoac(s, h) { return '<span class="q-ng"' + (h > 1.3 ? ' style="transform:scale(' + Math.min(1.25, 1 + (h - 1) * .12) + ',' + h.toFixed(2) + ')"' : '') + '>' + s + '</span>'; }
  function veH(r, C) {
    var id = RS.push(r) - 1, A = kt(r.k), H = {}, h = '', i, m, x;
    for (i = 0; i < A.length; i++) if (MO.test(A[i]) && (m = khop(A, i)) > 0) { x = r.k.slice(i, m).reduce(function (a, n) { return Math.max(a, cao(n)); }, 1); H[i] = H[m] = x; }
    for (i = 0; i <= r.k.length; i++) {
      if (C && C.r === r && C.i === i) h += '<span class="q-tro"></span>';
      if (i === r.k.length) break;
      h += '<span class="q-n" data-j="' + i + '">' + veN(r.k[i], i, r, H, C) + '</span>';
    }
    return '<span class="q-h' + (r.k.length ? '' : ' q-tr') + '" data-h="' + id + '">' + h + (r.k.length ? '' : '&#8203;') + '</span>';
  }
  function veN(n, i, r, H, C) {
    var p = r.k[i - 1], c = n.s;
    switch (n.t) {
      case 'frac': return '<span class="q-fr"><span class="q-tu">' + veH(n.a, C) + '</span><span class="q-mau">' + veH(n.b, C) + '</span></span>';
      case 'can': case 'can3': return (n.t === 'can3' ? '<sup class="q-ba">3</sup>' : '') + '<span class="q-ca">' + CANSVG + '<span class="q-ru">' + veH(n.a, C) + '</span></span>';
      case 'mu': var h = p ? (H[i - 1] || cao(p)) : 1; return '<span class="q-mu" style="vertical-align:' + (.55 + (h - 1) * .62).toFixed(2) + 'em">' + veH(n.a, C) + '</span>';
      case 'log': var tr = !n.a.k.length && !(C && C.r === n.a) && n.b.k.length; return '<span class="q-fn">log</span><span class="q-cs"' + (tr ? ' hidden' : '') + '>' + veH(n.a, C) + '</span>' + ngoac('(', caoH(n.b)) + veH(n.b, C) + ngoac(')', caoH(n.b));
      case 'ln': return '<span class="q-fn">ln</span>' + ngoac('(', caoH(n.a)) + veH(n.a, C) + ngoac(')', caoH(n.a));
      case 'w': return '<span class="q-w' + (/^(hoặc|và|hay)$/.test(c) ? ' q-nt' : '') + '">' + c + '</span>';
    }
    if (H[i]) return ngoac(c, H[i]);
    if (/[a-zA-Zα-ωπ]/.test(c)) return '<i>' + c + '</i>';
    if (/^[-+±·:]$/.test(c)) { var hai = p && !(p.t === 'w' || p.t === 'c' && /^[-+±·:;(\[<>≤≥=∪]$/.test(p.s)); return '<span' + (hai ? ' class="q-pt"' : '') + '>' + (c === '-' ? '−' : c === '·' ? '⋅' : c) + '</span>'; }
    if (NGAN.test(c)) return '<span class="' + (c === ';' ? 'q-cp' : 'q-qh') + '">' + E(c) + '</span>';
    return E(c);
  }
  function ve(o) {
    var C = o === CHU && !o.khoa ? o.c : null, D = o.e;
    D.innerHTML = '<span class="q-trong">' + veH(o.r, C) + '</span>'; D.setAttribute('aria-label', o.ten + (o.i.value ? ': ' + o.i.value : ', chưa nhập'));
    var t = D.querySelector('.q-tro'); if (t) { var a = t.getBoundingClientRect(), b = D.getBoundingClientRect(); if (a.right > b.right - 12) D.scrollLeft += a.right - b.right + 28; else if (a.left < b.left + 12) D.scrollLeft -= b.left - a.left + 28; }
  }
  function luu(o) { o.i.value = dong(o.r); NHO[o.kh] = o.i.value; o.doi = true; o.e.removeAttribute('data-kq'); ve(o); }

  /* ---------- nhập ---------- */
  function ra(o, n) { o.c = { r: n.r, i: vt(n) + 1 }; }
  function thoat(o) { var n = o.c.r.n; if (!n) return false; ra(o, n); return true; }
  function tuChu(o, s) { var n = nut('w', s); o.r = hang(); dat(o.r, 0, n); o.c = { r: o.r, i: 1 }; }
  function cach(o, s) { var c = o.c; dat(c.r, c.i++, nut('c', s)); }
  function cau(o, t) {   /* chèn một khung: phân số, căn, mũ, logarit */
    var c = o.c, n = nut(t), u, p = c.r.k[c.i - 1];
    if (t === 'mu') { if (!p || p.t === 'w' || p.t === 'c' && /^[-+±·:;(\[<>≤≥=∪]$/.test(p.s)) return; if (p.t === 'mu') { o.c = { r: p.a, i: p.a.k.length }; return; } }
    if (t === 'frac') { u = tuso(c.r, c.i); chuyen(n.a, 0, u.L); dat(c.r, u.i, n); o.c = n.a.k.length ? { r: n.b, i: 0 } : { r: n.a, i: 0 }; return; }
    dat(c.r, c.i, n); o.c = { r: n.a, i: 0 };
  }
  var GO = [['vonghiem', 'Vô nghiệm', 1], ['vônghiệm', 'Vô nghiệm', 1], ['hoặc', 'hoặc'], ['hoac', 'hoặc'], ['sqrt', '', 'can'], ['cbrt', '', 'can3'], ['căn', '', 'can'], ['can', '', 'can'], ['log', '', 'log'], ['ln', '', 'ln'], ['pi', 'π'], ['oo', '∞'], ['<=', '≤'], ['>=', '≥']];
  function goChu(o) {   /* gõ pi, sqrt, log... bằng bàn phím */
    var c = o.c, i, j, w;
    for (i = 0; i < GO.length; i++) {
      w = GO[i][0]; if (c.i < w.length) continue;
      for (j = 0; j < w.length; j++) { var n = c.r.k[c.i - w.length + j]; if (n.t !== 'c' || n.s.toLowerCase() !== w.charAt(j)) break; }
      if (j < w.length) continue;
      c.r.k.splice(c.i - w.length, w.length); c.i -= w.length;
      if (GO[i][2] === 1) tuChu(o, GO[i][1]); else if (GO[i][2]) cau(o, GO[i][2]); else if (GO[i][1].length > 1) dat(c.r, c.i++, nut('w', GO[i][1])); else cach(o, GO[i][1]);
      return;
    }
  }
  function nhap(o, s) {
    var c = o.c, n = c.r.n, A, i, d;
    if (o.r.k.length === 1 && o.r.k[0].t === 'w' && !/^(hoặc|và|hay)$/.test(o.r.k[0].s)) { o.r = hang(); c = o.c = { r: o.r, i: 0 }; n = null; }
    if (/^(Không có|Vô nghiệm|Mọi x|không)$/.test(s)) return tuChu(o, s);
    if (s === '/') return cau(o, 'frac'); if (s === '√') return cau(o, 'can'); if (s === '∛') return cau(o, 'can3');
    if (s === '^') return cau(o, 'mu'); if (s === 'log_') return cau(o, 'log'); if (s === 'ln') return cau(o, 'ln');
    if (s === '-∞') { cach(o, '-'); return cach(o, '∞'); }
    if (s === '_') return;
    if (s === '*' || s === '×' || o.nhan && s === 'x' && c.i && !/^[-+·;(\[]$/.test(c.r.k[c.i - 1].s || '')) s = '·';
    if (s === '(' && n) {   /* gõ ngoặc trong khung trống: khung đã thay cho ngoặc */
      if (n.t === 'log' && c.r === n.a) { o.c = { r: n.b, i: 0 }; n.b.ng = 1; return; }
      if (!c.r.k.length && !c.r.ng) { c.r.ng = 1; return; }
    }
    if (DONG.test(s)) while (c.r.n) {   /* ngoặc đóng thừa trong khung: ra ngoài khung */
      A = kt(c.r.k.slice(0, c.i)); for (d = 0, i = 0; i < A.length; i++) d += MO.test(A[i]) ? 1 : DONG.test(A[i]) ? -1 : 0;
      if (d > 0) break; var het = s === ')' && (c.r.ng || c.r.n.t === 'log' && c.r === c.r.n.b || c.r.n.t === 'ln'); if (het) c.r.ng = 0; thoat(o); c = o.c; if (het) return;
    }
    if (NGAN.test(s) || s === 'hoặc') while (c.r.n) { thoat(o); c = o.c; }
    if (s === 'hoặc') { dat(c.r, c.i++, nut('w', s)); return; }
    cach(o, s); goChu(o);
  }
  function trai(o) {
    var c = o.c, n = c.r.n, F, j;
    if (c.i > 0) { var p = c.r.k[c.i - 1]; F = CON[p.t]; if (F) { var q = p[F[F.length - 1]]; o.c = { r: q, i: q.k.length }; } else c.i--; return; }
    if (!n) return; F = CON[n.t]; j = F.indexOf(c.r.f); if (j) { o.c = { r: n[F[j - 1]], i: n[F[j - 1]].k.length }; } else o.c = { r: n.r, i: vt(n) };
  }
  function phai(o) {
    var c = o.c, n = c.r.n, F, j;
    if (c.i < c.r.k.length) { var p = c.r.k[c.i]; F = CON[p.t]; if (F) o.c = { r: p[F[0]], i: 0 }; else c.i++; return; }
    if (!n) return; F = CON[n.t]; j = F.indexOf(c.r.f); if (j < F.length - 1) o.c = { r: n[F[j + 1]], i: 0 }; else ra(o, n);
  }
  function doc2(o, len) { for (var r = o.c.r; r.n; r = r.n.r) if (r.n.t === 'frac' && r.f === (len ? 'b' : 'a')) { var q = r.n[len ? 'a' : 'b']; o.c = { r: q, i: q.k.length }; return true; } return false; }
  function xoa(o) {
    var c = o.c, n = c.r.n, p, F, i;
    if (c.i > 0) {
      p = c.r.k[c.i - 1]; F = CON[p.t];
      if (!F || rong(p)) { c.r.k.splice(--c.i, 1); return; }
      for (i = F.length - 1; !p[F[i]].k.length; i--); o.c = { r: p[F[i]], i: p[F[i]].k.length }; return;
    }
    if (!n) return;
    if (n.t === 'log' && c.r === n.b) { o.c = { r: n.a, i: n.a.k.length }; return; }
    F = CON[n.t]; var j = vt(n), r = n.r, L = [], v = 0;   /* bỏ khung, giữ lại phần đã nhập bên trong */
    for (i = 0; i < F.length; i++) { if (n[F[i]] === c.r) v = L.length; L = L.concat(n[F[i]].k); }
    r.k.splice(j, 1); chuyen(r, j, L); o.c = { r: r, i: j + v };
  }
  function phimBam(o, s) { if (o.khoa) return; if (s === '⌫') xoa(o); else if (s === '◀') trai(o); else if (s === '▶') phai(o); else nhap(o, s); if (s === '◀' || s === '▶') ve(o); else luu(o); }

  /* ---------- gắn vào trang ---------- */
  function chon(o) { if (CHU === o) return; var c = CHU; CHU = o; if (c && O.indexOf(c) >= 0) { c.e.className = 'mn'; ve(c); } if (o) { o.e.className = 'mn co'; ve(o); } }
  function cua(el) { for (var i = 0; i < O.length; i++) if (O[i].e === el || O[i].e.contains(el)) return O[i]; return null; }
  var HINH = { '/': '<span class="q-fr"><span class="q-tu"><b class="q-o"></b></span><span class="q-mau"><b class="q-o"></b></span></span>', '√': '<span class="q-ca">' + CANSVG + '<span class="q-ru"><b class="q-o"></b></span></span>', '∛': '<sup class="q-ba">3</sup><span class="q-ca">' + CANSVG + '<span class="q-ru"><b class="q-o"></b></span></span>', '^': '<i>x</i><span class="q-mu" style="vertical-align:.5em"><b class="q-o"></b></span>', 'log_': 'log<span class="q-cs"><b class="q-o"></b></span>', 'π': '<i>π</i>', 'k': '<i>k</i>', 'n': '<i>n</i>', 'm': '<i>m</i>', 'x': '<i>x</i>', '-': '−', '·': '⋅', '-∞': '−∞', 'không': 'Không tuần hoàn' };
  var DOC = { '/': 'Phân số', '√': 'Căn bậc hai', '∛': 'Căn bậc ba', '^': 'Số mũ', 'log_': 'Logarit', '⌫': 'Xóa', '◀': 'Sang trái', '▶': 'Sang phải', '·': 'Dấu nhân', '-': 'Dấu trừ', '+': 'Dấu cộng' };
  var SO = ['7', '8', '9', '(', ')', '◀', '▶', '4', '5', '6', '+', '-', '·', '⌫', '1', '2', '3', '0', ','];
  function nutBam(s, l) { return '<button type="button" data-n="' + E(s) + '" class="' + l + (/^[a-zA-ZÀ-ỹ ]{3,}$/.test(s) && s !== 'ln' ? ' q-ch' : '') + '"' + (DOC[s] ? ' aria-label="' + DOC[s] + '"' : '') + '>' + (HINH[s] || E(s)) + '</button>'; }
  var CAU = [[/Ví dụ cách gõ: π\/6\+k2π; -π\/4\+kπ\. Gõ pi thay cho π cũng được\./, 'Các họ nghiệm cách nhau bởi dấu chấm phẩy.'], [/Ví dụ cách gõ: π\/6\+k2π < x < 5π\/6\+k2π\. Có nhiều khoảng thì nối bằng chữ hoặc\./, 'Viết a < x < b hoặc (a;b). Có nhiều khoảng thì nối bằng chữ hoặc.'], [/Ví dụ cách gõ: 2π\/3\. .*?bấm nút không\./, ''], [/Gõ các giá trị bị loại, ví dụ π\/6\+k2π; kπ\./, 'Nhập các giá trị bị loại, cách nhau bởi dấu chấm phẩy.'], [/Ví dụ cách gõ: 2\^\(n-1\)\+3.*?đặt trong ngoặc\./, ''], [/Gõ một số\. Ví dụ:.*/, ''], [/Gõ các nghiệm, cách nhau bởi dấu chấm phẩy\. Ví dụ:.*?log_3\(6\)\./, 'Các nghiệm cách nhau bởi dấu chấm phẩy.'], [/Gõ tập nghiệm dạng khoảng\. Ví dụ:/, 'Viết dạng khoảng, ví dụ'], [/Gõ nghiệm \(x;y\) của hệ\. Ví dụ:.*/, 'Viết nghiệm dạng (x;y).'], [/Ví dụ cách gõ:/, 'Ví dụ:'], [/^Gõ /, 'Nhập ']];
  function gan(kh) {
    var I = document.querySelectorAll('.nhap input'), P = document.querySelector('.nhap .phim:not(.ss)'), i;
    O = []; CHU = null; RS = [];
    if (!I.length) return;
    var K = [], B = P ? P.querySelectorAll('[data-k]') : []; for (i = 0; i < B.length; i++) K.push(B[i].getAttribute('data-k'));
    for (i = 0; i < I.length; i++) (function (el, q) {
      var o = { i: el, kh: kh + '-' + q, khoa: el.disabled, e: document.createElement('div') }, L = document.querySelector('label[for="' + el.id + '"]');
      if (!o.khoa && NHO[o.kh] !== undefined && NHO[o.kh] !== el.value) { el.value = NHO[o.kh]; o.doi = true; }
      o.r = doc(el.value); o.c = { r: o.r, i: o.r.k.length }; o.ten = L ? L.textContent.replace(/\\[a-zA-Z]+|[\\(){}]/g, ' ').replace(/\s+/g, ' ') : 'Đáp số';
      o.nhan = K.indexOf('k') < 0 && K.indexOf('x') < 0;
      var D = o.e; D.className = 'mn'; D.setAttribute('role', 'textbox');
      if (o.khoa) D.setAttribute('aria-readonly', 'true'); else D.tabIndex = 0;
      var kq = el.getAttribute('data-kq'); if (kq && !o.doi) D.setAttribute('data-kq', kq); else if (el.disabled) D.setAttribute('data-kq', 'ok');
      el.style.display = 'none'; el.parentNode.insertBefore(D, el.nextSibling); O.push(o); ve(o);
      if (L) L.addEventListener('click', function (ev) { ev.preventDefault(); if (!o.khoa) D.focus(); });
      if (o.khoa) return;
      D.addEventListener('focus', function () { chon(o); });
      D.addEventListener('blur', function () { if (CHU === o) D.className = 'mn'; });
      D.addEventListener('keydown', function (ev) { goPhim(o, ev); });
      D.addEventListener('paste', function (ev) { var s = (ev.clipboardData || window.clipboardData).getData('text'); ev.preventDefault(); if (!s) return; var r = doc(s), n = r.k.length; chuyen(o.c.r, o.c.i, r.k); o.c.i += n; luu(o); });
      D.addEventListener('click', function (ev) { chon(o); D.focus(); nhay(o, ev); });
    })(I[i], i);
    if (!O.some(function (o) { return !o.khoa; })) return;
    var cu = document.querySelector('.nhap [data-act=cham]'), N = document.createElement('div'), F = K.filter(function (s) { return s !== '⌫'; }), h = '';
    if (F.indexOf('[') >= 0 && F.indexOf(')') < 0) F.splice(F.indexOf('(') + 1, 0, ')');
    if (F.indexOf('<') >= 0) F = F.concat(['(', ')', '[', ']', ';']);
    F.forEach(function (s) { h += nutBam(s, SO.indexOf(s) >= 0 ? 'q-mt' : ''); });   /* mt: chỉ hiện ở máy tính, vì bàn phím số đã có */
    h += nutBam('⌫', 'q-mt'); SO.forEach(function (s) { h += nutBam(s, 'q-dt' + (s === '7' ? ' q-n1' : '')); });
    N.className = 'pmt'; N.innerHTML = h + '<button type="button" class="cta" data-act="cham">Chấm</button>';
    if (cu) cu.parentNode.removeChild(cu);
    var X = document.querySelector('.nhap'), hd = X.querySelector('.hd2'); if (P) P.parentNode.removeChild(P);
    X.insertBefore(N, hd);
    if (hd) { var t = hd.textContent; CAU.forEach(function (c) { t = t.replace(c[0], c[1]); }); t = t.replace(/^\s+|\s+$/g, ''); if (t) hd.textContent = t; else hd.parentNode.removeChild(hd); }
    N.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
    N.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-n]'); if (!b) return; ev.stopPropagation();
      var o = CHU && !CHU.khoa ? CHU : O.filter(function (x) { return !x.khoa; })[0]; chon(o); if (document.activeElement !== o.e) o.e.focus(); phimBam(o, b.getAttribute('data-n'));
    });
  }
  function nhay(o, ev) {   /* chạm vào chỗ nào trong công thức thì con trỏ tới đó */
    var h = ev.target.closest ? ev.target.closest('.q-h') : null, r, i = 0;
    if (!h || !o.e.contains(h)) { var b = o.e.querySelector('.q-h').getBoundingClientRect(); o.c = { r: o.r, i: ev.clientX < b.left ? 0 : o.r.k.length }; ve(o); return; }
    r = RS[+h.getAttribute('data-h')];
    for (var c = h.firstElementChild; c; c = c.nextElementSibling) if (c.className === 'q-n') { var a = c.getBoundingClientRect(); if (ev.clientX < (a.left + a.right) / 2) break; i++; }
    o.c = { r: r, i: i }; ve(o);
  }
  function goPhim(o, ev) {
    if (ev.ctrlKey && !ev.altKey || ev.metaKey) return;
    var k = ev.key, M = { Backspace: '⌫', ArrowLeft: '◀', Left: '◀', ArrowRight: '▶', Right: '▶' };
    if (k === 'Enter') { ev.preventDefault(); var c = document.querySelector('[data-act=cham]'); if (c) c.click(); return; }
    if (k === 'ArrowUp' || k === 'Up' || k === 'ArrowDown' || k === 'Down') { if (doc2(o, /Up/.test(k))) ev.preventDefault(); ve(o); return; }
    if (k === 'Home' || k === 'End') { ev.preventDefault(); o.c = { r: o.r, i: k === 'Home' ? 0 : o.r.k.length }; ve(o); return; }
    if (k === 'Delete') { ev.preventDefault(); var n = o.c.r.k[o.c.i]; if (n) { o.c.r.k.splice(o.c.i, 1); luu(o); } return; }
    if (k === ' ' || k === 'Spacebar') { ev.preventDefault(); thoat(o); ve(o); return; }
    if (M[k]) { ev.preventDefault(); phimBam(o, M[k]); return; }
    if (k && k.length === 1) { ev.preventDefault(); phimBam(o, k); }
  }
  /* còn đáp số đang nhập dở thì trang đừng tự vẽ lại */
  function dang() { return O.some(function (o) { return o.doi && o.i.value; }); }

  var KT = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/fonts/KaTeX_';
  function font(t, f) { return "@font-face{font-family:" + t + ";src:url(" + KT + f + ".woff2) format('woff2'),url(" + KT + f + ".woff) format('woff');font-display:swap}"; }
  var CSS = font('OLm', 'Main-Regular') + font('OLi', 'Math-Italic')
    + ".mn{flex:1;box-sizing:border-box;width:100%;min-width:0;min-height:54px;padding:5px 14px;border:2px solid var(--line2);border-radius:10px;background:var(--paper);color:var(--ink);display:flex;align-items:center;overflow-x:auto;overflow-y:hidden;cursor:text;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;scrollbar-width:none}.mn::-webkit-scrollbar{display:none}"
    + ".mn:focus,.mn.co{border-color:var(--accent);outline:0}.mn[data-kq=ok]{border-color:var(--ok);background:var(--okL);cursor:default}.mn[data-kq=no]{border-color:var(--red)}.mn[data-kq=no]:focus{border-color:var(--accent)}"
    + ".mn,.pmt button:not(.q-ch):not(.cta){font-family:OLm,'Cambria Math',Cambria,'Times New Roman',serif}.mn{font-size:22px;line-height:1.25}.q-trong{white-space:nowrap;flex:none;padding:2px 0}.mn i,.pmt i{font-family:OLi,'Cambria Math',Cambria,'Times New Roman',serif;font-style:normal}"
    + ".q-h.q-tr{display:inline-block;min-width:.62em;height:1.05em;line-height:1.05em;border:1.5px dashed var(--sub);border-radius:3px;vertical-align:-.18em;text-align:left}.q-trong>.q-h.q-tr{border:0;min-width:1px}"
    + ".q-tro{display:inline-block;width:2px;height:1.15em;margin:0 -1px;vertical-align:-.22em;background:var(--accent);animation:olnhay 1.1s steps(1) infinite}.mn:not(:focus):not(.co) .q-tro{visibility:hidden}@keyframes olnhay{50%{opacity:0}}@media(prefers-reduced-motion:reduce){.q-tro{animation:none}}"
    + ".q-fr{display:inline-block;display:inline-grid;grid-template-rows:1fr 1fr;vertical-align:middle;text-align:center;margin:0 .12em;font-size:.92em}.q-tu,.q-mau{display:block;padding:0 .14em}.q-tu{align-self:end;padding-bottom:.06em}.q-mau{align-self:stretch;border-top:1.5px solid currentColor;padding-top:.08em}"
    + ".q-ca{display:inline-block;position:relative;padding-left:.72em;margin:0 .06em;vertical-align:baseline}.q-ca>svg{position:absolute;left:0;top:0;width:.74em;height:100%;overflow:visible}.q-ca path{fill:none;stroke:currentColor;stroke-width:1.5;vector-effect:non-scaling-stroke;stroke-linejoin:round}.q-ru{display:inline-block;border-top:1.5px solid currentColor;padding:.07em .1em 0 .06em;min-width:.5em}.q-ba{font-size:.5em;margin-right:-.75em;vertical-align:.95em;line-height:0}"
    + ".q-mu{font-size:.7em;display:inline-block;line-height:1.1;margin-left:.06em}.q-cs{font-size:.7em;display:inline-block;vertical-align:-.4em;line-height:1.1}.q-cs[hidden]{display:none}.q-fn{margin-left:.12em}.q-ng{display:inline-block;transform-origin:50% 54%}.q-pt{margin:0 .2em}.q-qh{margin:0 .26em}.q-cp{margin-right:.36em}.q-w{font:600 .8em var(--fb)}.q-w.q-nt{margin:0 .5em}"
    + ".pmt{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}.pmt button{display:inline-flex;align-items:center;justify-content:center;min-width:46px;min-height:46px;padding:0 9px;border:1px solid var(--line2);border-radius:9px;background:var(--soft);font-size:20px;line-height:1.1;color:var(--ink);touch-action:manipulation}.pmt button:hover{border-color:var(--accent)}.pmt button:active{background:var(--line2)}.pmt .q-ch{font:600 15px/1.2 var(--fb);padding:0 13px}.pmt .q-dt{display:none}.pmt sup,.pmt .q-mu,.pmt .q-cs{align-self:center}.pmt .q-mu{position:relative;top:-.45em}.pmt .q-cs{position:relative;top:.4em}.q-o{display:inline-block;width:.5em;height:.56em;border:1.2px solid currentColor;border-radius:1px}.pmt .q-fr{font-size:15px;line-height:1}.pmt .q-fr .q-o{height:.46em}.pmt .q-tu,.pmt .q-mau{padding:.1em .2em}.pmt .q-ru{padding:.12em .12em 0}.nhap .kq mjx-container{display:inline-block;padding:.3em 0}.pmt .q-ba{align-self:flex-start;margin:7px -7px 0 0;font-size:11px;line-height:1}.pmt .cta{margin-left:auto;min-width:96px;background:var(--btn);border-color:var(--btn);color:#fff;font:700 16px/1.2 var(--fb)}"
    + "@media(hover:none),(pointer:coarse){.pmt{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;max-width:440px}.pmt button{min-width:0;padding:0 2px}.pmt .q-mt{display:none}.pmt .q-dt{display:flex;background:var(--paper)}.pmt .q-ch{grid-column:span 3;padding:0 6px}.pmt .q-n1{grid-column-start:1}.pmt .cta{grid-column:span 2;margin:0;min-width:0}}"
    + "@media(max-width:600px){.mn{font-size:21px;padding:5px 10px}}";
  var S = document.createElement('style'); S.textContent = CSS; document.head.appendChild(S);
  window.OLNHAP = { gan: gan, dang: dang, doc: function (s) { return dong(doc(s)); } };
})();
