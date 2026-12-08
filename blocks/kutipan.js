UADE.registerBlock({ jenis: 'kutipan', konten: true,
  normalize: function (isi, err) {
    return UADE.H.teksBlok(isi, err, { sumber: function (v) { return typeof v === 'string' && v.trim() ? null : 'harus teks tidak kosong'; } });
  } });

UADE.getBlock('kutipan').dokumen = function (b, c) {
  var q = UADE.el('blockquote'), p = UADE.el('p'); p.appendChild(UADE.Inline.render(b.teks, c)); q.appendChild(p);
  if (b.sumber) q.appendChild(UADE.el('footer', null, '— ' + b.sumber));
  return q;
};
UADE.getBlock('kutipan').salin = function (b) { return UADE.Salin.baris([UADE.Salin.polos(b.teks)].concat(b.sumber ? ['— ' + b.sumber] : [])); };
