UADE.registerBlock({ jenis: 'pemisah', konten: false,
  normalize: function (isi, err) {
    if (isi !== undefined && isi !== null && isi !== '') err.push('pemisah tidak berisi apa pun (tulis ["pemisah"] atau ["pemisah", null, {opsi}])');
    return {};
  } });

UADE.getBlock('pemisah').dokumen = function () { return UADE.el('hr'); };
