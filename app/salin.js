/* salin.js - menyusun isi papan klip untuk Isi Slide (Bab 6.7). Aturan per jenis blok ada di blocks/*.js (fungsi "salin").
   Disusun dari Document Model, bukan dari tampilan, sehingga tautan otomatis menjadi teks biasa (Lampiran D.3 butir 5).
   HTML dibuat lewat createElement/textContent lalu diserialkan; teks dari JSON tidak pernah menjadi markup. */
(function (g) { var U = g.UADE = g.UADE || {};
  function e(tag, teks) { var n = document.createElement(tag); if (teks !== undefined) n.textContent = teks; return n; }
  var S = U.Salin = {
    el: e,
    // Markdown inline -> teks polos; $rumus$ menjadi LaTeX mentah tanpa tanda $ (sama seperti rumus blok)
    polos: function (s) {
      return (function walk(tk) { return tk.map(function (x) { return x.t === 'math' ? x.v.slice(1, -1) : x.c ? walk(x.c) : x.v; }).join(''); })(U.Inline.tokens(String(s)));
    },
    // satu <p> per baris teks
    baris: function (lines) { return { text: lines.join('\n'), html: lines.map(function (l) { return e('p', l).outerHTML; }).join('') }; },
    blok: function (b) { var d = U.getBlock(b.jenis); return d && d.salin && !b.galat ? d.salin(b) : null; },
    gabung: function (parts, pemisah) {
      parts = parts.filter(Boolean);
      return { text: parts.map(function (p) { return p.text; }).join(pemisah || '\n'), html: parts.map(function (p) { return p.html; }).join(pemisah ? '<br>' : '') };
    },
    // kartu ke-k (mulai 0): judul slide (kecuali kartu pembuka tanpa penanda) lalu blok isinya
    kartu: function (model, k) {
      var s = model.slide[k], judul = S.punyaPenanda(model, k) ? S.baris([s.judul]) : null;
      return S.gabung([judul].concat(s.blok.map(function (i) { return S.blok(model.blok[i - 1]); })));
    },
    punyaPenanda: function (model, k) {
      var penanda = model.blok.filter(function (b) { return b.jenis === 'slide-baru'; }).length;
      return k >= model.slide.length - penanda;
    },
    semua: function (model) { return S.gabung(model.slide.map(function (x, k) { return S.kartu(model, k); }), '\n\n'); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
