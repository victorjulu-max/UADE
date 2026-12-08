UADE.registerBlock({ jenis: 'daftar', konten: true,
  normalize: function (isi, err) {
    var H = UADE.H;
    if (!Array.isArray(isi) && !H.isObj(isi)) { err.push('isi harus berupa array teks atau objek {tipe, items}'); return {}; }
    var o = Array.isArray(isi) ? { items: isi } : H.pick(isi, ['tipe', 'items'], ['items'], err);
    var tipe = o.tipe === undefined ? 'poin' : o.tipe;
    if (tipe !== 'poin' && tipe !== 'nomor') err.push('"tipe" harus poin atau nomor');
    var items = [];
    if (!Array.isArray(o.items) || !o.items.length) err.push('"items" harus array berisi minimal satu teks');
    else o.items.forEach(function (it, k) { items.push(H.text(it, 'items[' + (k + 1) + ']', err)); });
    return { tipe: tipe, items: items };
  } });

UADE.getBlock('daftar').dokumen = function (b, c) {
  var l = UADE.el(b.tipe === 'nomor' ? 'ol' : 'ul');
  b.items.forEach(function (t) { var li = UADE.el('li'); li.appendChild(UADE.Inline.render(t, c)); l.appendChild(li); });
  return l;
};
/* satu baris per poin, tanpa penanda */
UADE.getBlock('daftar').salin = function (b) { return UADE.Salin.baris(b.items.map(UADE.Salin.polos)); };
