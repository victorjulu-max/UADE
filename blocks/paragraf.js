/* blok paragraf: validasi dan normalisasi */
UADE.registerBlock({ jenis: 'paragraf', konten: true,
  normalize: function (isi, err) { return UADE.H.teksBlok(isi, err); } });

UADE.getBlock('paragraf').dokumen = function (b, c) { var p = UADE.el('p'); p.appendChild(UADE.Inline.render(b.teks, c)); return p; };
UADE.getBlock('paragraf').salin = function (b) { return UADE.Salin.baris([UADE.Salin.polos(b.teks)]); };
