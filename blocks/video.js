/* video: ID 11 karakter [A-Za-z0-9_-] atau tautan YouTube; dinormalkan menjadi ID */
(function () {
  var RE = /^[A-Za-z0-9_-]{11}$/;
  function extract(s) {
    s = String(s).trim();
    if (RE.test(s)) return s;
    try {
      var u = new URL(s), h = u.hostname.replace(/^(www|m)\./, ''), id = null;
      if (h === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
      else if (h === 'youtube.com' || h === 'youtube-nocookie.com') {
        id = u.searchParams.get('v') || ((u.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/) || [])[1]);
      }
      if (id && RE.test(id)) return id;
    } catch (e) {}
    return null;
  }
  UADE.registerBlock({ jenis: 'video', konten: true,
    normalize: function (isi, err) {
      var H = UADE.H;
      if (typeof isi !== 'string' && !H.isObj(isi)) { err.push('isi harus berupa ID/tautan YouTube atau objek {youtubeId, judul}'); return {}; }
      var o = typeof isi === 'string' ? { youtubeId: isi } : H.pick(isi, ['youtubeId', 'judul'], ['youtubeId'], err);
      var out = {};
      var id = typeof o.youtubeId === 'string' ? extract(o.youtubeId) : null;
      if (id) out.youtubeId = id; else err.push('ID YouTube tidak valid (harus 11 karakter huruf, angka, _ atau -, atau tautan YouTube yang benar)');
      if ('judul' in o) out.judul = H.text(o.judul, 'judul', err);
      return out;
    } });
})();

/* Dokumen (Bab 6.5): iframe YouTube hanya dibuat setelah tombol ditekan. Gambar mini (Tahap 6, disetujui pemilik) hanya <img>
   dari i.ytimg.com tanpa API key; bila gagal dimuat, gambar dihapus diam-diam. Judul + tautan selalu ada di DOM untuk PDF. */
UADE.videoInfo = function (b) {
  return { judul: b.judul || 'Video YouTube', url: 'https://youtu.be/' + b.youtubeId,
    embed: 'https://www.youtube-nocookie.com/embed/' + b.youtubeId,
    gambar: 'https://i.ytimg.com/vi/' + b.youtubeId + '/hqdefault.jpg' };
};
UADE.getBlock('video').dokumen = function (b) {
  var el = UADE.el, v = UADE.videoInfo(b), box = el('div', 'video'), layar = el('div', 'video-layar');
  // tidak lazy: gambar lazy yang belum digulir ke layar tidak ikut tercetak
  // tata letak penting dipasang inline agar tetap benar walau content.css lama (gambar menumpuk di bawah tombol)
  layar.style.position = 'relative';
  var img = el('img', 'video-gambar'); img.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover'; img.alt = ''; img.loading = 'eager'; img.decoding = 'async'; img.referrerPolicy = 'no-referrer';
  img.onerror = function () { if (img.parentNode) img.parentNode.removeChild(img); };
  img.src = v.gambar; layar.appendChild(img);
  var btn = el('button', 'video-buka'); btn.type = 'button'; btn.setAttribute('aria-label', 'Putar video: ' + v.judul);
  btn.appendChild(el('span', 'video-ikon', '\u25B6')); btn.appendChild(el('strong', null, v.judul));
  btn.appendChild(el('span', 'redup', 'Klik untuk memuat video dari YouTube'));
  btn.style.position = 'relative';
  var dimuat = false;
  var putar = function () {
    if (dimuat) return; dimuat = true; // satu iframe saja, dari klik gambar mini maupun tombol
    var f = el('iframe'); f.title = v.judul;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin'; // pemutar YouTube memerlukan referrer asal
    f.src = v.embed + '?autoplay=1';
    layar.removeChild(btn); layar.style.cursor = ''; layar.appendChild(f); f.focus();
  };
  btn.onclick = putar;
  layar.style.cursor = 'pointer'; layar.onclick = putar; // klik di mana pun pada gambar mini juga memutar
  layar.appendChild(btn); box.appendChild(layar);
  var info = el('p', 'video-info'), a = el('a', 'tautan-luar', v.url); a.href = v.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  info.appendChild(el('span', 'video-judul', v.judul)); info.appendChild(document.createTextNode(' - ')); info.appendChild(a);
  box.appendChild(info); return box;
};
UADE.getBlock('video').salin = function (b) { return UADE.Salin.baris([UADE.videoInfo(b).url]); };
