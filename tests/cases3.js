/* kasus uji Tahap 3 (media) */
var UADE_TESTS3 = function (t, eq, ok) {
  var GBR = ["gambar", {"src": "assets/images/parabola.webp", "alt": "Grafik parabola a lebih dari nol membuka ke atas dan a kurang dari nol membuka ke bawah", "caption": "Arah buka parabola ditentukan tanda a"}];
  var JUDUL = 'PAHAM PERSAMAAN KUADRAT DALAM 8 MENIT !', ID = 'NinyAky-5VU';
  var VID = ["video", {"youtubeId": ID, "judul": JUDUL}];
  function blk(x) { var r = UADE.buildModel([x], { idMateri: 'm' }); eq(r.errors, []); return r.model.blok[0]; }
  function node(x) { var b = blk(x); return UADE.getBlock(b.jenis).dokumen(b, { flow: true }); }

  t('T3 video: objek final, ID polos, dan tautan menghasilkan ID yang sama', function () {
    [VID, ["video", ID], ["video", "https://youtu.be/" + ID], ["video", "https://youtu.be/" + ID + "?si=abc"],
     ["video", "https://www.youtube.com/watch?v=" + ID + "&t=5"], ["video", "https://www.youtube.com/shorts/" + ID]].forEach(function (x) { eq(blk(x).youtubeId, ID); });
  });
  t('T3 video: ID atau tautan tidak valid ditolak', function () {
    ['pendek', ID + 'x', 'Ninyaky 5VU', 'https://contoh.com/watch?v=' + ID, 'https://youtube.com.jahat.id/watch?v=' + ID, 'javascript:alert(1)', 'https://youtu.be/"><x'].forEach(function (s) {
      ok(!UADE.buildModel([["video", s]]).valid, 'seharusnya ditolak: ' + s);
    });
  });
  t('T3 video: sebelum dibuka tidak ada iframe, gambar, atau sumber luar', function () {
    var n = node(VID); eq(n.querySelectorAll('iframe,img,script,link,[src]').length, 0); ok(n.querySelector('button.video-buka') !== null);
  });
  t('T3 video: dibuka -> satu iframe youtube-nocookie dengan ID benar', function () {
    var n = node(["video", "https://youtu.be/" + ID]); n.querySelector('button').click();
    var f = n.querySelectorAll('iframe'); eq(f.length, 1); var u = new URL(f[0].getAttribute('src'));
    eq([u.protocol, u.hostname, u.pathname], ['https:', 'www.youtube-nocookie.com', '/embed/' + ID]); eq(n.querySelector('button'), null);
  });
  t('T3 video: judul + tautan untuk PDF, tetap ada setelah dibuka', function () {
    var n = node(VID);
    function cek() { eq(n.querySelector('.video-judul').textContent, JUDUL); var a = n.querySelector('.video-info a'); eq([a.getAttribute('href'), a.textContent], ['https://youtu.be/' + ID, 'https://youtu.be/' + ID]); }
    cek(); n.querySelector('button').click(); cek(); eq(n.querySelector('iframe').title, JUDUL);
  });
  t('T3 video: tanpa judul memakai "Video YouTube"', function () {
    eq(UADE.videoInfo(blk(["video", ID])).judul, 'Video YouTube'); eq(node(["video", ID]).querySelector('.video-judul').textContent, 'Video YouTube');
  });
  t('T3 gambar: alt, caption, loading="lazy", jalur dari BASE_URL', function () {
    var n = node(GBR), i = n.querySelector('img');
    eq(i.getAttribute('alt'), GBR[1].alt); eq(i.getAttribute('loading'), 'lazy');
    eq(i.getAttribute('src'), UADE.config.BASE_URL + 'assets/images/parabola.webp'); eq(n.querySelector('figcaption').textContent, GBR[1].caption);
  });
  t('T3 gambar: BASE_URL project site dihormati; URL http/https dibiarkan', function () {
    var lama = UADE.config.BASE_URL;
    try {
      UADE.config.BASE_URL = 'https://nama.github.io/repo/';
      eq(node(GBR).querySelector('img').getAttribute('src'), 'https://nama.github.io/repo/assets/images/parabola.webp');
      eq(node(["gambar", "https://example.com/a.png", {"alt": "A"}]).querySelector('img').getAttribute('src'), 'https://example.com/a.png');
    } finally { UADE.config.BASE_URL = lama; }
  });
  t('T3 gambar: lebar opsional; tanpa caption tidak ada figcaption', function () {
    var n = node(["gambar", {"src": "a.webp", "alt": "A", "lebar": 300}]);
    eq(n.style.getPropertyValue('--lebar'), '300px'); eq(n.querySelector('figcaption'), null);
    eq(node(GBR).style.getPropertyValue('--lebar'), '');
  });
  t('T3 gambar: gagal dimuat -> pesan, alt, dan alamat; caption tetap', function () {
    var n = node(["gambar", {"src": "assets/images/salah.webp", "alt": "<b>Alt</b>", "caption": "Ket"}]);
    n.querySelector('img').dispatchEvent(new Event('error'));
    eq(n.querySelector('img'), null); var p = n.querySelector('.media-gagal');
    ok(p.textContent.indexOf('Gambar gagal dimuat') === 0); ok(p.textContent.indexOf('<b>Alt</b>') > 0); ok(p.textContent.indexOf('assets/images/salah.webp') > 0);
    eq(p.querySelector('b'), null); eq(n.querySelector('figcaption').textContent, 'Ket');
  });
};
