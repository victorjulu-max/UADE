/* main.js - cangkang aplikasi, router, sorotan blok tujuan */
(function (g) { var U = g.UADE = g.UADE || {}, el = U.el, R = U.Reader, root, token = 0, cur = null;
  function shell() {
    var h = el('header', 'atas'), n = el('nav');
    [['Perpustakaan', '#/'], ['Daftar Istilah', '#/istilah']].forEach(function (x) { var a = el('a', null, x[0]); a.href = x[1]; n.appendChild(a); });
    var b = el('button', 'muat', 'Muat ulang data'); b.onclick = function () { R.reset(); cur = null; route(U.Router.parse(location.hash)); };
    h.appendChild(el('strong', 'nama', 'UADE')); h.appendChild(n); h.appendChild(b);
    root = el('main'); root.id = 'app'; document.body.appendChild(h); document.body.appendChild(root);
  }
  function tampil(node) { root.textContent = ''; root.appendChild(node); }
  function kesalahan(e) {
    var d = el('div', 'galat'); d.appendChild(el('p', null, 'Terjadi masalah: ' + e.message));
    if (e instanceof TypeError || /fetch/i.test(e.message)) d.appendChild(el('p', null, 'Data tidak dapat dimuat. Bila halaman dibuka dari file lokal (file://), browser memblokir fetch; buka lewat GitHub Pages atau server statis lokal.'));
    tampil(d);
  }
  function notice(txt) { var o = root.querySelector('.pemberitahuan'); if (o) o.remove(); var n = el('p', 'pemberitahuan', txt); root.insertBefore(n, root.firstChild); setTimeout(function () { n.remove(); }, 5000); }
  function sorot(id, blok) {
    if (!blok) return;
    var a = U.parseAlamat(id + '#' + blok), x = a && R.resolve(a), n = x && x.ok ? root.querySelector('[data-i="' + x.i + '"]') : null;
    if (!n) { notice('Tujuan "' + blok + '" tidak ditemukan di materi ini.'); return; }
    n.scrollIntoView({ block: 'center', behavior: 'smooth' }); n.classList.add('sorot');
    setTimeout(function () { n.classList.remove('sorot'); }, U.config.SOROTAN_MS);
  }
  function kepala(rec, aktif) {
    var d = el('div', 'kepala-materi'), t = el('nav', 'tab');
    [['dokumen', 'Dokumen'], ['isi-slide', 'Isi Slide'], ['daftar-isi', 'Daftar Isi']].forEach(function (x) { var a = el('a', x[0] === aktif ? 'aktif' : null, x[1]); a.href = '#/' + rec.entry.id + '/' + x[0]; t.appendChild(a); });
    d.appendChild(el('span', 'redup', rec.entry.kategori)); d.appendChild(t); d.appendChild(U.Huruf.widget()); return d;
  }
  async function route(r) {
    var my = ++token;
    try {
      if (r.name === 'materi' && cur && cur.name === 'materi' && cur.id === r.id && cur.tampilan === r.tampilan && r.tampilan === 'dokumen' && root.querySelector('.dokumen')) { cur = r; sorot(r.id, r.blok); return; }
      cur = r; root.textContent = 'Memuat…'; await R.init(); if (my !== token) return;
      if (r.name === 'perpustakaan') { document.title = 'UADE'; tampil(U.Views.perpustakaan(R.state.manifest)); return; }
      if (r.name === 'istilah') { document.title = 'Daftar Istilah - UADE'; await R.all(); var refs = await R.refs(); if (my !== token) return; tampil(U.Views.istilah(refs)); return; }
      if (r.name !== 'materi') { tampil(el('p', 'galat', 'Alamat tidak dikenal.')); return; }
      var rec = await R.model(r.id);
      if (!rec) { tampil(el('p', 'galat', 'Materi "' + r.id + '" tidak ada di manifest.')); return; }
      if (rec.gagal) { tampil(el('p', 'galat', 'Materi "' + r.id + '" gagal dimuat: ' + rec.gagal)); return; }
      document.title = rec.entry.judul + ' - UADE';
      var box = el('div');
      if (r.tampilan === 'dokumen') { await R.preload(rec); if (my !== token) return; box.appendChild(kepala(rec, 'dokumen')); box.appendChild(U.Views.dokumen(rec)); tampil(box); window.scrollTo(0, 0); sorot(r.id, r.blok); }
      else if (r.tampilan === 'isi-slide') { await R.preload(rec); if (my !== token) return; box.appendChild(kepala(rec, 'isi-slide')); box.appendChild(U.Views.isiSlide(rec)); tampil(box); window.scrollTo(0, 0); }
      else if (r.tampilan === 'daftar-isi') { var rf = await R.refs(); if (my !== token) return; box.appendChild(kepala(rec, 'daftar-isi')); box.appendChild(U.Views.daftarIsiMateri(rec, rf)); tampil(box); }
      else tampil(el('p', 'galat', 'Tampilan "' + r.tampilan + '" tidak tersedia di tahap ini (yang ada: dokumen, isi-slide, daftar-isi).'));
    } catch (e) { if (my === token) kesalahan(e); }
  }
  document.addEventListener('DOMContentLoaded', function () { shell(); U.Router.start(route); });
})(typeof window !== 'undefined' ? window : globalThis);
