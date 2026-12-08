/* blok subjudul: validasi dan normalisasi */
UADE.registerBlock({ jenis: 'subjudul', konten: false,
  normalize: function (isi, err) { return UADE.H.teksBlok(isi, err); } });

UADE.getBlock('subjudul').dokumen = function (b) { return UADE.el('h2', null, b.teks); };
UADE.getBlock('subjudul').salin = function (b) { return UADE.Salin.baris([UADE.Salin.polos(b.teks)]); };
