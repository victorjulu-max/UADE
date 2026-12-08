/* UADE document-model.js - Array JSON -> Document Model (salinan; sumber tidak diubah)
   Kode lokasi (Lampiran C.1/C.7), id (opsi elemen ke-3), kelompok slide, data Daftar Isi. */
(function (g) {
  var U = g.UADE = g.UADE || {};
  var H = U.H;

  function huruf(n) { // 0->A, 25->Z, 26->AA, 27->AB
    var s = ''; n++;
    while (n > 0) { var r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }
  // subjudul ke-16 dst: huruf P dilewati (P hanya untuk Pembuka): A..O, Q, R, ...
  function subKode(c) { var k; do { k = huruf(c.n++); } while (k === 'P'); return k; }
  function opsiNorm(o, err) {
    var out = {};
    if (o === undefined) return out;
    if (!H.isObj(o)) { err.push('opsi (elemen ke-3) harus berupa objek'); return out; }
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (k === 'id') {
        if (typeof v !== 'string') err.push('"id" harus teks');
        else if (U.KODE_RE.test(v)) err.push('id "' + v + '" berbentuk kode lokasi; pilih id lain (huruf kecil, angka, strip)');
        else if (!U.ID_RE.test(v)) err.push('id "' + v + '" tidak valid (hanya huruf kecil, angka, strip)');
        else out.id = v;
      } else if (k === 'slide' || k === 'dokumen' || k === 'tautan-otomatis') {
        if (typeof v !== 'boolean') err.push('opsi "' + k + '" harus true atau false'); else out[k] = v;
      } else err.push('opsi "' + k + '" tidak dikenal (boleh: id, slide, dokumen, tautan-otomatis)');
    });
    return out;
  }
  function ringkas(b) {
    var s = b.teks || b.judul || (b.items && b.items[0]) || b.latex || b.youtubeId || b.alt || (b.kolom && b.kolom.join(' | ')) || b.url || '';
    s = String(s);
    return s.length > 60 ? s.slice(0, 60) + '…' : s;
  }

  U.buildModel = function (arr, o) {
    var idMateri = (o && o.idMateri) || 'materi';
    var model = { schemaVersion: '1.0', idMateri: idMateri, blok: [], slide: [], toc: [], peringatan: [] };
    var errors = [];
    function done() { return { model: model, errors: errors, valid: errors.length === 0 }; }
    if (!Array.isArray(arr)) { errors.push({ i: 0, jenis: null, pesan: 'Isi dokumen harus berupa array blok' }); return done(); }
    var src = JSON.parse(JSON.stringify(arr)); // salinan; sumber tidak disentuh

    var sec = 'P', secLabel = 'Pembuka', n = 0, cSub = { n: 0 }, idPos = {};
    src.forEach(function (b, idx) {
      var i = idx + 1, err = [], jenis = null, data = {}, op = {}, kode = null, lbl = null, def = null;
      if (!Array.isArray(b) || b.length < 1 || b.length > 3 || typeof b[0] !== 'string') {
        err.push('harus berbentuk [jenis, isi] atau [jenis, isi, opsi]');
      } else {
        jenis = b[0]; def = U.getBlock(jenis);
        if (!def) err.push('jenis blok tidak dikenal. Jenis yang boleh: ' + U.listBlocks().join(', '));
        else {
          var rawOp = b[2], ctx = {};
          // gambar bentuk ringkas: alt ditulis di opsi, dipindah ke data (bukan bagian opsi model)
          if (jenis === 'gambar' && H.isObj(rawOp) && 'alt' in rawOp) { ctx.alt = rawOp.alt; rawOp = Object.assign({}, rawOp); delete rawOp.alt; }
          data = def.normalize(b[1], err, ctx) || {};
          op = opsiNorm(rawOp, err);
          if (jenis === 'subjudul') { sec = subKode(cSub); secLabel = 'Subjudul ' + sec; n = 0; kode = sec; lbl = kode + ' : ' + secLabel; }
          else if (def.konten) { n++; kode = sec + n; lbl = kode + ' : ' + secLabel + ', Isi ' + n; }
        }
      }
      var blk = { i: i, jenis: jenis, kode: kode, label: lbl };
      Object.keys(data).forEach(function (k) { blk[k] = data[k]; });
      blk.opsi = op;
      if (err.length) { blk.galat = err; err.forEach(function (m) { errors.push({ i: i, jenis: jenis, pesan: 'Blok ' + i + (jenis ? ' (' + jenis + ')' : '') + ': ' + m }); }); }
      if (op.id) {
        if (idPos[op.id]) { var m2 = 'id "' + op.id + '" sudah dipakai blok ' + idPos[op.id]; (blk.galat = blk.galat || []).push(m2); errors.push({ i: i, jenis: jenis, pesan: 'Blok ' + i + ' (' + jenis + '): ' + m2 }); }
        else idPos[op.id] = i;
      }
      model.blok.push(blk);
    });

    // kelompok slide: penanda slide-baru eksplisit; blok slide:false dan blok galat tidak masuk kartu
    var cur = { judul: 'Pembuka', blok: [] }, pembuka = true;
    function flush() { if (!pembuka || cur.blok.length) model.slide.push(cur); }
    model.blok.forEach(function (b) {
      if (b.jenis === 'slide-baru') { flush(); pembuka = false; cur = { judul: b.judul || '(tanpa judul)', blok: [] }; }
      else if (b.opsi.slide !== false && !b.galat) cur.blok.push(b.i);
    });
    flush();

    // data Daftar Isi (struktur data saja)
    var kodeSeen = {};
    model.blok.forEach(function (b) {
      var idb = b.opsi.id || null;
      model.toc.push({ i: b.i, kode: b.kode, label: b.label, idMateri: idMateri, idBlok: idb, jenis: b.jenis, ringkasan: ringkas(b),
        alamat: idb ? idMateri + '#' + idb : (b.kode ? idMateri + '#' + b.kode : null) });
      if (b.kode) { if (kodeSeen[b.kode]) model.peringatan.push('Kode ' + b.kode + ' dipakai blok ' + kodeSeen[b.kode] + ' dan blok ' + b.i + ''); else kodeSeen[b.kode] = b.i; }
    });
    return done();
  };
})(typeof window !== 'undefined' ? window : globalThis);
