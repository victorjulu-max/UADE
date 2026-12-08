/* kasus uji Tahap 2 */
var UADE_TESTS2 = function (t, eq, ok) {
  var T = UADE.Inline.tokens;
  t('T2 Markdown inline: tebal, miring, tautan, rumus mentah', function () {
    eq(T('a **b** *c* [d](https://x.id) $x^2$').map(function (x) { return x.t; }), ['text','strong','text','em','text','link','text','math']);
    eq(T('harga \\$5 dan $x$')[0].v, 'harga $5 dan ');
    eq(T('2*3 = 6').length, 1);
  });
  t('T2 Markdown inline: skema berbahaya dan HTML tetap teks', function () {
    eq(T('[x](javascript:alert(1))').length, 1); eq(T('<b>x</b>').length, 1);
    eq(T('[x](uade:geometri-001#F23)')[0].t, 'link'); eq(T('[x](uade:salah)')[0].t, 'text');
  });
  if (typeof document !== 'undefined') t('T2 render tidak menyisipkan HTML (tanpa innerHTML)', function () {
    var d = document.createElement('div'); d.appendChild(UADE.Inline.render('<img src=x onerror=alert(1)> **tebal**'));
    ok(d.querySelector('img') === null); ok(d.textContent.indexOf('<img') === 0); ok(d.querySelector('strong') !== null);
  });

  var rows = UADE.validateIstilah([["segitiga","g#A1"],["segitiga sama sisi","g#A2"],["persegi panjang","g#B1",{"alias":["persegi-panjang"]}]]).normalized;
  var al = UADE.Autolink.build(rows);
  function ctx(o) { return Object.assign({ materi: 'x', al: al, resolve: function () { return { ok: true }; }, state: {}, batas: 'subjudul', blk: { i: 1, kode: 'A1', opsi: {} }, sectionKey: 'A' }, o || {}); }
  function F(s, c) { return UADE.Autolink.find(s, c || ctx()).map(function (x) { return x.teks; }); }
  t('T2 autolink: terpanjang didahulukan, kata utuh, tidak peka huruf', function () {
    eq(F('Segitiga sama sisi itu'), ['Segitiga sama sisi']); eq(F('segitigaku bersegitiga'), []); eq(F('SEGITIGA'), ['SEGITIGA']);
  });
  t('T2 autolink: akhiran -nya/-lah/-kah/-pun saja', function () {
    eq(F('segitiganya'), ['segitiganya']); eq(F('segitigalah', ctx()), ['segitigalah']); eq(F('segitigaan'), []);
  });
  t('T2 autolink: satu per bagian, tautan ulang di bagian berikutnya', function () {
    var c = ctx(); eq(F('segitiga dan segitiga', c), ['segitiga']); c.sectionKey = 'B'; eq(F('segitiga', c), ['segitiga']);
    var c2 = ctx({ batas: 'materi' }); F('segitiga', c2); c2.sectionKey = 'B'; eq(F('segitiga', c2), []);
    var c3 = ctx({ batas: 'blok' }); F('segitiga', c3); c3.blk = { i: 2, kode: 'A2', opsi: {} }; eq(F('segitiga', c3), ['segitiga']);
  });
  t('T2 autolink: alias, dan istilah+alias dihitung satu', function () {
    eq(F('persegi-panjang'), ['persegi-panjang']); eq(F('persegi panjang dan persegi-panjang'), ['persegi panjang']);
  });
  t('T2 autolink: tidak menaut ke blok sendiri (kode atau id)', function () {
    eq(F('segitiga', ctx({ materi: 'g', blk: { i: 1, kode: 'A1', opsi: {} } })), []);
    eq(F('segitiga', ctx({ materi: 'g', blk: { i: 5, kode: 'C1', opsi: { id: 'A1' } } })), []);
  });
  t('T2 autolink: tujuan tak ditemukan dilaporkan (r.ok=false)', function () {
    var r = UADE.Autolink.find('segitiga', ctx({ resolve: function () { return { ok: false, alasan: 'x' }; } }));
    eq(r.length, 1); eq(r[0].r.ok, false);
  });

  function setup(a, b) {
    var S = UADE.Reader.state; S.manifest = { dokumen: [{ id: 'a', judul: 'Materi A' }, { id: 'b', judul: 'Materi B' }] };
    S.cache = { a: { model: UADE.buildModel(a, { idMateri: 'a' }).model }, b: { model: UADE.buildModel(b, { idMateri: 'b' }).model } };
  }
  t('T2 resolver: id, kode, tersembunyi, tidak ada, materi tak terdaftar', function () {
    setup([["subjudul","S"],["paragraf","x",{"id":"p-satu"}],["paragraf","y",{"dokumen":false}]], [["paragraf","z"]]);
    var R = UADE.Reader.resolve;
    eq([R('a#A1').ok, R('a#A1').i, R('a#A1').id], [true, 2, 'p-satu']); eq(R('a#p-satu').i, 2);
    eq(R('a#A2').ok, false); ok(R('a#A2').alasan.indexOf('disembunyikan') >= 0); eq(R('a#Z9').ok, false); ok(R('c#A1').alasan.indexOf('manifest') >= 0);
    eq(R('a#A1').label, 'A1 : Subjudul A, Isi 1'); eq(R('a#A1').judulMateri, 'Materi A');
  });
  t('T2 refs: Dirujuk dari (otomatis + uade) dan Dirujuk di', function () {
    setup([["subjudul","S"],["paragraf","x",{"id":"p-satu"}]], [["paragraf","Kita bahas segitiga dan [lihat](uade:a#p-satu)."]]);
    var al2 = UADE.Autolink.build(UADE.validateIstilah([["segitiga","a#p-satu"]]).normalized);
    var r = UADE.Refs.compute(UADE.Reader.state.cache, al2, UADE.Reader.resolve, 'subjudul');
    eq(r.byTarget['a#2'].length, 1); eq(r.byTarget['a#2'][0].materi, 'b'); eq(r.byTarget['a#2'][0].via, ['otomatis', 'uade']);
    eq(r.byIstilah[1].length, 1);
  });
  t('T2 peringatan: istilah memakai kode padahal tujuan punya id', function () {
    setup([["subjudul","S"],["paragraf","x",{"id":"p-satu"}]], [["paragraf","z"]]);
    var W = function (adr) { return UADE.istilahWarnings(UADE.validateIstilah([["segitiga", adr]]).normalized, UADE.Reader.resolve); };
    eq(W('a#A1').length, 1); ok(W('a#A1')[0].pesan.indexOf('a#p-satu') >= 0); eq(W('a#p-satu').length, 0); eq(W('b#P1').length, 0);
  });
  t('T2 router: parse hash', function () {
    var P = UADE.Router.parse;
    eq(P('').name, 'perpustakaan'); eq(P('#/').name, 'perpustakaan'); eq(P('#/istilah').name, 'istilah');
    eq(P('#/geometri-001/dokumen/F23'), { name: 'materi', id: 'geometri-001', tampilan: 'dokumen', blok: 'F23' });
    eq(P('#/geometri-001'), { name: 'materi', id: 'geometri-001', tampilan: 'dokumen', blok: null });
    eq(P('#/geometri-001/daftar-isi').tampilan, 'daftar-isi'); eq(P('#/Salah Id/x').name, 'tidak-ada'); eq(P('#/%E0%A4%A').name, 'tidak-ada');
    eq(UADE.hashDok('m-1', 'F23'), '#/m-1/dokumen/F23');
  });
  t('T2 reader: URL memakai BASE_URL, ?v=rev dan ?t=', function () {
    var b = UADE.config.BASE_URL;
    eq(UADE.Reader.url('data/a.json', { v: 3 }), b + 'data/a.json?v=3'); eq(UADE.Reader.url('data/manifest.json', { t: 99 }), b + 'data/manifest.json?t=99');
    ok(UADE.Reader.url('data/a.json').indexOf('/data/a.json') > 0 && !/^\/data/.test(UADE.Reader.url('data/a.json')));
  });
  t('T2 manifest: id "istilah" ditolak', function () {
    ok(UADE.validateManifest({ schemaVersion: '1.0', dokumen: [{ id: 'istilah', judul: 'J', kategori: 'K', file: 'd/a.json', versiSkema: '1.0', rev: 1 }] }).length === 1);
  });
};
