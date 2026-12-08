/* UADE validator.js - alamat, parse JSON, manifest, istilah.json */
(function (g) {
  var U = g.UADE = g.UADE || {};
  var ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  U.ID_RE = ID;
  U.KODE_RE = /^[A-Z]+[0-9]*$/;

  // "id-materi#kode" atau "id-materi#id" -> {materi, tujuan, jenis} atau null
  U.parseAlamat = function (s) {
    var m = typeof s === 'string' && s.match(/^([a-z0-9]+(?:-[a-z0-9]+)*)#([A-Za-z0-9-]+)$/);
    if (!m) return null;
    if (U.KODE_RE.test(m[2])) return { materi: m[1], tujuan: m[2], jenis: 'kode' };
    if (ID.test(m[2])) return { materi: m[1], tujuan: m[2], jenis: 'id' };
    return null;
  };

  U.parseJson = function (txt) {
    try { return { ok: true, value: JSON.parse(txt) }; }
    catch (e) {
      var hint = /\\[^"\\\/bfnrtu]/.test(txt) ? ' Petunjuk: ada garis miring terbalik tunggal (mis. \\alpha). Di JSON gandakan: \\\\alpha.' : '';
      return { ok: false, error: 'JSON tidak dapat dibaca: ' + e.message + '.' + hint };
    }
  };

  U.normIstilah = function (s) { return String(s).trim().toLowerCase().replace(/\s+/g, ' '); };

  U.validateIstilah = function (rows) {
    var errors = [], normalized = [];
    function E(b, m) { errors.push({ baris: b, pesan: 'Baris ' + b + ': ' + m }); }
    if (!Array.isArray(rows)) { errors.push({ baris: 0, pesan: 'istilah.json harus berupa array baris [istilah, alamat, opsi]' }); return { errors: errors, normalized: normalized }; }
    var utama = {}, alias = {};
    rows.forEach(function (r, k) {
      var b = k + 1, item = { baris: b, istilah: null, alias: [], alamat: null };
      if (!Array.isArray(r) || r.length < 2 || r.length > 3) { E(b, 'harus berbentuk [istilah, alamat] atau [istilah, alamat, opsi]'); return; }
      if (typeof r[0] !== 'string') E(b, 'istilah harus teks');
      else {
        var n = U.normIstilah(r[0]);
        if (n.length < 3) E(b, 'istilah "' + r[0] + '" kurang dari 3 karakter');
        else if (utama[n]) E(b, 'istilah "' + r[0] + '" ganda (sudah ada di baris ' + utama[n] + ')');
        else { utama[n] = b; item.istilah = n; }
      }
      var a = U.parseAlamat(r[1]);
      if (!a) E(b, 'alamat "' + r[1] + '" salah bentuk (harus id-materi#kode atau id-materi#id)'); else item.alamat = a;
      if (r.length === 3) {
        var o = r[2];
        if (!U.H.isObj(o)) E(b, 'opsi harus objek');
        else Object.keys(o).forEach(function (key) {
          if (key !== 'alias') E(b, 'opsi "' + key + '" tidak dikenal (boleh: alias)');
          else if (!Array.isArray(o.alias)) E(b, '"alias" harus array teks');
          else o.alias.forEach(function (al) {
            if (typeof al !== 'string') { E(b, 'alias harus teks'); return; }
            var na = U.normIstilah(al);
            if (na.length < 3) E(b, 'alias "' + al + '" kurang dari 3 karakter');
            else item.alias.push({ asli: al, n: na });
          });
        });
      }
      normalized.push(item);
    });
    // benturan alias: dengan istilah utama (termasuk baris sendiri) dan antar alias
    normalized.forEach(function (it) {
      var ok = [];
      it.alias.forEach(function (al) {
        if (utama[al.n]) E(it.baris, 'alias "' + al.asli + '" sama dengan istilah utama di baris ' + utama[al.n]);
        else if (alias[al.n]) E(it.baris, 'alias "' + al.asli + '" ganda (sudah dipakai di baris ' + alias[al.n] + ')');
        else { alias[al.n] = it.baris; ok.push(al.n); }
      });
      it.alias = ok;
    });
    errors.sort(function (x, y) { return x.baris - y.baris; });
    return { errors: errors, normalized: normalized.filter(function (i) { return i.istilah; }) };
  };

  U.validateManifest = function (m) {
    var errors = [];
    function E(s) { errors.push(s); }
    function file(f, w) { if (typeof f !== 'string' || !f || /^\//.test(f) || /^[a-z]+:/i.test(f)) E(w + ': "file" harus jalur relatif (tanpa "/" di awal)'); }
    if (!U.H.isObj(m)) return ['manifest harus berupa objek'];
    if (typeof m.schemaVersion !== 'string') E('"schemaVersion" wajib berupa teks');
    if (!Array.isArray(m.dokumen)) { E('"dokumen" harus array'); return errors; }
    var ids = {};
    m.dokumen.forEach(function (d, k) {
      var w = 'dokumen ' + (k + 1);
      if (!U.H.isObj(d)) { E(w + ': harus objek'); return; }
      ['id', 'judul', 'kategori', 'file', 'versiSkema'].forEach(function (f) { if (typeof d[f] !== 'string' || !d[f]) E(w + ': "' + f + '" wajib berupa teks'); });
      if (d.rev === undefined || (typeof d.rev !== 'number' && typeof d.rev !== 'string')) E(w + ': "rev" wajib (angka atau tanggal)');
      if (typeof d.id === 'string') { if (!ID.test(d.id)) E(w + ': id "' + d.id + '" tidak valid (huruf kecil, angka, strip)'); else if (d.id === 'istilah') E(w + ': id "istilah" dipakai untuk alamat #/istilah; pilih id lain'); else if (ids[d.id]) E(w + ': id "' + d.id + '" ganda'); else ids[d.id] = 1; }
      if (d.tag !== undefined && !Array.isArray(d.tag)) E(w + ': "tag" harus array');
      file(d.file, w);
    });
    if (m.istilah !== undefined) {
      if (!U.H.isObj(m.istilah)) E('"istilah" harus objek {file, versiSkema, rev}');
      else { file(m.istilah.file, 'istilah'); if (typeof m.istilah.versiSkema !== 'string') E('istilah: "versiSkema" wajib'); if (m.istilah.rev === undefined) E('istilah: "rev" wajib'); }
    }
    return errors;
  };
})(typeof window !== 'undefined' ? window : globalThis);
