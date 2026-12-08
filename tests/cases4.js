/* kasus uji Tahap 4 (rumus) */
var UADE_TESTS4 = function (t, eq, ok) {
  function model(a) { var r = UADE.buildModel(a, { idMateri: 'm' }); eq(r.errors, []); return r.model; }
  function dok(a) { var m = model(a); UADE.Reader.state.istilah = { al: UADE.Autolink.build([]) }; return UADE.Views.dokumen({ model: m, errors: [] }); }
  function n(root, s) { return root.querySelectorAll(s).length; }
  var RUSAK = '\\frac{1}{';

  t('T4 KaTeX lokal termuat', function () { ok(window.katex && katex.version === '0.19.1'); });
  t('T4 rumus blok valid dirender (mode blok), tanpa galat', function () {
    var d = dok([["rumus", {"latex": "x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}", "keterangan": "dengan $a \\neq 0$"}]]);
    eq(n(d, '.math-blok .katex-display'), 1); eq(n(d, '.keterangan .math-inline .katex'), 1); eq(n(d, '.math-gagal,.galat'), 0);
  });
  t('T4 rumus inline di paragraf, daftar, kutipan, catatan, sel tabel, caption', function () {
    var d = dok([["paragraf", "a **tebal $x^2$** b"], ["daftar", ["$y$"]], ["kutipan", "$z$"], ["catatan", "$w$"], ["tabel", {"kolom": ["K"], "baris": [["$v$"]], "keterangan": "$u$"}], ["gambar", {"src": "a.webp", "alt": "A", "caption": "$t$"}]]);
    eq(n(d, '.math-inline .katex'), 7); eq(n(d, '.katex-display'), 0); eq(n(d, '.math-gagal'), 0);
  });
  t('T4 dolar biasa (\\$) tidak menjadi rumus, juga di dalam rumus', function () {
    var d = dok([["paragraf", "harga \\$5 dan \\$10"]]); eq(n(d, '.katex'), 0); ok(d.textContent.indexOf('harga $5 dan $10') >= 0);
    eq(UADE.Inline.tokens('$\\$5 + x$').map(function (x) { return x.t; }), ['math']); eq(n(dok([["paragraf", "$\\$5 + x$"]]), '.katex'), 1);
  });
  t('T4 rumus blok rusak: LaTeX mentah + pesan bernomor blok; blok lain tetap tampil', function () {
    var d = dok([["paragraf", "awal"], ["rumus", RUSAK], ["rumus", "x^2"]]);
    eq(d.querySelector('pre.math-gagal').textContent, RUSAK); var p = d.querySelectorAll('.galat-rumus'); eq(p.length, 1);
    ok(p[0].textContent.indexOf('Blok 2 (rumus): LaTeX tidak dapat diproses') === 0, p[0].textContent); eq(n(d, '.katex-display'), 1);
  });
  t('T4 rumus inline rusak: teks asli bertanda $ + pesan bernomor blok', function () {
    var d = dok([["judul", "J"], ["paragraf", "baik $x$ buruk $\\perintahpalsu$ akhir"]]);
    eq(d.querySelector('span.math-gagal').textContent, '$\\perintahpalsu$'); eq(n(d, '.math-inline .katex'), 1);
    ok(d.querySelector('.galat-rumus').textContent.indexOf('Blok 2 (paragraf): rumus inline tidak dapat diproses') === 0);
  });
  t('T4 isi rumus tidak menjadi HTML; perintah tidak tepercaya tidak membuat tautan', function () {
    var d = dok([["paragraf", "$\\text{<img src=x onerror=alert(1)>}$"], ["rumus", "\\href{javascript:alert(1)}{x}"], ["rumus", "\\includegraphics{https://x.id/a.png}"]]);
    eq(n(d, 'img'), 0); eq(n(d, 'a'), 0);
  });
  t('T4 definisi \\gdef tidak bocor antar rumus', function () {
    ok(UADE.Rumus.cek('\\gdef\\zz{1} \\zz', true) === null); ok(UADE.Rumus.cek('\\zz', true) !== null);
  });
  t('T4 pemeriksaan Pratinjau: melaporkan rumus rusak per blok tanpa mengubah model', function () {
    var m = model([["rumus", "x^2"], ["rumus", RUSAK], ["daftar", ["$\\salah$"]], ["tabel", {"kolom": ["K"], "baris": [["$\\salah$"]]}]]);
    var salinan = JSON.stringify(m), e = UADE.Rumus.cekModel(m); eq(e.map(function (x) { return x.i; }), [2, 3, 4]); eq(JSON.stringify(m), salinan);
  });
  t('T4 LaTeX mentah dapat disalin (tombol memberi sumber utuh)', function () {
    var lama = UADE.salinTeks, dapat = null; UADE.salinTeks = function (s) { dapat = s; return Promise.resolve(true); };
    try { dok([["rumus", "\\alpha + 1"]]).querySelector('.salin-latex').click(); eq(dapat, '\\alpha + 1'); } finally { UADE.salinTeks = lama; }
  });
};
