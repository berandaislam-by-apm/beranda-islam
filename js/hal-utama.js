/* hal-utama.js — Beranda, Kalender, Belajar, Ibadah */
(function () {
  'use strict';
  var I = INTI, B = window.B, esc = B.esc, S = B.S, $ = B.$;
  B.MODUL = [
    ['quran', "Al-Qur'an", '114 surah lengkap dengan tafsir dan audio', 'buku', 'mint', 'b'], ['susun', 'Susun Kalam', 'Susun potongan ayat acak dari kanan ke kiri', 'susun', 'lilac', 'b'], ['iqra', 'Iqra & Tajwid', 'Huruf hijaiyah bersuara dan 6 tingkat latihan', 'iqra', 'amber', 'b'],
    ['doa', 'Doa-Doa', 'Doa harian lengkap dengan sumber', 'doa', 'sky', 'i'], ['dzikir', 'Dzikir & Wirid', 'Dzikir pagi, petang, setelah sholat, dan tasbih digital', 'dzikir', 'rose', 'i'], ['kuis', 'Kuis Hadits', '10 soal acak lengkap dengan kitab dan derajat', 'kuis', 'peach', 'b'],
    ['ramadhan', 'Ramadhan', 'Jadwal imsakiyah, checklist, dan target khatam', 'ramadhan', 'lilac', 'i'], ['kiblat', 'Arah Kiblat', 'Kompas langsung dan derajat dari utara sejati', 'kiblat', 'mint', 'i'], ['umroh', 'Panduan Umroh', "Urutan manasik, penghitung thawaf dan sa'i", 'umroh', 'sky', 'i'],
    ['sholat', 'Panduan Sholat', 'Rukun, gerakan, bacaan, serta jamak dan qashar', 'sholat', 'sage', 'i'], ['jenazah', 'Panduan Jenazah', 'Tata cara memandikan hingga menguburkan', 'jenazah', 'peach', 'i'], ['kisah', 'Kisah Nabi & Sahabat', '25 nabi dan sahabat pilihan beserta hikmahnya', 'kisah', 'rose', 'b']
  ].map(function (a) { return { id: a[0], nama: a[1], ds: a[2], ik: a[3], w: a[4], g: a[5] }; });
  function ubin(m) { return '<a class="ubin tekan" href="#/' + m.id + '"><span class="gb w-' + m.w + '">' + ik(m.ik, 22) + '</span>' + m.nama + '</a>'; }
  function modul(m) { return '<a class="modul" href="#/' + m.id + '"><span class="gb w-' + m.w + '">' + ik(m.ik, 30) + '</span><span class="isi1"><span class="nm">' + m.nama + '</span><span class="ds" style="display:block">' + m.ds + '</span></span></a>'; }
  B.modulKartu = modul;
  function sapa(w) { var j = w.m / 60, t = j < 4 ? 'Selamat malam' : j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18.3 ? 'Selamat sore' : 'Selamat malam'; return t + (S.panggil ? ', ' + S.panggil : ''); }
  function namaHijri(w) { return (w.malam ? 'Malam ' : '') + I.teksHijriyah(w.n + (w.malam ? 1 : 0)); }
  function kaki() { var p = B.publik; return '<div class="kaki"><span>Dibuat oleh ' + esc(p.penerbit_nama) + '</span><a href="' + esc(p.penerbit_website) + '" target="_blank" rel="noopener">Website</a><a href="' + tautWA(p.pesan_wa) + '" target="_blank" rel="noopener">WhatsApp</a></div>'; }
  function tautWA(t) { return 'https://wa.me/' + I.wa62(B.publik.penerbit_wa) + (t ? '?text=' + encodeURIComponent(t) : ''); }
  B.tautWA = tautWA; B.kaki = kaki;
  B.kisiWaktu = function (w, ix) { return '<div class="waktu">' + w.map(function (x, i) { return '<div' + (i === ix ? ' class="kini" aria-current="time"' : '') + '>' + I.NM[i] + '<b>' + I.jam(x) + '</b></div>'; }).join('') + '</div>'; };
  function kartuRamadhan() {
    var r = I.ramadhanTerdekat(B.W.n), st = r.st === 'resmi' ? '' : '<span style="color:#DDB765;font-size:12px;font-weight:600;letter-spacing:.06em">PERKIRAAN KEMENAG</span><br>';
    return '<a class="gelapemas tekan" href="#/ramadhan"><span class="isi1">' + st + '<span style="font-weight:600;font-size:20px;line-height:1.35;display:block;margin:4px 0">' + (r.ke > 0 ? 'Hari ke-' + r.ke + ' Ramadhan ' + r.y + ' H' : r.sisa + ' hari lagi menuju Ramadhan ' + r.y + ' H') + '</span><span class="kecil" style="color:#C9C6DC">Jadwal imsakiyah, checklist harian, dan target khatam</span></span><span class="tik" style="background:#DDB765;color:#23253A">' + ik('panah') + '</span></a>';
  }
  function kartuBaca() {
    var t = B.LS.get('terakhir', null); if (!t) return '';
    return '<a class="kartu naik baris tekan" href="#/surah/' + t.s + '/' + t.a + '"><span class="isi1"><span class="mini redup">Terakhir dibaca</span><br><span class="tebal">' + esc(t.nama) + ', ayat ' + t.a + '</span></span><span class="tik isi">' + ik('main', 19) + '</span></a>';
  }
  B.rute.beranda = {
    judul: 'Beranda', nav: 'beranda', data: ['info'],
    gambar: function () {
      var w = B.W, l = S.lokasi, bk = kartuBaca(), kb = B.P.info.baru.slice(0, 3);
      return '<header class="hero utama-hero" data-bagian="Waktu sholat"><div class="hantu" aria-hidden="true">BERANDA</div><div class="wadah"><div><div class="kepala"><span class="baris tebal">' + B.logo(24, 'logokecil') + 'Beranda Islam</span><button class="tik putih" data-a="tukarTema" aria-label="Ganti tema siang atau malam">' + ik(B.gelap() ? 'malam' : 'siang', 20) + '</button></div>' +
        '<div class="baris antara" style="align-items:flex-end"><div class="isi1"><p class="kecil">' + esc(sapa(w)) + '</p><p style="font-size:20px;font-weight:300;margin-top:6px">Menuju <span id="tuju">' + I.NM[w.ix] + '</span></p><p class="mundur" id="mundur" aria-live="off">' + I.hitung(w.sisa) + '</p>' +
        '<button class="pil" style="margin-top:12px;max-width:100%" data-a="bukaKota" aria-label="Ganti kota">' + ik('lokasi', 17) + '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + B.labelLokasi() + '</span></button></div><img class="jendela" src="' + (B.gbr.beranda || './img/jendela-' + (B.gelap() ? 'malam' : 'siang') + '.svg') + '" alt="" width="86" height="112"></div></div>' +
        '<div class="hanya-laptop">' + (bk || '') + '<a class="kartu naik baris tekan" style="margin-top:12px" href="#/kalender"><span class="isi1"><span class="tebal" style="font-size:20px">' + namaHijri(w) + '</span><br><span class="redup kecil">' + I.teksMasehi(w.n) + '</span></span>' + ik('kanan') + '</a></div></div></header>' +
        '<div class="wadah"><div style="padding-top:16px">' + B.kisiWaktu(w.j, w.ix) + '<p class="mini redup" style="margin-top:8px">Imsak ' + I.jam(w.imsak) + ' · Jam ' + esc(l.z) + ' <span id="jamKini" class="angka"></span> · ' + I.METODE[B.metodeAktif()].nama + (w.resmi || B.metodeAktif() !== 'kemenag' ? '' : ' (hitungan perangkat, ±2 menit)') + '</p></div>' +
        (S.pilihKota ? '' : '<div class="kartu" style="margin-top:14px"><p class="tebal">Ini kota Anda?</p><p class="kecil redup" style="margin:2px 0 12px">Jadwal, zona waktu, dan kiblat mengikuti kota yang dipilih.</p><div class="baris lipat"><button class="tbl kecil2" data-a="gps">' + ik('lokasi', 17) + 'Pakai lokasi saya</button><button class="tbl putih kecil2" data-a="bukaKota">Cari kota</button><button class="tbl lunak kecil2" data-a="nantiKota">Nanti</button></div></div>') +
        '<a class="kartu naik baris tekan hanya-hp" style="margin-top:14px" href="#/kalender"><span class="isi1"><span class="tebal" style="font-size:18px">' + namaHijri(w) + '</span><br><span class="redup kecil">' + I.teksMasehi(w.n) + '</span></span>' + ik('kanan') + '</a>' +
        '<section class="bagian" data-bagian="Belajar dan ibadah"><h2 style="margin-bottom:12px">Belajar dan ibadah</h2><div class="kisi tiga hanya-hp">' + B.MODUL.map(ubin).join('') + '</div><div class="kisi modulweb hanya-laptop">' + B.MODUL.map(modul).join('') + '</div></section>' +
        (bk ? '<section class="bagian hanya-hp">' + bk + '</section>' : '') + '<section class="bagian" data-bagian="Ramadhan">' + kartuRamadhan() + '</section>' +
        '<section class="bagian" data-bagian="Kabar terbaru"><div class="baris antara" style="margin-bottom:12px"><h2>Kabar terbaru</h2><a class="utama tebal kecil" style="padding:10px 0" href="#/baru">Lihat semua</a></div><div class="kolom2 tumpuk rapat">' + kb.map(function (k) { return '<a class="kabar tekan" href="#/baru"><span class="cip hijau">' + esc(k.label) + '</span><h3 style="margin:8px 0 3px">' + esc(k.judul) + '</h3><p class="kecil redup">' + esc(k.isi) + '</p></a>'; }).join('') + '</div></section>' +
        (B.LS.get('buka', 0) >= 2 && !B.terpasang() && !B.LS.get('tutupajak', 0) ? '<div class="kartu baris bagian"><span class="nomor" style="border-radius:0">' + ik('hp', 20) + '</span><span class="isi1 kecil"><b>Pasang di layar utama</b><br><span class="redup">Buka lebih cepat, juga tanpa internet.</span></span><button class="tbl kecil2" data-a="pasangApp">Pasang</button><button class="tik" data-a="tutupAjak" aria-label="Tutup ajakan">' + ik('silang', 18) + '</button></div>' : '') + kaki() + '</div>';
    },
    detik: function (w) {
      var a = $('#mundur'); if (!a) return; a.textContent = I.hitung(w.sisa); var j = $('#jamKini'); if (j) j.textContent = I.p2(Math.floor(w.s / 3600)) + ':' + I.p2(Math.floor(w.s / 60) % 60);
      if ($('#tuju').textContent !== I.NM[w.ix]) B.segar();
    },
    aksi: { tutupAjak: function () { B.LS.set('tutupajak', 1); B.segar(); } }
  };
  function kumpulan(id, judul, sub, g, jenis) {
    B.rute[id] = { judul: judul, nav: id, gambar: function () { return B.hero({ jenis: jenis, hantu: judul.toUpperCase(), judul: judul, sub: sub, kembali: false }) + '<div class="wadah"><div class="kisi luas satu-hp" style="padding-top:16px">' + B.MODUL.filter(function (m) { return m.g === g; }).map(modul).join('') + '</div></div>'; } };
  }
  kumpulan('belajar', 'Belajar', "Latihan hafalan, bacaan Al-Qur'an, dan kisah teladan untuk keluarga", 'b', '');
  kumpulan('ibadah', 'Ibadah', 'Doa harian, tasbih, kompas kiblat, dan panduan manasik', 'i', 'mint');

  /* ================= Kalender ================= */
  var K = { jangkar: null, sel: null };
  function kalender() {
    var now = B.W.n, M = S.kalender !== 'hijriyah', sel = K.sel == null ? now : K.sel, jg = K.jangkar == null ? now : K.jangkar, t = I.tgl(jg), h = I.hij(jg);
    var awal = M ? I.dn(t.y, t.m, 1) : I.awalBulan(h.mi), akhir = M ? I.dn(t.y, t.m + 1, 1) - 1 : I.awalBulan(h.mi + 1) - 1; K.awal = awal; K.akhir = akhir;
    var h1 = I.hij(awal), h2 = I.hij(akhir), t1 = I.tgl(awal), t2 = I.tgl(akhir);
    var jM = t1.m === t2.m ? I.BLN[t1.m - 1] + ' ' + t1.y : I.BLN[t1.m - 1] + (t1.y === t2.y ? '' : ' ' + t1.y) + ' – ' + I.BLN[t2.m - 1] + ' ' + t2.y, jH = h1.mi === h2.mi ? I.BLH[h1.m - 1] + ' ' + h1.y + ' H' : I.BLH[h1.m - 1] + (h1.y === h2.y ? '' : ' ' + h1.y) + ' – ' + I.BLH[h2.m - 1] + ' ' + h2.y + ' H';
    var kos = (I.tgl(awal).w + 6) % 7, c = ''; for (var i = 0; i < kos; i++) c += '<span></span>';
    for (var n = awal; n <= akhir; n++) {
      var x = I.tgl(n), y = I.hij(n), b = I.hariIslam(n), p = I.puasa(n), lb = I.libur(n), ct = I.cuti(n), k = (n === now ? 'ini ' : '') + (n === sel ? 'pil2 ' : '') + (lb || x.w === 0 ? 'lib' : ct ? 'cut' : '');
      c += '<button data-a="pilihTgl" data-n="' + n + '" class="' + k + '" aria-pressed="' + (n === sel) + '" aria-label="' + esc(I.teksMasehi(n) + ', ' + I.teksHijriyah(n) + (b ? ', ' + b.nama : '') + (lb ? ', libur nasional' : '')) + '">' + (M ? x.d : y.d) + '<small>' + (M ? (y.d === 1 ? '1 ' + I.BLHS[y.m - 1] : y.d) : (x.d === 1 || n === awal ? x.d + ' ' + I.BLN[x.m - 1].slice(0, 3) : x.d)) + '</small><span class="ttk">' + (b ? '<i class="b"></i>' : '') + (p.daftar.length && !p.larang ? '<i></i>' : '') + '</span></button>';
    }
    var hitungan = I.statusBulan(h1.mi) === 'hitungan' || I.statusBulan(h2.mi) === 'hitungan';
    return '<div class="kartu"><div class="baris antara" style="margin-bottom:10px"><button class="tik lunak" data-a="blnLalu" aria-label="Bulan sebelumnya">' + ik('kiri') + '</button><button class="tengah isi1" data-a="lompatBulan" style="text-align:center" aria-label="Pilih bulan dan tahun"><span class="tebal" style="font-size:18px">' + (M ? jM : jH) + '</span><br><span class="mini redup">' + (M ? jH : jM) + '</span></button><button class="tik lunak" data-a="blnLanjut" aria-label="Bulan berikutnya">' + ik('kanan') + '</button></div>' +
      '<div class="kal" id="kal">' + ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (z, i) { return '<span class="hr" ' + (i === 6 ? 'style="color:var(--merah)"' : '') + '>' + z + '</span>'; }).join('') + c + '</div><div class="leg"><span><i style="background:var(--utama);border-radius:0;width:9px;height:9px"></i>Hari ini</span><span><i class="b"></i>Hari besar Islam</span><span><i></i>Puasa sunnah</span><span><b style="color:var(--merah)">17</b>Libur</span><span><b style="color:var(--cuti)">17</b>Cuti bersama</span></div>' + (hitungan ? '<p class="mini redup" style="margin-top:8px">Sebagian tanggal Hijriyah pada bulan ini adalah hitungan perkiraan.</p>' : '') + '</div>';
  }
  function detailTgl() {
    var now = B.W.n, n = K.sel == null ? now : K.sel, b = I.hariIslam(n), lb = I.libur(n), ct = I.cuti(n), p = I.puasa(n), h = I.hij(n), j = B.jadwal(n), t = [];
    if (b) t.push('<span class="cip aksen">' + esc(b.nama) + (b.kira ? ' (perkiraan)' : '') + '</span>'); if (lb) t.push('<span class="cip merah">Libur: ' + esc(lb.nama) + '</span>'); if (ct) t.push('<span class="cip">Cuti bersama</span>');
    if (p.larang) t.push('<span class="cip merah">' + ik('silang', 13) + 'Dilarang berpuasa</span>'); else p.daftar.forEach(function (x) { t.push('<span class="cip hijau">' + ik('cek', 13) + esc(x) + '</span>'); }); if (p.wajib) t.push('<span class="cip hijau">Puasa Ramadhan</span>');
    var ket = ''; if (p.syawal) ket = 'Bulan Syawal: dianjurkan puasa enam hari, boleh berurutan atau terpisah.';
    if (h.mi === 1448 * 12 + 9 && h.d === 1) ket = 'Kalender Kemenag mencantumkan 1 Syawal 1448 H pada 10 Maret 2027, sedangkan Muhammadiyah menetapkan 9 Maret 2027. Ikuti ketetapan yang Anda pegang.';
    return '<div class="kartu"><h3 style="font-size:19px">' + I.teksMasehi(n) + '</h3><p class="kecil redup">' + I.teksHijriyah(n) + ' · Malam ' + (function () { var z = I.hij(n + 1); return z.d + ' ' + I.BLH[z.m - 1]; })() + ' setelah Maghrib</p>' + (t.length ? '<div class="baris lipat" style="margin-top:10px;gap:7px">' + t.join('') + '</div>' : '') + (ket ? '<p class="kecil" style="margin-top:10px">' + ket + '</p>' : '') +
      '<div class="enam" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--garis)">' + j.w.map(function (x, i) { return '<div>' + I.NM[i] + '<b>' + I.jam(x) + '</b></div>'; }).join('') + '</div><p class="mini redup" style="margin-top:8px">' + B.labelLokasi() + '</p>' + (n !== now ? '<button class="tbl lunak kecil2" style="margin-top:12px" data-a="hariIni">Kembali ke hari ini</button>' : '') + '</div>';
  }
  function nanti() {
    return I.akanDatang(B.W.n + 1, 6).map(function (x) { return '<button class="brs" data-a="lihatTgl" data-n="' + x.n + '"><span class="isi1"><span class="tebal">' + esc(x.nama) + '</span><br><span class="mini redup">' + I.teksMasehi(x.n, true) + ' · ' + I.teksHijriyah(x.n) + '</span></span><span style="text-align:right"><span class="cip' + (x.kira ? ' aksen' : '') + '">' + (x.kira ? 'Perkiraan' : x.sisa + ' hari') + '</span></span></button>'; }).join('');
  }
  function geserBulan(d) { K.jangkar = d < 0 ? K.awal - 1 : K.akhir + 1; B.segar(); }
  B.rute.kalender = {
    judul: 'Kalender', nav: 'beranda',
    gambar: function () {
      return B.hero({ hantu: 'KALENDER', judul: 'Kalender', kanan: B.segmen('modeKal', [['masehi', 'Masehi'], ['hijriyah', 'Hijriyah']], S.kalender) }) +
        '<div class="wadah"><div class="dua-satu tumpuk" style="padding-top:16px"><div class="tumpuk">' + kalender() + '<button class="tbl putih penuh" data-a="ubahTgl">' + ik('ulang', 18) + 'Ubah tanggal Masehi ke Hijriyah</button></div><div class="tumpuk">' + detailTgl() + '<div><h2 style="margin:8px 0 10px">Yang akan datang</h2><div class="daftar">' + nanti() + '</div><p class="mini redup" style="margin-top:8px">Mengikuti Kalender Hijriah Indonesia dari Kemenag. Awal Ramadhan, Syawal, dan Zulhijah menunggu ketetapan pemerintah.</p></div></div></div></div>';
    },
    pasang: function () {
      var k = $('#kal'), x = 0, y = 0; if (!k) return; k.addEventListener('touchstart', function (e) { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
      k.addEventListener('touchend', function (e) { var a = e.changedTouches[0].clientX - x, b = e.changedTouches[0].clientY - y; if (Math.abs(a) > 60 && Math.abs(a) > Math.abs(b) * 1.6) geserBulan(a > 0 ? -1 : 1); }, { passive: true });
    },
    aksi: {
      modeKal: function (el) { K.jangkar = K.sel == null ? K.jangkar : K.sel; B.atur({ kalender: el.dataset.v }); }, blnLalu: function () { geserBulan(-1); }, blnLanjut: function () { geserBulan(1); },
      pilihTgl: function (el) { K.sel = +el.dataset.n; B.segar(); }, hariIni: function () { K.sel = K.jangkar = null; B.segar(); }, lihatTgl: function (el) { K.sel = K.jangkar = +el.dataset.n; B.segar(); window.scrollTo(0, 0); },
      lompatBulan: function () {
        var t = I.tgl(K.jangkar == null ? B.W.n : K.jangkar), th = ''; for (var y = 1950; y <= 2100; y++) th += '<option' + (y === t.y ? ' selected' : '') + '>' + y + '</option>';
        B.lembar('Pilih bulan', '<form class="tumpuk" data-s="keBulan"><div class="kisi"><label class="isian"><span>Bulan</span><select name="b">' + I.BLN.map(function (b, i) { return '<option value="' + (i + 1) + '"' + (i + 1 === t.m ? ' selected' : '') + '>' + b + '</option>'; }).join('') + '</select></label><label class="isian"><span>Tahun</span><select name="t">' + th + '</select></label></div><button class="tbl">Tampilkan</button><button type="button" class="tbl putih" data-a="keHariIni">Hari ini</button></form>');
      },
      keBulan: function (f) { K.jangkar = I.dn(+f.t.value, +f.b.value, 1); B.tutupLembar(); B.segar(); }, keHariIni: function () { K.sel = K.jangkar = null; B.tutupLembar(); B.segar(); },
      ubahTgl: function () {
        var h = I.hij(B.W.n), th = ''; for (var y = 1370; y <= 1520; y++) th += '<option' + (y === h.y ? ' selected' : '') + '>' + y + '</option>';
        B.lembar('Ubah tanggal', '<div class="tumpuk"><label class="isian"><span>Tanggal Masehi</span><input type="date" id="uM" data-c="uM" value="' + I.iso(B.W.n) + '" min="1950-01-01" max="2099-12-31"></label><p class="catat tebal" id="uMh"></p><div style="border-top:1px solid var(--garis);padding-top:14px"><span class="label">Tanggal Hijriyah</span><div class="baris" style="margin-top:6px"><select class="isian-kecil" id="uHd" data-c="uH" aria-label="Tanggal">' + Array.from({ length: 30 }, function (_, i) { return '<option' + (i + 1 === h.d ? ' selected' : '') + '>' + (i + 1) + '</option>'; }).join('') + '</select><select class="isian-kecil isi1" id="uHm" data-c="uH" aria-label="Bulan">' + I.BLH.map(function (b, i) { return '<option value="' + (i + 1) + '"' + (i + 1 === h.m ? ' selected' : '') + '>' + b + '</option>'; }).join('') + '</select><select class="isian-kecil" id="uHy" data-c="uH" aria-label="Tahun">' + th + '</select></div></div><p class="catat tebal" id="uHh"></p></div>', { pasang: function () { B.rute.kalender.aksi.uM(); B.rute.kalender.aksi.uH(); } });
      },
      uM: function () { var v = $('#uM').value; if (!v) return; var n = I.dariIso(v), h = I.hij(n); $('#uMh').textContent = I.teksHijriyah(n) + (h.st === 'hitungan' ? ' (perkiraan)' : ''); },
      uH: function () { var y = +$('#uHy').value, m = +$('#uHm').value, d = +$('#uHd').value, pj = I.panjangBulan(y * 12 + m - 1), o = $('#uHh'); if (d > pj) { o.textContent = I.BLH[m - 1] + ' ' + y + ' H hanya ' + pj + ' hari'; return; } var n = I.dariHijriyah(y, m, d); o.textContent = I.teksMasehi(n) + (I.statusBulan(y * 12 + m - 1) === 'hitungan' ? ' (perkiraan)' : ''); }
    }
  };
})();
