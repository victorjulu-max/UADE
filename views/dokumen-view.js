/* dokumen-view.js - tampilan Dokumen dari Document Model (blok disembunyikan {dokumen:false} tetap bernomor) */
(function (g) { var U = g.UADE = g.UADE || {}, el = U.el; U.Views = U.Views || {};
  U.Views.dokumen = function (rec) {
    var m = rec.model, R = U.Reader, S = R.state;
    var base = { materi: m.idMateri, al: S.istilah.al, resolve: R.resolve, state: {}, batas: U.config.BATAS_TAUTAN };
    var art = el('article', 'dokumen'), sec = 'P';
    if (rec.errors.length) art.appendChild(el('p', 'galat', rec.errors.length + ' galat pada materi ini; blok bermasalah ditandai merah.'));
    m.blok.forEach(function (b) {
      if (b.jenis === 'subjudul') sec = b.kode;
      if (b.opsi.dokumen === false) return;
      var w = el('div', 'blok blok-' + (b.jenis || 'tidak-dikenal')), node;
      w.setAttribute('data-i', b.i); if (b.kode) w.setAttribute('data-kode', b.kode); if (b.opsi.id) w.setAttribute('data-bid', b.opsi.id);
      if (b.galat) {
        node = el('div', 'galat');
        b.galat.forEach(function (msg) { node.appendChild(el('p', null, 'Blok ' + b.i + (b.jenis ? ' (' + b.jenis + ')' : '') + ': ' + msg)); });
      } else {
        var def = U.getBlock(b.jenis);
        node = def && def.dokumen ? def.dokumen(b, Object.assign({}, base, { blk: b, sectionKey: sec, flow: b.opsi['tautan-otomatis'] !== false })) : null;
      }
      if (!node) return;
      var isi = node;
      if (!b.galat) { isi = el('div'); isi.appendChild(node); U.Rumus.laporkan(isi, b); if (isi.childNodes.length === 1) isi = node; }
      if (b.kode) { var k = el('span', 'kode-tag', b.kode); k.title = b.label; w.appendChild(k); }
      w.appendChild(isi); art.appendChild(w);
    });
    return art;
  };
})(typeof window !== 'undefined' ? window : globalThis);
