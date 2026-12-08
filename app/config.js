/* UADE config.js - satu-satunya tempat BASE_URL (Lampiran B-A). Dihitung dari alamat halaman, sehingga benar
   untuk project site (nama.github.io/repo/), situs akar, maupun server lokal. Boleh diganti manual. */
(function (g) {
  var U = g.UADE = g.UADE || {};
  U.config = {
    BASE_URL: typeof document !== 'undefined' ? new URL('.', document.baseURI).href : 'http://localhost/',
    BATAS_TAUTAN: 'subjudul', // 'blok' | 'subjudul' | 'materi' (Lampiran C.3 butir 4)
    SOROTAN_MS: 2500
  };
})(typeof window !== 'undefined' ? window : globalThis);
