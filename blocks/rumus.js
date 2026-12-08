UADE.registerBlock({ jenis: 'rumus', konten: true,
  normalize: function (isi, err) {
    var H = UADE.H;
    if (typeof isi !== 'string' && !H.isObj(isi)) { err.push('isi harus berupa teks LaTeX atau objek {latex, keterangan}'); return {}; }
    var o = typeof isi === 'string' ? { latex: isi } : H.pick(isi, ['latex', 'keterangan'], ['latex'], err);
    var out = { latex: H.text(o.latex, 'latex', err, { latex: true }) };
    if ('keterangan' in o) out.keterangan = H.text(o.keterangan, 'keterangan', err);
    return out;
  } });

/* Dokumen: KaTeX mode blok; LaTeX mentah dapat disalin (Lampiran B-C, D.1) */
UADE.getBlock('rumus').dokumen = function (b, c) {
  var el = UADE.el, d = el('div', 'rumus-blok'), alat = el('div', 'rumus-alat'), btn = el('button', 'salin-latex', 'Salin LaTeX'), st = el('span', 'status');
  d.appendChild(UADE.Rumus.node(b.latex, true));
  btn.type = 'button'; st.setAttribute('role', 'status');
  btn.onclick = async function () { st.textContent = (await UADE.salinTeks(b.latex)) ? 'LaTeX disalin.' : 'Gagal menyalin; izinkan akses papan klip.'; };
  alat.appendChild(btn); alat.appendChild(st); d.appendChild(alat);
  if (b.keterangan) { var k = el('p', 'keterangan'); k.appendChild(UADE.Inline.render(b.keterangan, Object.assign({}, c, { flow: false }))); d.appendChild(k); }
  return d;
};
/* LaTeX mentah */
UADE.getBlock('rumus').salin = function (b) { var p = UADE.Salin.el('pre', b.latex); return { text: b.latex, html: p.outerHTML }; };
