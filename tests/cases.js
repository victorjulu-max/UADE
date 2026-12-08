/* kasus uji; dipakai oleh test.html (dan dapat dijalankan di Node untuk pemeriksaan cepat) */
var UADE_TESTS = function (t, eq, ok) {
  var B = function (a, id) { return UADE.buildModel(a, { idMateri: id || 'uji' }); };
  var S = UADE_SAMPLE;
  function pesan(a) { return B(a).errors.map(function (e) { return e.pesan; }).join(' | '); }
  function has(a, s) { var p = pesan(a); ok(p.indexOf(s) >= 0, 'harap memuat "' + s + '", dapat: ' + p); }

  t('data benar lolos tanpa galat', function () { var r = B(S.BENAR); eq(r.errors, []); ok(r.valid); });
  t('data salah ditolak dengan nomor blok', function () {
    var r = B(S.SALAH);
    eq(r.errors.map(function (e) { return e.i; }), [2, 3, 4, 5, 6]);
    has(S.SALAH, 'Blok 2 (grafik): jenis blok tidak dikenal');
    has(S.SALAH, 'baris 1 punya 1 sel, seharusnya 2');
    has(S.SALAH, 'ID YouTube tidak valid');
    has(S.SALAH, '"alt" wajib');
    has(S.SALAH, 'javascript:alert');
  });
  t('galat satu blok tidak menghentikan dokumen', function () { eq(B(S.SALAH).model.blok.length, 6); eq(B(S.SALAH).model.blok[0].galat, undefined); });
  t('bentuk ringkas dan bentuk objek menghasilkan model sama', function () {
    var a = [["judul","J"],["subjudul","S"],["paragraf","teks"],["daftar",["a","b"]],["kutipan","q"],["catatan","c"],["rumus","x^2"],["video","ABCDEFGHIJK"],["slide-baru","Sl"],["pemisah"]];
    var b = [["judul",{teks:"J"}],["subjudul",{teks:"S"}],["paragraf",{teks:"teks"}],["daftar",{tipe:"poin",items:["a","b"]}],["kutipan",{teks:"q"}],["catatan",{teks:"c",jenis:"info"}],["rumus",{latex:"x^2"}],["video",{youtubeId:"ABCDEFGHIJK"}],["slide-baru",{judul:"Sl"}],["pemisah",null]];
    eq(B(a).errors, []); eq(B(b).errors, []); eq(B(a).model, B(b).model);
  });
  t('tautan YouTube dan ID menghasilkan ID yang sama', function () {
    eq(B([["video","https://youtu.be/ABCDEFGHIJK"]]).model.blok[0].youtubeId, "ABCDEFGHIJK");
    eq(B([["video","https://www.youtube.com/watch?v=ABCDEFGHIJK"]]).model.blok[0].youtubeId, "ABCDEFGHIJK");
  });
  t('model tidak mengubah data sumber', function () { var s = JSON.stringify(S.BENAR); B(S.BENAR); eq(JSON.stringify(S.BENAR), s); });

  t('LaTeX dengan garis miring tidak digandakan ditolak (\\f, \\n)', function () {
    has(JSON.parse('[["rumus","\\frac{1}{2}"]]'), 'garis miring terbalik LaTeX');
    has(JSON.parse('[["rumus","a \\neq b"]]'), 'garis miring terbalik LaTeX');
    eq(B(JSON.parse('[["rumus","\\\\frac{1}{2}"]]')).errors, []);
  });
  t('parseJson memberi petunjuk untuk garis miring tunggal', function () {
    var r = UADE.parseJson('[["rumus","\\alpha"]]'); ok(!r.ok); ok(r.error.indexOf('gandakan') >= 0, r.error);
  });
  t('tautan http/https dan uade: diterima, skema lain ditolak', function () {
    eq(B([["paragraf","[a](https://x.id) [b](uade:geometri-001#F23) [c](uade:geometri-001#segitiga)"]]).errors, []);
    has([["paragraf","[a](ftp://x.id)"]], 'tidak diizinkan');
    has([["paragraf","[a](uade:salah)"]], 'tidak diizinkan');
  });
  t('teks yang berisi HTML tetap sebagai teks (tidak diubah)', function () {
    var r = B([["paragraf","<script>x</script>"]]); eq(r.errors, []); eq(r.model.blok[0].teks, "<script>x</script>");
  });

  t('kode lokasi contoh C.7 (blok tersembunyi tetap bernomor)', function () {
    var r = B(S.C7); eq(r.errors, []);
    eq(r.model.blok.map(function (b) { return [b.jenis, b.kode, b.opsi.dokumen === false ? {dokumen:false} : {}]; }), UADE_EXPECTED_C7);
    eq(r.model.blok[2].label, 'A2 : Subjudul A, Isi 2');
  });
  t('blok sebelum subjudul pertama berkode P', function () {
    var r = B([["judul","J"],["paragraf","x"],["subjudul","S"],["paragraf","y"]]);
    eq(r.model.blok.map(function (b) { return b.kode; }), [null, "P1", "A", "A1"]);
    eq(r.model.blok[1].label, 'P1 : Pembuka, Isi 1');
  });
  t('subjudul melewati Z menjadi AA, AB (huruf P dilewati sehingga Z = subjudul ke-25)', function () {
    var a = []; for (var k = 0; k < 28; k++) a.push(["subjudul", "S" + k]);
    var r = B(a); eq(r.model.blok[24].kode, "Z"); eq(r.model.blok[25].kode, "AA"); eq(r.model.blok[26].kode, "AB");
  });
  t('subjudul ke-16 berkode Q; tidak ada kode P dari subjudul', function () {
    var a = [["paragraf","x"]]; for (var k = 0; k < 17; k++) a.push(["subjudul","S"+k], ["paragraf","y"]);
    var r = B(a); var sub = r.model.blok.filter(function (b) { return b.jenis === 'subjudul'; }).map(function (b) { return b.kode; });
    eq(sub.slice(0, 17), ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","Q","R"]);
    ok(sub.indexOf('P') < 0, 'subjudul tidak boleh berkode P');
    eq(r.model.blok[0].kode, "P1"); eq(r.model.peringatan, []);
    var kode = r.model.blok.map(function (b) { return b.kode; }).filter(Boolean); eq(kode.length, new Set(kode).size, 'kode harus unik');
  });
  t('gambar ringkas: alt di opsi lolos; tanpa alt ditolak; sama dengan bentuk objek', function () {
    var r = B([["gambar","assets/images/parabola.webp",{"alt":"Grafik parabola"}]]); eq(r.errors, []);
    eq(r.model.blok[0].alt, "Grafik parabola"); eq(r.model.blok[0].opsi, {});
    eq(r.model, B([["gambar",{"src":"assets/images/parabola.webp","alt":"Grafik parabola"}]]).model);
    has([["gambar","assets/images/parabola.webp"]], '"alt" wajib');
    has([["gambar","assets/images/x.webp",{"alt":""}]], '"alt" wajib berupa teks tidak kosong');
    has([["gambar",{"src":"a.webp","alt":"x"},{"alt":"y"}]], 'hanya untuk bentuk ringkas');
    has([["paragraf","x",{"alt":"y"}]], 'opsi "alt" tidak dikenal');
    has([["gambar","/assets/x.webp",{"alt":"x"}]], 'GitHub Pages');
  });
  t('judul, pemisah, slide-baru, tautan tidak dihitung', function () {
    var r = B([["subjudul","S"],["pemisah"],["slide-baru","x"],["judul","j"],["paragraf","p"]]);
    eq(r.model.blok.map(function (b) { return b.kode; }), ["A", null, null, null, "A1"]);
  });

  t('id: di elemen ketiga, subjudul boleh punya id', function () {
    var r = B([["subjudul","S",{"id":"bagian-satu"}],["paragraf","Teks",{"id":"segitiga-sama-sisi"}]]);
    eq(r.errors, []); eq(r.model.blok[1].opsi.id, "segitiga-sama-sisi");
  });
  t('id di dalam objek isi ditolak', function () { has([["paragraf",{"teks":"x","id":"abc"}]], 'id ditulis di elemen ketiga'); });
  t('id berbentuk kode lokasi ditolak (A2, F23, P1)', function () {
    ["A2","F23","P1"].forEach(function (c) { has([["paragraf","x",{"id":c}]], 'berbentuk kode lokasi'); });
  });
  t('id ganda ditolak; id tidak valid ditolak', function () {
    has([["paragraf","x",{"id":"a-b"}],["paragraf","y",{"id":"a-b"}]], 'sudah dipakai blok 1');
    has([["paragraf","x",{"id":"Tidak Valid"}]], 'tidak valid');
  });
  t('opsi tidak dikenal ditolak', function () { has([["paragraf","x",{"warna":"merah"}]], 'opsi "warna" tidak dikenal'); });

  t('kelompok slide: pembuka, penanda eksplisit, slide:false', function () {
    var r = B([["judul","J"],["paragraf","a"],["slide-baru","S1"],["paragraf","b",{"slide":false}],["paragraf","c"],["slide-baru","S2"],["paragraf","d"]]);
    eq(r.model.slide, [{judul:"Pembuka",blok:[1,2]},{judul:"S1",blok:[5]},{judul:"S2",blok:[7]}]);
  });
  t('subjudul tidak otomatis membuat slide', function () {
    eq(B([["subjudul","A"],["paragraf","x"],["subjudul","B"],["paragraf","y"]]).model.slide.length, 1);
  });

  t('alamat tujuan baku: id bila ada, selain itu kode', function () {
    var r = B([["subjudul","S"],["paragraf","a"],["paragraf","b",{"id":"bagian-b"}]], 'geometri-001');
    eq(r.model.toc.map(function (x) { return x.alamat; }), ["geometri-001#A", "geometri-001#A1", "geometri-001#bagian-b"]);
    eq(r.model.toc[2].idBlok, "bagian-b"); eq(r.model.toc[1].jenis, "paragraf");
  });
  t('ringkasan Daftar Isi dipotong sekitar 60 karakter', function () {
    var r = B([["paragraf", new Array(100).join("a")]]); ok(r.model.toc[0].ringkasan.length === 61, 'panjang ' + r.model.toc[0].ringkasan.length);
  });

  t('istilah: tiga variasi huruf dan spasi dinormalkan sama', function () {
    ["Segitiga Sama Sisi","segitiga   sama sisi","SEGITIGA SAMA SISI"].forEach(function (v) {
      var r = UADE.validateIstilah([[v,"geometri-001#F23"]]); eq(r.errors, []); eq(r.normalized[0].istilah, "segitiga sama sisi");
    });
    ok(UADE.validateIstilah([["Segitiga Sama Sisi","g#A1"],["SEGITIGA  sama sisi","g#A2"]]).errors.length === 1);
  });
  t('istilah: alias ganda, alias=utama (juga baris sendiri), terlalu pendek', function () {
    function e(rows) { return UADE.validateIstilah(rows).errors.map(function (x) { return x.pesan; }).join(' | '); }
    ok(e([["segitiga","g#A1",{"alias":["tiga sudut"]}],["bangun","g#A2",{"alias":["Tiga  Sudut"]}]]).indexOf('ganda') >= 0);
    ok(e([["segitiga","g#A1"],["bangun","g#A2",{"alias":["SEGITIGA"]}]]).indexOf('sama dengan istilah utama') >= 0);
    ok(e([["segitiga","g#A1",{"alias":["segitiga"]}]]).indexOf('sama dengan istilah utama') >= 0);
    ok(e([["ab","g#A1"]]).indexOf('kurang dari 3') >= 0);
    ok(e([["segitiga","g#A1",{"alias":["ab"]}]]).indexOf('kurang dari 3') >= 0);
  });
  t('istilah: alamat salah bentuk ditolak, alamat benar diterima', function () {
    ok(UADE.validateIstilah([["segitiga","geometri-001"]]).errors.length === 1);
    ok(UADE.validateIstilah([["segitiga","/geometri-001#A1"]]).errors.length === 1);
    eq(UADE.parseAlamat("geometri-001#F23"), {materi:"geometri-001",tujuan:"F23",jenis:"kode"});
    eq(UADE.parseAlamat("geometri-001#segitiga-sama-sisi").jenis, "id");
  });
  t('manifest: contoh lolos, jalur "/" dan id ganda ditolak', function () {
    var d = {id:"a-1",judul:"J",kategori:"K",file:"data/a-1.json",versiSkema:"1.0",rev:1};
    eq(UADE.validateManifest({schemaVersion:"1.0",dokumen:[d]}), []);
    ok(UADE.validateManifest({schemaVersion:"1.0",dokumen:[Object.assign({},d,{file:"/data/a.json"})]}).length === 1);
    ok(UADE.validateManifest({schemaVersion:"1.0",dokumen:[d,d]}).length === 1);
  });
};
