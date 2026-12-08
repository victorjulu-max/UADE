/* reader.js - memuat manifest (?t=), dokumen dan istilah (?v=rev) lewat BASE_URL; menyimpan cache model; resolver alamat */
(function (g) { var U = g.UADE = g.UADE || {};
  var S = { manifest: null, istilah: null, cache: {}, refs: null }, R = U.Reader = { state: S };
  R.url = function (path, params) {
    var u = new URL(path, U.config.BASE_URL);
    Object.keys(params || {}).forEach(function (k) { u.searchParams.set(k, params[k]); });
    return u.href;
  };
  R.json = async function (path, params) {
    var r = await fetch(R.url(path, params), { cache: 'no-cache' });
    if (!r.ok) throw new Error('Gagal memuat ' + path + ' (HTTP ' + r.status + ')');
    var p = U.parseJson(await r.text());
    if (!p.ok) throw new Error(path + ': ' + p.error);
    return p.value;
  };
  R.reset = function () { S.manifest = null; S.istilah = null; S.cache = {}; S.refs = null; };
  R.init = async function () {
    if (S.manifest) return;
    var m = await R.json('data/manifest.json', { t: Date.now() }); // manifest selalu terbaru
    var e = U.validateManifest(m);
    if (e.length) throw new Error('manifest.json tidak valid: ' + e.join('; '));
    var ist = { raw: [], errors: [], normalized: [], al: U.Autolink.build([]), gagal: null };
    if (m.istilah) {
      try {
        var raw = await R.json(m.istilah.file, { v: m.istilah.rev });
        var v = U.validateIstilah(raw);
        ist.raw = Array.isArray(raw) ? raw : []; ist.errors = v.errors; ist.normalized = v.normalized; ist.al = U.Autolink.build(v.normalized);
      } catch (x) { ist.gagal = x.message; }
    }
    S.manifest = m; S.istilah = ist;
  };
  R.entry = function (id) { return S.manifest ? (S.manifest.dokumen.filter(function (d) { return d.id === id; })[0] || null) : null; };
  R.model = async function (id) {
    if (S.cache[id]) return S.cache[id];
    var e = R.entry(id); if (!e) return null;
    try {
      var arr = await R.json(e.file, { v: e.rev }); // alamat berubah saat rev dinaikkan
      var r = U.buildModel(arr, { idMateri: id });
      S.cache[id] = { entry: e, model: r.model, errors: r.errors, raw: arr };
    } catch (x) { S.cache[id] = { entry: e, gagal: x.message }; }
    return S.cache[id];
  };
  R.all = async function () { await Promise.all(S.manifest.dokumen.map(function (d) { return R.model(d.id); })); };
  // muat materi yang dirujuk oleh Tabel Istilah dan tautan uade: pada materi ini, agar tujuan dapat diperiksa
  R.preload = async function (rec) {
    var ids = {}, m, re = /uade:([a-z0-9]+(?:-[a-z0-9]+)*)#/g, js = JSON.stringify(rec.raw || []);
    S.istilah.normalized.forEach(function (r) { if (r.alamat) ids[r.alamat.materi] = 1; });
    while ((m = re.exec(js))) ids[m[1]] = 1;
    await Promise.all(Object.keys(ids).filter(function (i) { return R.entry(i); }).map(R.model));
  };
  R.resolve = function (a) {
    if (typeof a === 'string') a = U.parseAlamat(a);
    if (!a) return { ok: false, alasan: 'alamat salah bentuk' };
    var e = R.entry(a.materi); if (!e) return { ok: false, alasan: 'materi "' + a.materi + '" tidak ada di manifest' };
    var rec = S.cache[a.materi];
    if (!rec) return { ok: false, alasan: 'materi belum dimuat' };
    if (!rec.model) return { ok: false, alasan: 'materi gagal dimuat' };
    var b = rec.model.blok.filter(function (x) { return a.jenis === 'id' ? x.opsi.id === a.tujuan : x.kode === a.tujuan; })[0];
    if (!b) return { ok: false, alasan: 'blok tidak ditemukan' };
    var hidden = b.opsi.dokumen === false;
    return { ok: !hidden, alasan: hidden ? 'blok disembunyikan dari Dokumen' : undefined, materi: a.materi, i: b.i, kode: b.kode, id: b.opsi.id || null, label: b.label, judulMateri: e.judul };
  };
  R.refs = async function () {
    if (S.refs) return S.refs;
    await R.all();
    S.refs = U.Refs.compute(S.cache, S.istilah.al, R.resolve, U.config.BATAS_TAUTAN);
    return S.refs;
  };
})(typeof window !== 'undefined' ? window : globalThis);
