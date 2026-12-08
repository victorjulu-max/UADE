/* UADE registry.js - registry blok + pembantu validasi (Tahap 1: validasi dan normalisasi saja).
   Memakai skrip klasik (bukan ES module) agar Pratinjau dan tes tetap jalan bila dibuka langsung dari file. */
(function (g) {
  var U = g.UADE = g.UADE || {};
  var blocks = {};
  var CTL = /[\x08\x0b\x0c\r\t]/;
  var LINK = /\[[^\]]*\]\(([^)\s]*)\)/g;
  var H = U.H = {
    isObj: function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); },
    // teks wajib tidak kosong; cek karakter kontrol (tanda LaTeX tidak digandakan) dan skema tautan
    text: function (v, nama, err, opt) {
      opt = opt || {};
      if (typeof v !== 'string' || v.trim() === '') { err.push('"' + nama + '" wajib berupa teks tidak kosong'); return null; }
      if (CTL.test(v) || (opt.latex && /\n/.test(v)) || /\$[^$]*\n[^$]*\$/.test(v)) {
        err.push('Karakter kontrol pada "' + nama + '": garis miring terbalik LaTeX kemungkinan tidak digandakan. Di JSON tulis \\\\frac, bukan \\frac.');
      }
      if (!opt.latex) {
        var m; LINK.lastIndex = 0;
        while ((m = LINK.exec(v))) {
          var ok = /^https?:\/\/\S+$/i.test(m[1]) || (/^uade:/.test(m[1]) && U.parseAlamat && U.parseAlamat(m[1].slice(5)));
          if (!ok) err.push('Tautan "' + m[1] + '" pada "' + nama + '" tidak diizinkan (hanya http, https, atau uade:id-materi#kode)');
        }
      }
      return v;
    },
    pick: function (isi, boleh, wajib, err) {
      var out = {};
      if (!H.isObj(isi)) { err.push('isi harus berupa objek'); return out; }
      Object.keys(isi).forEach(function (k) {
        if (boleh.indexOf(k) < 0) err.push('properti "' + k + '" tidak dikenal (boleh: ' + boleh.join(', ') + ')' + (k === 'id' ? '; id ditulis di elemen ketiga blok (opsi)' : ''));
        else out[k] = isi[k];
      });
      wajib.forEach(function (k) { if (!(k in out)) err.push('properti "' + k + '" wajib'); });
      return out;
    },
    url: function (v, nama, err) {
      if (typeof v !== 'string' || !/^https?:\/\/\S+$/i.test(v)) { err.push('"' + nama + '" harus URL http atau https'); return null; }
      return v;
    },
    // blok bertipe teks: string atau {teks, ...tambahan}
    teksBlok: function (isi, err, tambahan) {
      tambahan = tambahan || {};
      if (typeof isi !== 'string' && !H.isObj(isi)) { err.push('isi harus berupa teks atau objek'); return {}; }
      var o = typeof isi === 'string' ? { teks: isi } : H.pick(isi, ['teks'].concat(Object.keys(tambahan)), ['teks'], err);
      var out = { teks: H.text(o.teks, 'teks', err) };
      Object.keys(tambahan).forEach(function (k) {
        if (k in o) { var m = tambahan[k](o[k]); if (m) err.push('"' + k + '" ' + m); else out[k] = o[k]; }
      });
      return out;
    }
  };
  U.registerBlock = function (def) { blocks[def.jenis] = def; };
  U.getBlock = function (j) { return Object.prototype.hasOwnProperty.call(blocks, j) ? blocks[j] : null; };
  U.listBlocks = function () { return Object.keys(blocks); };
})(typeof window !== 'undefined' ? window : globalThis);
