/* catatan: opsi "jenis" (info/peringatan) disimpan di model sebagai jenisCatatan agar tidak bentrok dengan "jenis" blok */
UADE.registerBlock({ jenis: 'catatan', konten: true,
  normalize: function (isi, err) {
    var o = UADE.H.teksBlok(isi, err, { jenis: function (v) { return v === 'info' || v === 'peringatan' ? null : 'harus info atau peringatan'; } });
    var out = { teks: o.teks, jenisCatatan: o.jenis || 'info' };
    return out;
  } });

UADE.getBlock('catatan').dokumen = function (b, c) {
  var d = UADE.el('div', 'catatan catatan-' + b.jenisCatatan), p = UADE.el('p');
  d.appendChild(UADE.el('strong', 'catatan-label', b.jenisCatatan === 'peringatan' ? 'Peringatan' : 'Info'));
  p.appendChild(UADE.Inline.render(b.teks, c)); d.appendChild(p); return d;
};
UADE.getBlock('catatan').salin = function (b) { return UADE.Salin.baris([UADE.Salin.polos(b.teks)]); };
