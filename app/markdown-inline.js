/* markdown-inline.js - parser Markdown inline buatan sendiri -> token -> simpul DOM (tanpa innerHTML).
   Didukung: **tebal**, *miring*, [teks](http/https/uade:), $rumus$ (KaTeX, lihat rumus-render.js), \$ untuk tanda dolar biasa. */
(function (g) { var U = g.UADE = g.UADE || {};
  function tokens(s) {
    var out = [], buf = '', i = 0;
    function flush() { if (buf) { out.push({ t: 'text', v: buf }); buf = ''; } }
    while (i < s.length) {
      var c = s[i], rest = s.slice(i), m;
      if (c === '\\' && s[i + 1] === '$') { buf += '$'; i += 2; continue; }
      if (c === '$' && (m = rest.match(/^\$((?:\\[^\n]|[^$\\\n])+)\$/))) { flush(); out.push({ t: 'math', v: m[0] }); i += m[0].length; continue; }
      if (c === '*' && s[i + 1] === '*' && (m = rest.match(/^\*\*(?=\S)([\s\S]+?)\*\*(?!\*)/))) { flush(); out.push({ t: 'strong', c: tokens(m[1]) }); i += m[0].length; continue; }
      if (c === '*' && (m = rest.match(/^\*(?=[^\s*])([^*]+?)\*/))) { flush(); out.push({ t: 'em', c: tokens(m[1]) }); i += m[0].length; continue; }
      if (c === '[' && (m = rest.match(/^\[([^\]]+)\]\(([^)\s]+)\)/))) {
        var u = m[2];
        if (/^https?:\/\/\S+$/i.test(u) || (/^uade:/.test(u) && U.parseAlamat(u.slice(5)))) { flush(); out.push({ t: 'link', href: u, c: tokens(m[1]) }); i += m[0].length; continue; }
      }
      buf += c; i++;
    }
    flush(); return out;
  }
  function put(tk, par, ctx, inL) {
    tk.forEach(function (x) {
      if (x.t === 'text') {
        if (ctx.flow && !inL && ctx.al) U.Autolink.apply(x.v, ctx).forEach(function (n) { par.appendChild(n); });
        else par.appendChild(document.createTextNode(x.v));
      } else if (x.t === 'math') par.appendChild(U.Rumus.node(x.v.slice(1, -1), false, x.v));
      else if (x.t === 'strong' || x.t === 'em') { var e = document.createElement(x.t === 'strong' ? 'strong' : 'em'); put(x.c, e, ctx, inL); par.appendChild(e); }
      else if (x.t === 'link') {
        if (/^uade:/.test(x.href)) {
          var a = U.parseAlamat(x.href.slice(5)), r = ctx.resolve ? ctx.resolve(a) : { ok: true };
          if (r.ok) { var an = U.el('a', 'tautan-uade'); an.href = U.hashDok(a.materi, a.tujuan); put(x.c, an, ctx, true); par.appendChild(an); }
          else { var sp = U.el('span', 'tautan-rusak'); sp.title = 'Tujuan tidak ditemukan: ' + x.href.slice(5) + (r.alasan ? ' (' + r.alasan + ')' : ''); put(x.c, sp, ctx, true); sp.appendChild(document.createTextNode(' ⚠')); par.appendChild(sp); }
        } else { var l = U.el('a', 'tautan-luar'); l.href = x.href; l.target = '_blank'; l.rel = 'noopener noreferrer'; put(x.c, l, ctx, true); par.appendChild(l); }
      }
    });
  }
  U.Inline = { tokens: tokens, render: function (s, ctx) { var f = document.createDocumentFragment(); put(tokens(String(s)), f, ctx || {}, false); return f; } };
})(typeof window !== 'undefined' ? window : globalThis);
