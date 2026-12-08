UADE.registerBlock({ jenis: 'tabel', konten: true,
  normalize: function (isi, err) {
    var H = UADE.H;
    if (!H.isObj(isi)) { err.push('tabel tidak punya bentuk ringkas; gunakan objek {"kolom": [...], "baris": [[...]]}'); return {}; }
    var o = H.pick(isi, ['kolom', 'baris', 'keterangan'], ['kolom', 'baris'], err);
    var out = { kolom: [], baris: [] };
    if (!Array.isArray(o.kolom) || !o.kolom.length) err.push('"kolom" harus array berisi minimal satu judul kolom');
    else o.kolom.forEach(function (c, k) { out.kolom.push(H.text(c, 'kolom[' + (k + 1) + ']', err)); });
    if (!Array.isArray(o.baris)) err.push('"baris" harus array');
    else o.baris.forEach(function (r, k) {
      if (!Array.isArray(r)) { err.push('baris ' + (k + 1) + ' harus array sel'); return; }
      if (r.length !== out.kolom.length) err.push('baris ' + (k + 1) + ' punya ' + r.length + ' sel, seharusnya ' + out.kolom.length + ' (sama dengan jumlah kolom)');
      out.baris.push(r.map(function (c, j) {
        if (typeof c !== 'string') { err.push('baris ' + (k + 1) + ' sel ' + (j + 1) + ' harus teks'); return null; }
        return c === '' ? c : H.text(c, 'baris ' + (k + 1) + ' sel ' + (j + 1), err);
      }));
    });
    if ('keterangan' in o) out.keterangan = H.text(o.keterangan, 'keterangan', err);
    return out;
  } });

UADE.getBlock('tabel').dokumen = function (b, c) {
  var nf = Object.assign({}, c, { flow: false }), w = UADE.el('div', 'tabel-wrap'), t = UADE.el('table');
  if (b.keterangan) { var cp = UADE.el('caption'); cp.appendChild(UADE.Inline.render(b.keterangan, nf)); t.appendChild(cp); }
  var th = UADE.el('thead'), tr = UADE.el('tr');
  b.kolom.forEach(function (k) { var h = UADE.el('th', null, k); h.scope = 'col'; tr.appendChild(h); });
  th.appendChild(tr); t.appendChild(th);
  var tb = UADE.el('tbody');
  b.baris.forEach(function (r) { var row = UADE.el('tr'); r.forEach(function (x) { var td = UADE.el('td'); td.appendChild(UADE.Inline.render(x, nf)); row.appendChild(td); }); tb.appendChild(row); });
  t.appendChild(tb); w.appendChild(t); return w; // tabel lebar digulir di dalam wadahnya sendiri
};
/* tabel HTML dengan cadangan teks berpemisah tab */
UADE.getBlock('tabel').salin = function (b) {
  var e = UADE.Salin.el, t = e('table'), rows = [b.kolom].concat(b.baris.map(function (r) { return r.map(UADE.Salin.polos); }));
  t.setAttribute('border', '1');
  rows.forEach(function (r, k) { var tr = e('tr'); r.forEach(function (x) { tr.appendChild(e(k ? 'td' : 'th', x)); }); t.appendChild(tr); });
  return { text: rows.map(function (r) { return r.map(function (x) { return x.replace(/[\t\r\n]+/g, ' '); }).join('\t'); }).join('\n'), html: t.outerHTML };
};
