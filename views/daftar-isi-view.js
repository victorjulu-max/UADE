/* daftar-isi-view.js - Daftar Isi perpustakaan (halaman utama) dan Daftar Isi per materi */
(function (g) { var U = g.UADE = g.UADE || {}, el = U.el; U.Views = U.Views || {};
  function link(txt, href, cls) { var a = el('a', cls || null, txt); a.href = href; return a; }

  U.Views.perpustakaan = function (manifest) {
    var R = U.Reader, box = el('section'), secs = [];
    box.appendChild(el('h1', null, 'Perpustakaan'));
    var bar = el('div', 'bar'), q = el('input'), btn = el('button', null, 'Salin peta tautan'), st = el('span', 'status');
    q.type = 'search'; q.placeholder = 'Cari judul, kategori, atau tag'; q.setAttribute('aria-label', 'Cari materi');
    bar.appendChild(q); bar.appendChild(btn); bar.appendChild(st); box.appendChild(bar);
    var groups = {};
    manifest.dokumen.forEach(function (d) { (groups[d.kategori] = groups[d.kategori] || []).push(d); });
    Object.keys(groups).sort().forEach(function (k) {
      var s = el('div', 'kategori'), ul = el('ul', 'daftar-materi'); s.appendChild(el('h2', null, k));
      groups[k].forEach(function (d) {
        var li = el('li'); li.setAttribute('data-cari', (d.judul + ' ' + d.kategori + ' ' + (d.tag || []).join(' ')).toLowerCase());
        li.appendChild(link(d.judul, '#/' + d.id + '/dokumen')); li.appendChild(document.createTextNode(' '));
        li.appendChild(link('Daftar Isi', '#/' + d.id + '/daftar-isi', 'kecil'));
        (d.tag || []).forEach(function (t) { li.appendChild(el('span', 'tag', t)); });
        ul.appendChild(li);
      });
      s.appendChild(ul); box.appendChild(s); secs.push(s);
    });
    q.oninput = function () {
      var v = q.value.trim().toLowerCase();
      secs.forEach(function (s) { var any = false; s.querySelectorAll('li').forEach(function (li) { var h = v && li.getAttribute('data-cari').indexOf(v) < 0; li.hidden = !!h; if (!h) any = true; }); s.hidden = !any; });
    };
    btn.onclick = async function () {
      st.textContent = 'Memuat semua materi…';
      try {
        await R.all(); var lines = [];
        manifest.dokumen.forEach(function (d) { var rec = R.state.cache[d.id]; if (rec && rec.model) rec.model.toc.forEach(function (t) { if (t.alamat) lines.push(t.alamat + ' : ' + (t.ringkasan || t.label)); }); });
        st.textContent = (await U.salinTeks(lines.join('\n'))) ? 'Peta tautan disalin (' + lines.length + ' baris).' : 'Gagal menyalin; izinkan akses papan klip.';
      } catch (e) { st.textContent = 'Gagal: ' + e.message; }
    };
    return box;
  };

  U.Views.daftarIsiMateri = function (rec, refs) {
    var R = U.Reader, m = rec.model, box = el('section'), tbl = el('table', 'tabel-isi'), groups = [], cur = null;
    m.toc.forEach(function (t) {
      if (!t.alamat) return;
      if (t.jenis === 'subjudul') { cur = { head: t, rows: [] }; groups.push(cur); }
      else { if (!cur) { cur = { head: null, rows: [] }; groups.push(cur); } cur.rows.push(t); }
    });
    var th = el('thead'), htr = el('tr');
    ['Kode', 'Judul / ringkasan', 'Jenis', 'Sumber', 'Dirujuk dari'].forEach(function (h) { htr.appendChild(el('th', null, h)); });
    th.appendChild(htr); tbl.appendChild(th);
    function row(t, isHead, tb) {
      var b = m.blok[t.i - 1], hidden = b.opsi.dokumen === false, tr = el('tr', isHead ? 'grup' : null);
      var c1 = el('td'); c1.appendChild(el('code', null, t.kode || '-')); tr.appendChild(c1);
      tr.appendChild(el('td', null, t.ringkasan + (hidden ? ' (tidak tampil di Dokumen)' : '')));
      tr.appendChild(el('td', null, t.jenis));
      var c4 = el('td'); c4.appendChild(hidden ? el('span', null, t.alamat) : link(t.alamat, U.hashDok(m.idMateri, t.idBlok || t.kode))); tr.appendChild(c4);
      var c5 = el('td'), rr = (refs.byTarget[m.idMateri + '#' + t.i] || []);
      rr.forEach(function (x) { var d = el('div'); d.appendChild(link(R.entry(x.materi).judul + ', ' + x.kode, U.hashDok(x.materi, x.kode))); d.appendChild(el('small', null, ' (' + x.via.join(', ') + ')')); c5.appendChild(d); });
      if (!rr.length) c5.appendChild(el('span', 'redup', '-'));
      tr.appendChild(c5); tb.appendChild(tr); return tr;
    }
    groups.forEach(function (gr) {
      var tb = el('tbody'), body = [];
      if (gr.head) { var hr = row(gr.head, true, tb); var btn = el('button', 'lipat', '▾'); btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', 'Lipat atau buka bagian'); hr.firstChild.insertBefore(btn, hr.firstChild.firstChild);
        btn.onclick = function () { var open = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', open); btn.textContent = open ? '▾' : '▸'; body.forEach(function (r) { r.hidden = !open; }); }; }
      else { var pr = el('tr', 'grup'), pc = el('td', null, 'Pembuka'); pc.colSpan = 5; pr.appendChild(pc); tb.appendChild(pr); }
      gr.rows.forEach(function (t) { body.push(row(t, false, tb)); });
      tbl.appendChild(tb);
    });
    box.appendChild(el('h1', null, rec.entry.judul)); box.appendChild(el('p', 'redup', 'Daftar Isi: kode lokasi, sumber alamat, dan tempat blok ini dirujuk.'));
    var wrap = el('div', 'tabel-wrap'); wrap.appendChild(tbl); box.appendChild(wrap);
    return box;
  };
})(typeof window !== 'undefined' ? window : globalThis);
