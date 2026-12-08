/* clipboard.js - salin teks (dipakai "Salin peta tautan"; Tahap 5 memperluasnya untuk Isi Slide) */
(function (g) { var U = g.UADE = g.UADE || {};
  U.salinTeks = async function (teks) {
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(teks); return true; } } catch (e) {}
    try { var ta = document.createElement('textarea'); ta.value = teks; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy'); document.body.removeChild(ta); return ok; } catch (e2) { return false; }
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* Isi Slide: text/html + text/plain lewat Clipboard API, cadangan execCommand (Bab 6.7).
   Hasil: 'lengkap' (kedua format), 'teks' (teks saja), atau null (gagal). */
(function (g) { var U = g.UADE = g.UADE || {};
  function cadangan(isi) {
    var kena = false;
    function onCopy(ev) { ev.clipboardData.setData('text/plain', isi.text); ev.clipboardData.setData('text/html', isi.html); ev.preventDefault(); kena = true; }
    var ta = document.createElement('textarea'); ta.value = isi.text || ' '; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); document.addEventListener('copy', onCopy, true);
    try { return document.execCommand('copy') && kena; } catch (e) { return false; }
    finally { document.removeEventListener('copy', onCopy, true); document.body.removeChild(ta); }
  }
  U.salinKaya = async function (isi) {
    try {
      if (navigator.clipboard && navigator.clipboard.write && g.ClipboardItem && g.isSecureContext) {
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([isi.text], { type: 'text/plain' }), 'text/html': new Blob([isi.html], { type: 'text/html' }) })]);
        return 'lengkap';
      }
    } catch (e) {}
    if (cadangan(isi)) return 'lengkap';
    return (await U.salinTeks(isi.text)) ? 'teks' : null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
