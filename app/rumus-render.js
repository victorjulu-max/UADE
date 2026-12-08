/* rumus-render.js - satu-satunya pemanggil KaTeX (lokal di vendor/katex, Bab 6.6).
   Sumber LaTeX tidak diubah; bila gagal, LaTeX mentah tetap tampil dan pesannya disusun per blok. */
(function (g) { var U = g.UADE = g.UADE || {};
  function opsi(blok) { return { displayMode: blok, throwOnError: true, trust: false, strict: 'ignore', maxSize: 50, macros: {} }; } // macros baru: \gdef tidak bocor antar rumus
  function detail(e) { return String(e && e.message || e).replace(/^KaTeX parse error:\s*/, '').replace(/\u0332/g, ''); }
  var R = U.Rumus = {
    // null bila dapat diproses, selain itu teks galat
    cek: function (latex, blok) {
      if (!g.katex) return 'KaTeX tidak termuat (periksa folder vendor/katex)';
      try { g.katex.renderToString(latex, opsi(!!blok)); return null; } catch (e) { return detail(e); }
    },
    // elemen berisi hasil KaTeX, atau LaTeX mentah bertanda .math-gagal
    node: function (latex, blok, mentah) {
      var el = document.createElement(blok ? 'div' : 'span'), galat = null;
      el.className = blok ? 'math-blok' : 'math-inline';
      if (!g.katex) galat = R.cek(latex, blok);
      else try { g.katex.render(latex, el, opsi(!!blok)); } catch (e) { galat = detail(e); }
      if (galat !== null) {
        el = document.createElement(blok ? 'pre' : 'span'); el.className = 'math-raw math-gagal';
        el.textContent = mentah === undefined ? latex : mentah; el.setAttribute('data-galat', galat); el.title = galat;
      }
      return el;
    },
    pesan: function (b, galat, inline) {
      return 'Blok ' + b.i + ' (' + b.jenis + '): ' + (inline ? 'rumus inline' : 'LaTeX') + ' tidak dapat diproses; periksa tanda garis miring terbalik. Rincian: ' + galat;
    },
    // menempelkan pesan bernomor blok di bawah isi blok yang memuat rumus gagal
    laporkan: function (wadah, b) {
      Array.prototype.forEach.call(wadah.querySelectorAll('.math-gagal'), function (n) {
        var p = document.createElement('p'); p.className = 'galat galat-rumus';
        p.textContent = R.pesan(b, n.getAttribute('data-galat'), n.tagName === 'SPAN'); wadah.appendChild(p);
      });
    },
    // pemeriksaan "rumus dapat diproses" (Bab 10) untuk Pratinjau; tidak mengubah Document Model
    cekModel: function (model) {
      var out = [];
      model.blok.forEach(function (b) {
        if (b.galat) return;
        function add(latex, inline) { var e = R.cek(latex, !inline); if (e !== null) out.push({ i: b.i, jenis: b.jenis, pesan: R.pesan(b, e, inline) }); }
        function teks(s) { (function walk(tk) { tk.forEach(function (x) { if (x.t === 'math') add(x.v.slice(1, -1), true); else if (x.c) walk(x.c); }); })(U.Inline.tokens(String(s))); }
        if (b.jenis === 'rumus') { add(b.latex, false); if (b.keterangan) teks(b.keterangan); }
        else if (b.jenis === 'tabel') { if (b.keterangan) teks(b.keterangan); b.baris.forEach(function (r) { r.forEach(teks); }); }
        else if (b.jenis === 'gambar') { if (b.caption) teks(b.caption); }
        else if (U.flowTexts) U.flowTexts(b).forEach(teks);
      });
      return out;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
