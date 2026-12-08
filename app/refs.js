/* refs.js - "Dirujuk dari" / "Dirujuk di" dan peringatan Tabel Istilah (butir 7). Logika murni, tanpa DOM. */
(function (g) { var U = g.UADE = g.UADE || {};
  U.flowTexts = function (b) {
    if (b.jenis === 'paragraf' || b.jenis === 'kutipan' || b.jenis === 'catatan') return [b.teks];
    if (b.jenis === 'daftar') return b.items; return [];
  };
  U.Refs = { compute: function (cache, al, resolve, batas) {
    var byTarget = {}, byIstilah = {};
    function addT(r, src, via) {
      var k = r.materi + '#' + r.i, list = byTarget[k] = byTarget[k] || [];
      var ex = list.filter(function (x) { return x.materi === src.materi && x.i === src.i; })[0];
      if (ex) { if (ex.via.indexOf(via) < 0) ex.via.push(via); } else list.push({ materi: src.materi, i: src.i, kode: src.kode, label: src.label, via: [via] });
    }
    Object.keys(cache).forEach(function (id) {
      var rec = cache[id]; if (!rec || !rec.model) return;
      var sec = 'P', state = {};
      rec.model.blok.forEach(function (b) {
        if (b.jenis === 'subjudul') sec = b.kode;
        if (b.galat || b.opsi.dokumen === false) return;
        var ctx = { materi: id, al: al, resolve: resolve, state: state, batas: batas, blk: b, sectionKey: sec };
        var src = { materi: id, i: b.i, kode: b.kode, label: b.label };
        function walk(tk, inL) {
          tk.forEach(function (x) {
            if (x.t === 'text') {
              if (!inL && b.opsi['tautan-otomatis'] !== false) U.Autolink.find(x.v, ctx).forEach(function (f) {
                if (f.r.ok) { addT(f.r, src, 'otomatis'); (byIstilah[f.entry.row] = byIstilah[f.entry.row] || []).push(src); }
              });
            } else if (x.t === 'link') {
              if (/^uade:/.test(x.href)) { var r = resolve(x.href.slice(5)); if (r.ok) addT(r, src, 'uade'); }
              walk(x.c, true);
            } else if (x.c) walk(x.c, inL);
          });
        }
        U.flowTexts(b).forEach(function (t) { walk(U.Inline.tokens(t), false); });
      });
    });
    return { byTarget: byTarget, byIstilah: byIstilah };
  } };
  // butir 7: Tabel Istilah memakai kode padahal tujuan sudah punya id
  U.istilahWarnings = function (normalized, resolve) {
    var w = [];
    normalized.forEach(function (r) {
      if (!r.alamat || r.alamat.jenis !== 'kode') return;
      var x = resolve(r.alamat);
      if (x.id) w.push({ baris: r.baris, pesan: 'Baris ' + r.baris + ': tujuan "' + r.alamat.materi + '#' + r.alamat.tujuan + '" sudah punya id "' + x.id + '"; ganti alamat menjadi "' + r.alamat.materi + '#' + x.id + '" agar tidak rusak bila blok dipindah.' });
    });
    return w;
  };
})(typeof window !== 'undefined' ? window : globalThis);
