/* huruf.js - pengaturan ukuran huruf (Bab 8.2). Hanya memengaruhi tampilan layar: aturan CSS-nya berada di
   @media screen (main.css), sehingga cetak/PDF tetap memakai print.css (11pt). Pilihan disimpan di localStorage
   bila tersedia; bila tidak, pengaturan berlaku sampai halaman ditutup. */
(function (g) {
  var U = g.UADE = g.UADE || {}, KUNCI = 'uade.huruf', TINGKAT = [85, 100, 115, 130, 150], NORMAL = 100, sekarang = NORMAL;
  function baca() { try { var v = parseInt(g.localStorage.getItem(KUNCI), 10); return TINGKAT.indexOf(v) >= 0 ? v : NORMAL; } catch (e) { return NORMAL; } }
  function simpan(v) { try { g.localStorage.setItem(KUNCI, String(v)); } catch (e) { /* tanpa penyimpanan: berlaku sementara */ } }
  function terapkan() { if (g.document && g.document.documentElement) g.document.documentElement.setAttribute('data-huruf', String(sekarang)); }
  var H = U.Huruf = {
    TINGKAT: TINGKAT,
    get: function () { return sekarang; },
    set: function (v) { if (TINGKAT.indexOf(v) < 0) return sekarang; sekarang = v; simpan(v); terapkan(); H.segarkan(); return sekarang; },
    ubah: function (arah) { var i = TINGKAT.indexOf(sekarang) + arah; return H.set(TINGKAT[Math.max(0, Math.min(TINGKAT.length - 1, i))]); },
    mulai: function () { sekarang = baca(); terapkan(); },
    segarkan: function () {
      var w = g.document.querySelectorAll('.huruf'), i = TINGKAT.indexOf(sekarang);
      Array.prototype.forEach.call(w, function (x) {
        x.querySelector('.huruf-nilai').textContent = sekarang + '%';
        x.querySelector('.huruf-kecil').disabled = i === 0; x.querySelector('.huruf-besar').disabled = i === TINGKAT.length - 1;
      });
    },
    widget: function () {
      var el = U.el, w = el('div', 'huruf'), k = el('button', 'huruf-kecil', 'A−'), n = el('button', 'huruf-normal', 'A'), b = el('button', 'huruf-besar', 'A+');
      w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Ukuran huruf');
      [[k, 'Perkecil huruf'], [n, 'Ukuran huruf normal'], [b, 'Perbesar huruf']].forEach(function (x) { x[0].type = 'button'; x[0].setAttribute('aria-label', x[1]); x[0].title = x[1]; });
      k.onclick = function () { H.ubah(-1); }; b.onclick = function () { H.ubah(1); }; n.onclick = function () { H.set(NORMAL); };
      w.appendChild(k); w.appendChild(n); w.appendChild(b); w.appendChild(el('span', 'huruf-nilai redup'));
      g.setTimeout(H.segarkan, 0); return w;
    }
  };
  if (g.document) H.mulai();
})(typeof window !== 'undefined' ? window : globalThis);
