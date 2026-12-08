UADE.registerBlock({ jenis: 'tautan', konten: false,
  normalize: function (isi, err) {
    var H = UADE.H;
    if (!H.isObj(isi)) { err.push('tautan tidak punya bentuk ringkas; gunakan objek {"url": "...", "teks": "..."}'); return {}; }
    var o = H.pick(isi, ['url', 'teks'], ['url', 'teks'], err);
    return { url: H.url(o.url, 'url', err), teks: H.text(o.teks, 'teks', err) };
  } });

UADE.getBlock('tautan').dokumen = function (b) {
  var p = UADE.el('p'), a = UADE.el('a', 'tautan-luar', b.teks); a.href = b.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; p.appendChild(a); return p;
};
UADE.getBlock('tautan').salin = function (b) {
  var p = UADE.Salin.el('p'), a = UADE.Salin.el('a', b.teks); a.setAttribute('href', b.url);
  p.appendChild(a); p.appendChild(document.createTextNode(' - ' + b.url)); return { text: b.teks + ' - ' + b.url, html: p.outerHTML };
};
