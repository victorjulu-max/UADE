/* router.js - hash: #/ (perpustakaan), #/istilah, #/id-materi/tampilan/blok */
(function (g) { var U = g.UADE = g.UADE || {};
  U.hashDok = function (materi, tujuan) { return '#/' + encodeURIComponent(materi) + '/dokumen' + (tujuan ? '/' + encodeURIComponent(tujuan) : ''); };
  U.Router = {
    parse: function (hash) {
      var p = String(hash || '').replace(/^#/, '').replace(/^\/+/, '');
      var segs = p === '' ? [] : p.split('/');
      try { segs = segs.map(decodeURIComponent); } catch (e) { return { name: 'tidak-ada' }; }
      if (!segs.length || (segs.length === 1 && segs[0] === '')) return { name: 'perpustakaan' };
      if (segs[0] === 'istilah' && segs.length === 1) return { name: 'istilah' };
      if (!U.ID_RE.test(segs[0]) || segs.length > 3) return { name: 'tidak-ada' };
      return { name: 'materi', id: segs[0], tampilan: segs[1] || 'dokumen', blok: segs[2] || null };
    },
    start: function (handler) {
      function go() { handler(U.Router.parse(location.hash)); }
      window.addEventListener('hashchange', go); go();
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
