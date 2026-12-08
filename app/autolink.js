/* autolink.js - tautan otomatis dari Tabel Istilah (Lampiran C.3). Dibuat saat render, sumber tidak diubah. */
(function (g) { var U = g.UADE = g.UADE || {};
  U.Autolink = {
    build: function (normalized) {
      var map = Object.create(null), terms = [];
      normalized.forEach(function (r) {
        if (!r.alamat) return;
        [r.istilah].concat(r.alias).forEach(function (k) { map[k] = { row: r.baris, rowKey: r.istilah, alamat: r.alamat }; terms.push(k); });
      });
      if (!terms.length) return { re: null, map: map };
      terms.sort(function (a, b) { return b.length - a.length; }); // pencocokan terpanjang didahulukan
      var alt = terms.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+'); }).join('|');
      return { map: map, re: new RegExp('(?<![\\p{L}\\p{N}])(' + alt + ')(?:nya|lah|kah|pun)?(?![\\p{L}\\p{N}])', 'giu') };
    },
    // daftar kecocokan yang akan ditautkan; memakai dan memperbarui ctx.state (batas satu tautan per istilah per bagian)
    find: function (text, ctx) {
      var al = ctx.al, res = [];
      if (!al || !al.re || !text) return res;
      var re = new RegExp(al.re.source, al.re.flags), m;
      while ((m = re.exec(text))) {
        if (!m[0].length) { re.lastIndex++; continue; }
        var e = al.map[U.normIstilah(m[1])]; if (!e) continue;
        var a = e.alamat, b = ctx.blk;
        if (a.materi === ctx.materi && (a.tujuan === b.opsi.id || a.tujuan === b.kode)) continue; // tidak menaut ke dirinya sendiri
        var scope = ctx.batas === 'blok' ? 'b' + b.i : ctx.batas === 'materi' ? 'm' : 's' + ctx.sectionKey;
        var sk = scope + '|' + e.rowKey;
        if (ctx.state[sk]) continue; ctx.state[sk] = 1;
        res.push({ start: m.index, end: m.index + m[0].length, teks: m[0], entry: e, r: ctx.resolve(a) });
      }
      return res;
    },
    apply: function (text, ctx) {
      var f = U.Autolink.find(text, ctx), out = [], pos = 0;
      f.forEach(function (x) {
        if (x.start > pos) out.push(document.createTextNode(text.slice(pos, x.start)));
        var n;
        if (x.r.ok) { n = U.el('a', 'tautan-auto', x.teks); n.href = U.hashDok(x.entry.alamat.materi, x.entry.alamat.tujuan); n.title = x.r.judulMateri + ', ' + x.r.label; }
        else { n = U.el('span', 'tautan-rusak', x.teks + ' ⚠'); n.title = 'Tujuan tidak ditemukan: ' + x.entry.alamat.materi + '#' + x.entry.alamat.tujuan + (x.r.alasan ? ' (' + x.r.alasan + ')' : ''); }
        out.push(n); pos = x.end;
      });
      if (pos < text.length) out.push(document.createTextNode(text.slice(pos)));
      return out;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
