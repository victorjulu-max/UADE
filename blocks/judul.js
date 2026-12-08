/* blok judul: validasi dan normalisasi */
UADE.registerBlock({ jenis: 'judul', konten: false,
  normalize: function (isi, err) { return UADE.H.teksBlok(isi, err); } });

UADE.getBlock('judul').dokumen = function (b) { return UADE.el('h1', null, b.teks); };
UADE.getBlock('judul').salin = function (b) { return UADE.Salin.baris([UADE.Salin.polos(b.teks)]); };
