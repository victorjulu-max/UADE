/* isi-slide-view.js - satu kartu per slide berdasarkan penanda slide-baru (Bab 6.7). Tidak membuat slide. */
(function (g) { var U = g.UADE = g.UADE || {}, el = U.el; U.Views = U.Views || {};
  var LOKAL = /^(file:|https?:\/\/(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\]))/i;
  function tombol(label, ambil) {
    var w = el('span', 'salin-wadah'), btn = el('button', 'salin', label), st = el('span', 'status');
    btn.type = 'button'; st.setAttribute('role', 'status');
    btn.onclick = async function () {
      var h = await U.salinKaya(ambil());
      st.textContent = h === 'lengkap' ? 'Disalin.' : h === 'teks' ? 'Disalin sebagai teks saja.' : 'Gagal menyalin; izinkan akses papan klip.';
    };
    w.appendChild(btn); w.appendChild(st); return w;
  }
  U.Views.isiSlide = function (rec) {
    var m = rec.model, R = U.Reader, box = el('section', 'isi-slide');
    box.appendChild(el('h1', null, rec.entry.judul));
    box.appendChild(el('p', 'redup', m.slide.length + ' kartu. Salin isinya, lalu tempel ke Google Slides. Rumus disalin sebagai LaTeX mentah.'));
    if (!m.slide.length) { box.appendChild(el('p', null, 'Tidak ada isi untuk disalin.')); return box; }
    box.appendChild(tombol('Salin semua', function () { return U.Salin.semua(m); }));
    if (rec.errors.length) box.appendChild(el('p', 'galat', rec.errors.length + ' galat pada materi ini; blok bermasalah tidak masuk kartu (lihat tampilan Dokumen).'));
    var base = { materi: m.idMateri, al: null, resolve: R.resolve, state: {}, batas: U.config.BATAS_TAUTAN, flow: false };
    m.slide.forEach(function (s, k) {
      var card = el('article', 'kartu'), head = el('header', 'kartu-kepala'), isi = el('div', 'dokumen kartu-isi');
      card.setAttribute('data-slide', k + 1);
      head.appendChild(el('span', 'kartu-nomor', 'Slide ' + (k + 1))); head.appendChild(el('h2', 'kartu-judul', s.judul));
      head.appendChild(tombol('Salin', function () { return U.Salin.kartu(m, k); })); card.appendChild(head);
      s.blok.forEach(function (i) {
        var b = m.blok[i - 1], def = U.getBlock(b.jenis), node = def.dokumen(b, Object.assign({}, base, { blk: b, sectionKey: 'slide' }));
        if (!node) return;
        var w = el('div', 'blok blok-' + b.jenis); w.setAttribute('data-i', b.i); w.appendChild(node); U.Rumus.laporkan(w, b);
        if (b.jenis === 'gambar') {
          var url = def.salin(b).text; w.appendChild(el('p', 'url-salin', url));
          if (/\.(webp|avif|svg)(\?|#|$)/i.test(url)) w.appendChild(el('p', 'peringatan', 'Google Slides menolak format gambar ini; pakai .png atau .jpg.'));
          if (LOKAL.test(url)) w.appendChild(el('p', 'peringatan', 'URL gambar ini hanya terbuka di komputer/jaringan ini; Google Slides tidak dapat mengambilnya. Terbitkan di GitHub Pages.'));
        }
        isi.appendChild(w);
      });
      if (!s.blok.length) isi.appendChild(el('p', 'redup', '(hanya judul)'));
      card.appendChild(isi); box.appendChild(card);
    });
    return box;
  };
})(typeof window !== 'undefined' ? window : globalThis);
