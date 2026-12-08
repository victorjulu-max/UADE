/* gambar: alt wajib (Bab 6.4); bentuk ringkas ["gambar","path",{"alt":"..."}] atau bentuk objek; jalur diawali "/" ditolak karena gagal di GitHub Pages project site (Lampiran B-A) */
UADE.registerBlock({ jenis: 'gambar', konten: true,
  normalize: function (isi, err, ctx) {
    ctx = ctx || {};
    var H = UADE.H;
    if (typeof isi !== 'string' && !H.isObj(isi)) { err.push('isi harus berupa path/URL atau objek {src, alt}'); return {}; }
    var o;
    if (typeof isi === 'string') {
      o = { src: isi };
      if (ctx.alt === undefined) err.push('"alt" wajib; tulis ["gambar", "path", {"alt": "..."}] atau gunakan bentuk objek {"src", "alt"}');
      else o.alt = ctx.alt;
    } else {
      o = H.pick(isi, ['src', 'alt', 'caption', 'lebar'], ['src', 'alt'], err);
      if (ctx.alt !== undefined) err.push('"alt" di opsi hanya untuk bentuk ringkas; pada bentuk objek tulis alt di dalam objek');
    }
    var out = {};
    var s = o.src;
    if (typeof s !== 'string' || !s.trim()) err.push('"src" wajib berupa teks tidak kosong');
    else if (/^https?:\/\/\S+$/i.test(s)) out.src = s;
    else if (/^\//.test(s)) err.push('"src" diawali "/" akan gagal di GitHub Pages; pakai jalur relatif (assets/images/...) atau URL http/https');
    else if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.indexOf('..') >= 0 || /\s/.test(s)) err.push('"src" tidak valid; pakai jalur relatif atau URL http/https');
    else out.src = s;
    if ('alt' in o) out.alt = H.text(o.alt, 'alt', err);
    if ('caption' in o) out.caption = H.text(o.caption, 'caption', err);
    if ('lebar' in o) { if (typeof o.lebar === 'number' && o.lebar > 0) out.lebar = o.lebar; else err.push('"lebar" harus angka positif'); }
    return out;
  } });

/* Dokumen: jalur relatif dibentuk dari BASE_URL (Lampiran B-A); dimuat malas; pesan bila gagal dimuat (Bab 6.4) */
UADE.getBlock('gambar').dokumen = function (b, c) {
  var el = UADE.el, fig = el('figure', 'gambar'), img = el('img'), url = new URL(b.src, UADE.config.BASE_URL).href;
  if (b.lebar) fig.style.setProperty('--lebar', b.lebar + 'px'); // lebar dalam piksel; tidak pernah melebihi wadah
  img.setAttribute('loading', 'lazy'); // harus dipasang sebelum src
  img.decoding = 'async'; img.alt = b.alt;
  img.onerror = function () {
    var p = el('div', 'media-gagal'); p.setAttribute('role', 'alert');
    p.appendChild(el('strong', null, 'Gambar gagal dimuat. '));
    p.appendChild(document.createTextNode('Teks alternatif: ' + b.alt));
    p.appendChild(el('code', null, url));
    fig.replaceChild(p, img);
  };
  img.src = url; fig.appendChild(img);
  if (b.caption) { var cp = el('figcaption'); cp.appendChild(UADE.Inline.render(b.caption, Object.assign({}, c, { flow: false }))); fig.appendChild(cp); }
  return fig;
};
/* URL publik gambar, alamat lengkap dari BASE_URL (Lampiran B-A) */
UADE.getBlock('gambar').salin = function (b) { return UADE.Salin.baris([new URL(b.src, UADE.config.BASE_URL).href]); };
