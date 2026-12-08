/* istilah-view.js - Daftar Istilah: istilah, alias, sumber, dirujuk di, serta peringatan */
(function (g) { var U = g.UADE = g.UADE || {}, el = U.el; U.Views = U.Views || {};
  U.Views.istilah = function (refs) {
    var R = U.Reader, S = R.state, ist = S.istilah, box = el('section');
    box.appendChild(el('h1', null, 'Daftar Istilah'));
    if (ist.gagal) { box.appendChild(el('p', 'galat', 'istilah.json gagal dimuat: ' + ist.gagal)); return box; }
    if (!S.manifest.istilah) { box.appendChild(el('p', 'redup', 'Belum ada Tabel Istilah (manifest tidak memuat "istilah").')); return box; }
    var warns = U.istilahWarnings(ist.normalized, R.resolve), notes = [];
    ist.errors.forEach(function (e) { notes.push(['galat', e.pesan]); });
    warns.forEach(function (w) { notes.push(['peringatan', w.pesan]); });
    ist.normalized.forEach(function (r) { if (!r.alamat) return; var x = R.resolve(r.alamat); if (!x.ok) notes.push(['peringatan', 'Baris ' + r.baris + ': tujuan "' + r.alamat.materi + '#' + r.alamat.tujuan + '" tidak ditemukan (' + x.alasan + '); tautan tampil sebagai teks biasa.']); });
    if (notes.length) { var ul = el('ul', 'catatan-istilah'); notes.forEach(function (n) { ul.appendChild(el('li', n[0], (n[0] === 'galat' ? 'Galat - ' : 'Peringatan - ') + n[1])); }); box.appendChild(ul); }
    var warnRows = {}; warns.forEach(function (w) { warnRows[w.baris] = 1; });
    var tbl = el('table', 'tabel-isi'), th = el('thead'), htr = el('tr'), tb = el('tbody');
    ['Istilah', 'Alias', 'Sumber', 'Dirujuk di'].forEach(function (h) { htr.appendChild(el('th', null, h)); });
    th.appendChild(htr); tbl.appendChild(th);
    ist.normalized.forEach(function (r) {
      var orig = ist.raw[r.baris - 1] || [], tr = el('tr', warnRows[r.baris] ? 'baris-peringatan' : null);
      tr.appendChild(el('td', null, String(orig[0])));
      tr.appendChild(el('td', null, ((orig[2] && orig[2].alias) || []).join(', ') || '-'));
      var c3 = el('td');
      if (r.alamat) {
        var x = R.resolve(r.alamat);
        if (x.ok) { var a = el('a', null, x.judulMateri + ', ' + x.label); a.href = U.hashDok(r.alamat.materi, r.alamat.tujuan); c3.appendChild(a); c3.appendChild(el('small', 'redup', '  ' + r.alamat.materi + '#' + r.alamat.tujuan)); }
        else { var sp = el('span', 'tautan-rusak', r.alamat.materi + '#' + r.alamat.tujuan + ' ⚠'); sp.title = x.alasan; c3.appendChild(sp); }
        if (warnRows[r.baris]) c3.appendChild(el('div', 'peringatan', 'Pakai id, bukan kode'));
      } else c3.appendChild(el('span', 'galat', 'alamat salah'));
      tr.appendChild(c3);
      var c4 = el('td'), list = refs.byIstilah[r.baris] || [];
      if (list.length) {
        var d = el('details'); d.appendChild(el('summary', null, list.length + ' tempat'));
        list.forEach(function (x) { var p = el('div'), a2 = el('a', null, R.entry(x.materi).judul + ', ' + x.label); a2.href = U.hashDok(x.materi, x.kode); p.appendChild(a2); d.appendChild(p); });
        c4.appendChild(d);
      } else c4.appendChild(el('span', 'redup', '-'));
      tr.appendChild(c4); tb.appendChild(tr);
    });
    tbl.appendChild(tb); var wrap = el('div', 'tabel-wrap'); wrap.appendChild(tbl); box.appendChild(wrap);
    return box;
  };
})(typeof window !== 'undefined' ? window : globalThis);
