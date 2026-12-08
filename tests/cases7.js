/* Tahap 7: pengaturan ukuran huruf (Bab 8.2) */
function UADE_TESTS7(t, eq, ok) {
  t('T7 huruf: tingkat 85-150, ubah dibatasi di ujung, normal 100', function () {
    var H = UADE.Huruf; H.set(100); eq(H.get(), 100); H.ubah(1); eq(H.get(), 115); H.ubah(1); H.ubah(1); H.ubah(1); eq(H.get(), 150);
    H.ubah(-1); H.ubah(-1); H.ubah(-1); H.ubah(-1); H.ubah(-1); eq(H.get(), 85); eq(H.set(99), 85); H.set(100);
  });
  t('T7 huruf: atribut data-huruf dipasang di <html>; widget tombol bekerja', function () {
    var H = UADE.Huruf; H.set(100); var w = H.widget(); document.body.appendChild(w);
    w.querySelector('.huruf-besar').click(); eq(document.documentElement.getAttribute('data-huruf'), '115'); eq(H.get(), 115);
    w.querySelector('.huruf-normal').click(); eq(H.get(), 100); eq(w.querySelectorAll('button').length, 3); document.body.removeChild(w);
  });
}
