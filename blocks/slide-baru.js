UADE.registerBlock({ jenis: 'slide-baru', konten: false,
  normalize: function (isi, err) {
    var H = UADE.H;
    if (typeof isi !== 'string' && !H.isObj(isi)) { err.push('isi harus berupa judul slide (teks) atau objek {judul}'); return {}; }
    var o = typeof isi === 'string' ? { judul: isi } : H.pick(isi, ['judul'], ['judul'], err);
    return { judul: H.text(o.judul, 'judul', err) };
  } });

UADE.getBlock('slide-baru').dokumen = function () { return null; }; // penanda tidak terlihat pada Dokumen
