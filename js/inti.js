/* =====================================================================
 * inti.js — logika murni Beranda Islam (tanpa tampilan, bisa diuji di Node)
 * Jadwal sholat, kalender Hijriyah, kiblat, puasa, khatam, Susun Kalam, kuis.
 * ===================================================================== */
(function (akar, pabrik) {
  if (typeof module === 'object' && module.exports) module.exports = pabrik();
  else akar.INTI = pabrik();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var R = Math.PI / 180;
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var BLH = ['Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jumadilawal', 'Jumadilakhir', 'Rajab', 'Syakban', 'Ramadhan', 'Syawal', 'Zulkaidah', 'Zulhijah'];
  var BLHS = ['Muh', 'Saf', 'R.Aw', 'R.Akh', 'J.Aw', 'J.Akh', 'Raj', 'Sya', 'Ram', 'Syaw', 'Zulk', 'Zulh'];
  var NM = ['Subuh', 'Terbit', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'];
  var ZONA = { 7: ['WIB', 'Asia/Jakarta'], 8: ['WITA', 'Asia/Makassar'], 9: ['WIT', 'Asia/Jayapura'] };

  /* ---------- tanggal: n = jumlah hari sejak 1 Januari 1970 */
  function dn(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
  function tgl(n) { var x = new Date(n * 864e5); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), w: x.getUTCDay() }; }
  function p2(x) { return (x < 10 ? '0' : '') + x; }
  function iso(n) { var t = tgl(n); return t.y + '-' + p2(t.m) + '-' + p2(t.d); }
  function dariIso(s) { var a = String(s).slice(0, 10).split('-'); return dn(+a[0], +a[1], +a[2]); }
  function jam(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return p2(Math.floor(m / 60)) + ':' + p2(m % 60); }
  function dariJam(s) { var a = String(s).split(':'); return +a[0] * 60 + +a[1]; }
  function hitung(detik) { detik = Math.max(0, Math.floor(detik)); return p2(Math.floor(detik / 3600)) + ':' + p2(Math.floor(detik / 60) % 60) + ':' + p2(detik % 60); }
  function teksMasehi(n, tanpaHari) { var t = tgl(n); return (tanpaHari ? '' : HARI[t.w] + ', ') + t.d + ' ' + BLN[t.m - 1] + ' ' + t.y; }

  /* ---------- jam sekarang di zona tertentu */
  var _fmt = {};
  function kini(tz, waktu) {
    var f = _fmt[tz] || (_fmt[tz] = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
    var o = {}; f.formatToParts(waktu ? new Date(waktu) : new Date()).forEach(function (x) { o[x.type] = +x.value; });
    return { n: dn(o.year, o.month, o.day), s: (o.hour % 24) * 3600 + o.minute * 60 + o.second };
  }
  /* selisih jam zona terhadap UTC pada tanggal n (dipakai di luar Indonesia, termasuk yang memakai waktu musim panas) */
  function selisihZona(tz, n) { var u = n * 864e5 + 432e5, k = kini(tz, u); return ((k.n - n) * 86400 + k.s - 43200) / 3600; }

  /* ---------- jadwal sholat */
  var METODE = {
    kemenag: { nama: 'Kemenag RI', subuh: 20, isya: 18, alt: 1, hati: 2, dz: 3, ket: 'Subuh 20°, Isya 18°' },
    muhammadiyah: { nama: 'Muhammadiyah', subuh: 18, isya: 18, alt: 1, hati: 2, dz: 3, ket: 'Subuh 18°, Isya 18°' },
    mwl: { nama: 'Muslim World League', subuh: 18, isya: 17, alt: 0.833, hati: 0, dz: 1, ket: 'Subuh 18°, Isya 17°' },
    ummalqura: { nama: 'Umm al-Qura', subuh: 18.5, isyaMenit: 90, alt: 0.833, hati: 0, dz: 1, ket: 'Subuh 18,5°, Isya 90 menit setelah Maghrib' },
    mesir: { nama: 'Mesir', subuh: 19.5, isya: 17.5, alt: 0.833, hati: 0, dz: 1, ket: 'Subuh 19,5°, Isya 17,5°' }
  };
  function matahari(jd) {
    var d = jd - 2451545, g = (357.529 + 0.98560028 * d) * R, q = (280.459 + 0.98564736 * d) % 360;
    var l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = 23.439 * R;
    var ra = (Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / R / 15 + 24) % 24;
    return { dec: Math.asin(Math.sin(e) * Math.sin(l)), eq: ((q / 15 - ra + 36) % 24) - 12 };
  }
  /* k = {la, lo, off, kor?}; o = {metode, mazhab}. Hasil: [Subuh, Terbit, Dzuhur, Ashar, Maghrib, Isya] dalam menit */
  function jadwal(n, k, o) {
    o = o || {}; var M = METODE[o.metode] || METODE.kemenag, bay = o.mazhab === 'hanafi' ? 2 : 1;
    var j0 = n + 2440587.5 - k.lo / 360, p = k.la * R, s0 = matahari(j0 + 0.5), siang = 12 + k.off - k.lo / 15 - s0.eq;
    function T(al, sg) {
      var t = siang;
      for (var i = 0; i < 3; i++) {
        var s = matahari(j0 + (t - k.off + k.lo / 15) / 24), c = (Math.sin(al * R) - Math.sin(p) * Math.sin(s.dec)) / (Math.cos(p) * Math.cos(s.dec));
        if (c < -1 || c > 1) return NaN;
        t = 12 + k.off - k.lo / 15 - s.eq + sg * Math.acos(c) / R / 15;
      }
      return t * 60;
    }
    var as = Math.atan(1 / (bay + Math.tan(Math.abs(p - s0.dec)))) / R;
    var terbit = T(-M.alt, -1), magrib = T(-M.alt, 1), subuh = T(-M.subuh, -1), isya;
    if (isNaN(terbit)) { terbit = siang * 60 - 360; magrib = siang * 60 + 360; }            // daerah kutub: perkiraan
    var malam = 1440 - (magrib - terbit);
    if (isNaN(subuh)) subuh = terbit - malam / 7;
    if (M.isyaMenit) { var h = hij(n); isya = magrib + (h.m === 9 ? 120 : M.isyaMenit); }
    else { isya = T(-M.isya, 1); if (isNaN(isya)) isya = magrib + malam / 7; }
    var h2 = M.hati, atas = h2 ? Math.ceil : Math.round, bawah = h2 ? Math.floor : Math.round;
    var hs = [atas(subuh + h2), bawah(terbit - h2), Math.ceil(siang * 60 + M.dz), atas(T(as, 1) + h2), atas(magrib + h2), atas(isya + h2)];
    if (k.kor && h2) hs = hs.map(function (x, i) { return x + (k.kor[i] || 0); });      // koreksi daerah pegunungan, dicocokkan dengan data Kemenag
    return hs;
  }
  /* waktu berikutnya: ix = indeks sholat, sisa = detik */
  function berikutnya(j, s, jBesok) {
    var ur = [0, 2, 3, 4, 5];
    for (var i = 0; i < ur.length; i++) if (j[ur[i]] * 60 > s) return { ix: ur[i], sisa: j[ur[i]] * 60 - s, besok: false };
    return { ix: 0, sisa: (jBesok[0] + 1440) * 60 - s, besok: true };
  }

  /* ---------- kalender Hijriyah */
  var KAL = null, _ps = null;
  function aritmetika(mi) {                                   // awal bulan menurut kalender aritmetika (cadangan)
    var y = Math.floor(mi / 12), m = mi % 12 + 1;
    return Math.floor((11 * y + 3) / 30) + 354 * y + 30 * m - Math.floor((m - 1) / 2) + 1 + 1948440 - 385 - 2440588;
  }
  function pasangKalender(d) {
    var b = (d.bulan || []).map(function (a) { return { mi: a[0] * 12 + a[1] - 1, n: dariIso(a[2]), st: a[3] || 'perkiraan' }; }).sort(function (x, y) { return x.mi - y.mi; });
    var urut = []; b.forEach(function (x) { if (!urut.length || x.mi === urut[urut.length - 1].mi + 1) urut.push(x); });
    KAL = { v: d.v || 0, bulan: urut, penting: d.penting || [], mentah: d };
    var is = {}, li = {}, cu = {};
    KAL.penting.forEach(function (h) {
      if (h.jenis === 'islam') is[h.bh + '-' + h.th] = h;
      else (h.jenis === 'cuti' ? cu : li)[dariIso(h.tgl)] = h;
    });
    _ps = { islam: is, libur: li, cuti: cu };
  }
  function awalBulan(mi) {
    var b = KAL.bulan, a = b[0], z = b[b.length - 1];
    if (mi < a.mi) return aritmetika(mi) + a.n - aritmetika(a.mi);
    if (mi > z.mi) return aritmetika(mi) + z.n - aritmetika(z.mi);
    return b[mi - a.mi].n;
  }
  function statusBulan(mi) { var b = KAL.bulan, i = mi - b[0].mi; return i < 0 || i >= b.length ? 'hitungan' : b[i].st; }
  function hij(n) {
    var mi = Math.round((n + 492148) / 29.530588) , c = 0;   // tebakan awal, lalu digeser sampai tepat
    while (awalBulan(mi) > n && c++ < 60) mi--;
    while (awalBulan(mi + 1) <= n && c++ < 60) mi++;
    return { y: Math.floor(mi / 12), m: mi % 12 + 1, d: n - awalBulan(mi) + 1, mi: mi, st: statusBulan(mi) };
  }
  function panjangBulan(mi) { return awalBulan(mi + 1) - awalBulan(mi); }
  function dariHijriyah(y, m, d) { return awalBulan(y * 12 + m - 1) + d - 1; }
  function teksHijriyah(n) { var h = hij(n); return h.d + ' ' + BLH[h.m - 1] + ' ' + h.y + ' H'; }
  var BUTUH_LABEL = { '9-1': 1, '10-1': 1, '12-9': 1, '12-10': 1 };
  function hariIslam(n) { var h = hij(n), k = h.m + '-' + h.d, x = _ps.islam[k]; return x ? { nama: x.nama, kira: !!BUTUH_LABEL[k] && h.st !== 'resmi', kunci: k } : null; }
  function libur(n) { return _ps.libur[n] || null; }
  function cuti(n) { return _ps.cuti[n] || null; }
  function puasa(n) {
    var h = hij(n), w = tgl(n).w, o = [];
    if (h.m === 9) return { larang: false, daftar: [], wajib: true };
    if ((h.m === 10 && h.d === 1) || (h.m === 12 && h.d >= 10 && h.d <= 13)) return { larang: true, daftar: ['Dilarang berpuasa'] };
    if (h.m === 12 && h.d === 9) o.push('Puasa Arafah');
    if (h.m === 1 && h.d === 9) o.push("Puasa Tasu'a");
    if (h.m === 1 && h.d === 10) o.push('Puasa Asyura');
    if (w === 1) o.push('Puasa Senin');
    if (w === 4) o.push('Puasa Kamis');
    if (h.d >= 13 && h.d <= 15) o.push('Ayyamul Bidh');
    return { larang: false, daftar: o, syawal: h.m === 10 && h.d >= 2 };
  }
  function akanDatang(n, banyak, batas) {
    var o = [], hr = { '12-11': 1, '12-12': 1, '12-13': 1 };
    for (var i = n; i < n + (batas || 420) && o.length < banyak; i++) { var b = hariIslam(i); if (b && !hr[b.kunci]) o.push({ n: i, nama: b.nama, kira: b.kira, sisa: i - n }); }
    return o;
  }
  function ramadhanTerdekat(n) {
    var h = hij(n), y = h.m > 9 ? h.y + 1 : h.y, mi = y * 12 + 8, a = awalBulan(mi);
    return { y: y, mi: mi, awal: a, hari: panjangBulan(mi), sisa: a - n, ke: n >= a ? n - a + 1 : 0, st: statusBulan(mi) };
  }

  /* ---------- lokasi */
  function kiblat(k) { var a = k.la * R, b = 21.4225 * R, d = (39.8262 - k.lo) * R; return ((Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(b) - Math.sin(a) * Math.cos(d)) / R) + 360) % 360; }
  function jarak(a, b) { var x = Math.sin((b.la - a.la) * R / 2), y = Math.sin((b.lo - a.lo) * R / 2), h = x * x + Math.cos(a.la * R) * Math.cos(b.la * R) * y * y; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); }
  var ARAH = ['Utara', 'Timur Laut', 'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'];
  function namaArah(d) { return ARAH[Math.round(d / 45) % 8]; }
  function kotaTerdekat(la, lo, daftar) {
    var t = null, jr = 1e9; daftar.forEach(function (k) { var d = jarak({ la: la, lo: lo }, { la: k[3], lo: k[4] }); if (d < jr) { jr = d; t = k; } });
    return { kota: t, jarak: jr };
  }

  /* ---------- Susun Kalam */
  var TANDA = /^[\u06D5-\u06ED\u08D3-\u08FF\u0615-\u061A\uFD3E\uFD3F\s]+$/;
  function pecahAyat(teks, maks) {
    var kata = []; String(teks).trim().split(/\s+/).forEach(function (w) { if (!w) return; if (kata.length && TANDA.test(w)) kata[kata.length - 1] += ' ' + w; else kata.push(w); });
    maks = maks || 8; if (kata.length <= maks) return kata;
    var o = [], sisa = kata.length, i = 0; for (var g = maks; g > 0; g--) { var b = Math.ceil(sisa / g); o.push(kata.slice(i, i + b).join(' ')); i += b; sisa -= b; }
    return o;
  }
  function acak(a, rnd) { rnd = rnd || Math.random; a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function acakBeda(a, rnd) { if (a.length < 2 || a.every(function (x) { return x === a[0]; })) return a.slice(); var b, c = 0; do { b = acak(a, rnd); } while (c++ < 30 && b.every(function (x, i) { return x === a[i]; })); return b; }
  function cekSusunan(jawab, kunci) { return kunci.map(function (x, i) { return jawab[i] === x; }); }
  function nilaiAyat(coba, petunjuk) { return Math.max(0, (coba <= 1 ? 10 : coba === 2 ? 5 : 2) - 2 * (petunjuk || 0)); }
  function rangkaian(tanggal, n) {                            // tanggal = {iso:1}; hari ini boleh belum latihan
    var c = 0, i = tanggal[iso(n)] ? n : n - 1; while (tanggal[iso(i)]) { c++; i--; } return c;
  }

  /* ---------- kuis & khatam */
  function pilihSoal(bank, jumlah, lalu, rnd) {
    var baru = bank.filter(function (s) { return lalu.indexOf(s.id) < 0; }), lama = bank.filter(function (s) { return lalu.indexOf(s.id) >= 0; });
    return acak(baru, rnd).concat(acak(lama, rnd)).slice(0, jumlah);
  }
  function khatam(total, sudah, sisaHari) {
    var sisa = Math.max(0, total - sudah), h = Math.ceil(sisa / Math.max(1, sisaHari));
    return { sisa: sisa, perHari: h, perSholat: Math.ceil(h / 5), persen: Math.min(100, Math.round(sudah / total * 100)) };
  }
  function normal(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function wa62(no) { no = String(no || '').replace(/\D/g, ''); return no.charAt(0) === '0' ? '62' + no.slice(1) : no; }

  /* ---------- kalender bawaan (ikut aplikasi; diganti otomatis bila admin menerbitkan yang baru) */
  var BAWAAN = {
    v: 1,
    bulan: [[1448, 6, '2026-11-11'], [1448, 7, '2026-12-10'], [1448, 8, '2027-01-09'], [1448, 9, '2027-02-08'], [1448, 10, '2027-03-10'], [1448, 11, '2027-04-08'], [1448, 12, '2027-05-08'], [1449, 1, '2027-06-06'], [1449, 2, '2027-07-06'], [1449, 3, '2027-08-04'], [1449, 4, '2027-09-02'], [1449, 5, '2027-10-02'], [1449, 6, '2027-10-31'], [1449, 7, '2027-11-30'], [1449, 8, '2027-12-29'], [1449, 9, '2028-01-28']],
    penting: [
      ['islam', 'Tahun Baru Islam', 1, 1], ['islam', "Hari Tasu'a", 1, 9], ['islam', 'Hari Asyura', 1, 10], ['islam', 'Maulid Nabi Muhammad SAW', 3, 12], ['islam', 'Isra Mikraj', 7, 27], ['islam', 'Awal Ramadhan', 9, 1], ['islam', "Nuzulul Qur'an", 9, 17], ['islam', 'Idulfitri', 10, 1], ['islam', 'Hari Arafah', 12, 9], ['islam', 'Iduladha', 12, 10], ['islam', 'Hari Tasyrik', 12, 11], ['islam', 'Hari Tasyrik', 12, 12], ['islam', 'Hari Tasyrik', 12, 13],
      ['libur', 'Kelahiran Yesus Kristus', '2026-12-25'], ['libur', 'Tahun Baru Masehi', '2027-01-01'], ['libur', 'Isra Mikraj Nabi Muhammad SAW', '2027-01-05'], ['libur', 'Tahun Baru Imlek 2578', '2027-02-06'], ['libur', 'Hari Suci Nyepi', '2027-03-08'], ['libur', 'Idulfitri 1448 H', '2027-03-10'], ['libur', 'Idulfitri 1448 H', '2027-03-11'], ['libur', 'Wafat Yesus Kristus', '2027-03-26'], ['libur', 'Kebangkitan Yesus Kristus', '2027-03-28'], ['libur', 'Hari Buruh Internasional', '2027-05-01'], ['libur', 'Kenaikan Yesus Kristus', '2027-05-06'], ['libur', 'Iduladha 1448 H', '2027-05-17'], ['libur', 'Hari Raya Waisak', '2027-05-20'], ['libur', 'Hari Lahir Pancasila', '2027-06-01'], ['libur', 'Tahun Baru Islam 1449 H', '2027-06-06'], ['libur', 'Maulid Nabi Muhammad SAW', '2027-08-15'], ['libur', 'Hari Kemerdekaan RI', '2027-08-17'], ['libur', 'Kelahiran Yesus Kristus', '2027-12-25'], ['libur', 'Isra Mikraj Nabi Muhammad SAW', '2027-12-26'],
      ['cuti', 'Cuti bersama', '2026-12-24'], ['cuti', 'Cuti bersama', '2027-02-05'], ['cuti', 'Cuti bersama', '2027-03-09'], ['cuti', 'Cuti bersama', '2027-03-12'], ['cuti', 'Cuti bersama', '2027-03-15'], ['cuti', 'Cuti bersama', '2027-03-25'], ['cuti', 'Cuti bersama', '2027-05-18'], ['cuti', 'Cuti bersama', '2027-05-19'], ['cuti', 'Cuti bersama', '2027-12-24']
    ].map(function (a) { return a[0] === 'islam' ? { jenis: a[0], nama: a[1], bh: a[2], th: a[3] } : { jenis: a[0], nama: a[1], tgl: a[2] }; })
  };
  pasangKalender(BAWAAN);

  return {
    HARI: HARI, BLN: BLN, BLH: BLH, BLHS: BLHS, NM: NM, ZONA: ZONA, METODE: METODE, BAWAAN: BAWAAN,
    dn: dn, tgl: tgl, p2: p2, iso: iso, dariIso: dariIso, jam: jam, dariJam: dariJam, hitung: hitung, teksMasehi: teksMasehi,
    kini: kini, selisihZona: selisihZona, jadwal: jadwal, berikutnya: berikutnya,
    pasangKalender: pasangKalender, kalender: function () { return KAL; }, aritmetika: aritmetika, awalBulan: awalBulan, panjangBulan: panjangBulan, hij: hij, statusBulan: statusBulan, dariHijriyah: dariHijriyah, teksHijriyah: teksHijriyah,
    hariIslam: hariIslam, libur: libur, cuti: cuti, puasa: puasa, akanDatang: akanDatang, ramadhanTerdekat: ramadhanTerdekat,
    kiblat: kiblat, jarak: jarak, namaArah: namaArah, kotaTerdekat: kotaTerdekat,
    pecahAyat: pecahAyat, acak: acak, acakBeda: acakBeda, cekSusunan: cekSusunan, nilaiAyat: nilaiAyat, rangkaian: rangkaian, pilihSoal: pilihSoal, khatam: khatam, normal: normal, wa62: wa62
  };
});
