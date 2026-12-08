/* kasus uji Tahap 5 (Isi Slide) */
var UADE_TESTS5 = function (t, eq, ok) {
  function model(a) { var r = UADE.buildModel(a, { idMateri: 'm' }); eq(r.errors, []); return r.model; }
  function salin(x) { return UADE.Salin.blok(model([x]).blok[0]); }
  function dom(html) { return new DOMParser().parseFromString(html, 'text/html').body; }
  var A = [["judul", "J"], ["paragraf", "pembuka"], ["slide-baru", "Satu"], ["paragraf", "a"], ["catatan", "rahasia", {"slide": false}], ["paragraf", "hanya slide", {"dokumen": false}], ["slide-baru", "Kosong"], ["slide-baru", "Dua"], ["subjudul", "S"], ["daftar", ["x", "y"]]];

  t('T5 pengelompokan: pembuka, penanda, slide:false keluar, dokumen:false masuk', function () {
    eq(model(A).slide, [{ judul: 'Pembuka', blok: [1, 2] }, { judul: 'Satu', blok: [4, 6] }, { judul: 'Kosong', blok: [] }, { judul: 'Dua', blok: [9, 10] }]);
    eq(model([["slide-baru", "X"], ["paragraf", "a"]]).slide.length, 1); eq(model([["paragraf", "a"]]).slide.length, 1);
  });
  t('T5 salin teks: tanpa penanda Markdown; $rumus$ tetap mentah; \\$ menjadi $', function () {
    eq(salin(["paragraf", "a **tebal *miring*** [taut](https://x.id) [lain](uade:m#P1) $x^2$ \\$5"]).text, 'a tebal miring taut lain $x^2$ $5');
    eq(salin(["kutipan", {"teks": "*q*", "sumber": "S"}]).text, 'q\n— S'); eq(salin(["catatan", "**c**"]).text, 'c'); eq(salin(["subjudul", "S"]).text, 'S');
  });
  t('T5 salin daftar: satu baris per poin', function () {
    var s = salin(["daftar", {"tipe": "nomor", "items": ["**a**", "b"]}]); eq(s.text, 'a\nb'); eq(dom(s.html).querySelectorAll('p').length, 2);
  });
  t('T5 salin tabel: HTML + cadangan teks berpemisah tab', function () {
    var s = salin(["tabel", {"kolom": ["K1", "K2"], "baris": [["**a**", ""], ["$x$", "d"]]}]);
    eq(s.text, 'K1\tK2\na\t\n$x$\td'); var d = dom(s.html);
    eq([d.querySelectorAll('table').length, d.querySelectorAll('tr').length, d.querySelectorAll('th').length, d.querySelectorAll('td').length], [1, 3, 2, 4]);
  });
  t('T5 salin rumus: LaTeX mentah utuh', function () {
    var x = 'a < b & \\frac{1}{2}', s = salin(["rumus", {"latex": x, "keterangan": "k"}]); eq(s.text, x); eq(dom(s.html).textContent, x);
  });
  t('T5 salin gambar: URL lengkap dari BASE_URL (project site)', function () {
    var lama = UADE.config.BASE_URL;
    try { UADE.config.BASE_URL = 'https://nama.github.io/repo/'; eq(salin(["gambar", {"src": "assets/images/parabola.webp", "alt": "A"}]).text, 'https://nama.github.io/repo/assets/images/parabola.webp'); }
    finally { UADE.config.BASE_URL = lama; }
  });
  t('T5 salin video dan tautan', function () {
    eq(salin(["video", {"youtubeId": "NinyAky-5VU", "judul": "J"}]).text, 'https://youtu.be/NinyAky-5VU');
    eq(salin(["tautan", {"url": "https://example.com", "teks": "C"}]).text, 'C - https://example.com'); eq(salin(["pemisah"]), null);
  });
  t('T5 HTML di data tetap teks di papan klip', function () {
    var jahat = '<img src=x onerror=alert(1)>';
    [["paragraf", jahat], ["daftar", [jahat]], ["rumus", jahat], ["tabel", {"kolom": [jahat], "baris": [[jahat]]}]].forEach(function (x) { var d = dom(salin(x).html); eq(d.querySelector('img'), null); ok(d.textContent.indexOf(jahat) >= 0); });
  });
  t('T5 salin kartu dan salin semua: judul slide ikut, Pembuka tidak', function () {
    var m = model(A); eq(UADE.Salin.kartu(m, 0).text, 'J\npembuka'); eq(UADE.Salin.kartu(m, 1).text, 'Satu\na\nhanya slide'); eq(UADE.Salin.kartu(m, 2).text, 'Kosong');
    eq(UADE.Salin.semua(m).text, 'J\npembuka\n\nSatu\na\nhanya slide\n\nKosong\n\nDua\nS\nx\ny');
    eq(UADE.Salin.kartu(model([["slide-baru", "Pembuka"], ["paragraf", "a"]]), 0).text, 'Pembuka\na');
  });
  t('T5 tampilan: kartu, tombol per kartu + Salin semua, tanpa tautan otomatis', function () {
    UADE.Reader.state.istilah = { al: UADE.Autolink.build(UADE.validateIstilah([["pembuka", "z#P1"]]).normalized) };
    var v = UADE.Views.isiSlide({ model: model(A), errors: [], entry: { judul: 'J' } });
    eq(v.querySelectorAll('.kartu').length, 4); eq(v.querySelectorAll('button.salin').length, 5);
    eq(v.querySelectorAll('.tautan-auto,.tautan-rusak').length, 0); ok(v.textContent.indexOf('rahasia') < 0);
  });
};
