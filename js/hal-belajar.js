/* hal-belajar.js — Al-Qur'an, Susun Kalam, Iqra & Tajwid, Kuis, Kisah */
(function () {
  'use strict';
  var I = INTI, B = window.B, esc = B.esc, S = B.S, $ = B.$, $$ = B.$$, LS = B.LS, A = B.A;
  function kembaliKe(h, l) { return '<button class="tik putih" data-a="mundur" data-ke="' + h + '" aria-label="' + (l || 'Kembali') + '">' + ik('kembali') + '</button>'; }

  /* ================= Al-Qur'an ================= */
  var Qs = { q: '', tab: 'surah' };
  function daftarSurah() {
    var q = I.normal(Qs.q), ada = LS.get('surahada', {}), d = B.P.surah.isi.filter(function (s) { return !q || String(s[0]) === q || I.normal(s[1] + ' ' + s[3]).indexOf(q) >= 0 || I.normal(s[1]).replace(/ /g, '').indexOf(q.replace(/ /g, '')) >= 0; });
    return d.length ? d.map(function (s) { return '<a class="brs" href="#/surah/' + s[0] + '" data-siap="' + s[0] + '"><span class="segi">' + s[0] + '</span><span class="isi1"><span class="baris tebal" style="gap:6px">' + esc(s[1]) + (ada[s[0]] ? '<span title="Tersimpan di perangkat" style="color:var(--hijau)">' + ik('centang', 15) + '</span>' : '') + '</span><span class="mini redup">' + esc(s[3]) + ' · ' + s[4] + ' ayat · ' + TEMPAT(s) + '</span></span><span lang="ar" dir="rtl" style="font-family:Arab;font-size:23px">' + esc(s[2]) + '</span></a>'; }).join('') : '<div class="kosong kecil">Surah tidak ditemukan. Coba nomor atau artinya.</div>';
  }
  function TEMPAT(s) { return s[5] ? 'Madinah' : 'Mekah'; }
  function daftarTanda() { var p = LS.get('penanda', []); return p.length ? p.map(function (x) { return '<div class="baris" style="padding-right:8px"><a class="brs isi1" href="#/surah/' + x.s + '/' + x.a + '">' + ik('tandai', 20, 'utama') + '<span class="tebal">' + esc(x.nama) + ', ayat ' + x.a + '</span></a><button class="tik" data-a="hapusTanda" data-s="' + x.s + '" data-y="' + x.a + '" aria-label="Hapus penanda">' + ik('silang', 18) + '</button></div>'; }).join('') : '<div class="kosong kecil">' + ik('tanda', 28) + 'Belum ada penanda. Ketuk ikon penanda di samping ayat.</div>'; }
  B.rute.quran = {
    judul: "Al-Qur'an", nav: 'quran', data: ['surah'],
    gambar: function () {
      var t = LS.get('terakhir', null);
      return B.hero({ hantu: "QUR'AN", judul: "Al-Qur'an", sub: '114 surah, terjemahan Kemenag, tafsir, dan 6 pilihan qari', kembali: false }) + '<div class="wadah tumpuk" style="padding-top:16px"><label class="kotak-cari">' + ik('cari', 20) + '<span class="sr">Cari surah</span><input data-i="cariSurah" value="' + esc(Qs.q) + '" placeholder="Cari nama surah, arti, atau nomor" autocomplete="off"></label>' +
        (t ? '<a class="kartu naik baris tekan" href="#/surah/' + t.s + '/' + t.a + '"><span class="isi1"><span class="mini redup">Terakhir dibaca</span><br><span class="tebal">Lanjutkan ' + esc(t.nama) + ', ayat ' + t.a + '</span></span><span class="tik isi">' + ik('main', 19) + '</span></a>' : '') +
        '<div class="sempit-tab">' + B.segmen('tabQuran', [['surah', 'Surah'], ['tanda', 'Penanda']], Qs.tab, 'lunak') + '</div><div class="daftar kolom3" id="lsSurah">' + (Qs.tab === 'surah' ? daftarSurah() : daftarTanda()) + '</div><p class="mini redup">' + 'Surah bertanda centang bisa dibaca tanpa internet. Teks dan terjemahan: Kemenag melalui EQuran.id.</p></div>';
    },
    aksi: { cariSurah: function (el) { Qs.q = el.value; Qs.tab = 'surah'; $('#lsSurah').innerHTML = daftarSurah(); }, tabQuran: function (el) { Qs.tab = el.dataset.v; B.segar(); }, hapusTanda: function (el) { tandai(+el.dataset.s, +el.dataset.y); B.segar(); } }
  };
  /* ambil surah lebih dulu ketika jari menyentuh atau kursor mendekat */
  ['touchstart', 'mouseover', 'focusin'].forEach(function (ev) { document.addEventListener(ev, function (e) { var a = e.target.closest && e.target.closest('[data-siap]'); if (a && navigator.onLine) B.surah(a.dataset.siap).catch(function () { }); }, { passive: true }); });
  function adaTanda(s, a) { return LS.get('penanda', []).some(function (x) { return x.s === s && x.a === a; }); }
  function tandai(s, a, nama) { var p = LS.get('penanda', []), n = p.filter(function (x) { return !(x.s === s && x.a === a); }), on = n.length === p.length; if (on) n.unshift({ s: s, a: a, nama: nama }); LS.set('penanda', n); return on; }
  function pemutar() {
    var m = A.surah; if (!m || A.satu) return ''; return '<div class="batang"><i style="width:0"></i></div><div class="dlm baris"><span class="isi1"><span class="tebal kecil">' + esc(B.QARI[S.qari]) + '</span><br><span class="mini redup">' + esc(m.namaLatin) + ' · Ayat ' + A.ayat + '</span></span><button class="tik" data-a="auMundur" aria-label="Ayat sebelumnya">' + ik('mundur') + '</button><button class="tik isi" style="width:50px;height:50px" data-a="auTukar" aria-label="' + (A.main ? 'Jeda' : 'Putar') + '">' + ik(A.main ? 'jeda' : 'main') + '</button><button class="tik" data-a="auMaju" aria-label="Ayat berikutnya">' + ik('maju') + '</button><button class="tik' + (A.mode !== 'lanjut' ? ' on' : '') + '" data-a="auUlang" aria-label="Mode ulang: ' + A.mode + '">' + ik(A.mode === 'ayat' ? 'ulang1' : 'ulang') + '</button></div>';
  }
  function baca(s, w) {
    var nm = s.nomor, bs = B.P.iqra.tingkat[5].l[0].ar;
    return '<div class="lengket"><div class="wadah baris" style="min-height:62px">' + kembaliKe('quran') + '<span class="isi1"><span class="tebal">' + esc(s.namaLatin) + '</span><br><span class="mini redup">' + esc(s.arti) + ' · ' + s.ayat.length + ' ayat</span></span><button class="tik" data-a="putarSemua" aria-label="Putar surah">' + ik('main') + '</button><button class="tik putih kotak tebal" style="border:1px solid var(--garis)" data-a="aturBaca" aria-label="Pengaturan baca">Aa</button></div></div><div class="baca">' +
      (nm !== 1 && nm !== 9 ? '<div style="padding:16px 20px 4px">' + B.ar(bs, 'tengah') + '</div>' : '') + s.ayat.map(function (a) {
        return '<article class="ayat" id="a' + a.n + '" data-ay="' + a.n + '"><div class="baris antara"><span class="segi">' + a.n + '</span><span class="baris" style="gap:0"><button class="tik" data-a="putarAyat" data-n="' + a.n + '" aria-label="Putar ayat ' + a.n + '">' + ik('main', 19) + '</button><button class="tik' + (adaTanda(nm, a.n) ? ' on' : '') + '" data-a="tandaiAyat" data-n="' + a.n + '" aria-label="Penanda ayat ' + a.n + '">' + ik(adaTanda(nm, a.n) ? 'tandai' : 'tanda', 19) + '</button><button class="tik" data-a="salinAyat" data-n="' + a.n + '" aria-label="Salin atau bagikan ayat ' + a.n + '">' + ik('salin', 19) + '</button><button class="tik" data-a="tafsir" data-n="' + a.n + '" aria-label="Tafsir ayat ' + a.n + '">' + ik('tafsir', 19) + '</button></span></div>' + B.ar(a.ar) + '<p class="lat">' + esc(a.la) + '</p><p class="arti">' + esc(a.a) + '</p></article>';
      }).join('') + '<div class="wadah tumpuk" style="padding-top:20px;padding-bottom:120px"><div class="baris">' + (nm > 1 ? '<a class="tbl putih isi1" href="#/surah/' + (nm - 1) + '">' + ik('kiri', 18) + 'Sebelumnya</a>' : '') + (nm < 114 ? '<a class="tbl isi1" href="#/surah/' + (nm + 1) + '">Berikutnya' + ik('kanan', 18) + '</a>' : '') + '</div>' + '<div class="baris antara"><span class="mini redup">Sumber: Kemenag melalui EQuran.id</span><button class="baris mini redup" style="min-height:44px" data-a="lapor" data-jenis="Al-Quran" data-id="surah ' + nm + '">' + ik('lapor', 15) + 'Laporkan kesalahan</button></div></div></div><div id="pemutar" ' + (A.surah && !A.satu ? '' : 'hidden') + '>' + pemutar() + '</div>';
  }
  function tandaMain(gulung) {
    var s = +B.kini().p[0], p = $('#pemutar'); if (!p) return; p.hidden = !A.surah || !!A.satu; p.innerHTML = pemutar();
    $$('.ayat.on').forEach(function (x) { x.classList.remove('on'); var b = $('[data-a=putarAyat]', x); if (b) b.innerHTML = ik('main', 19); });
    if (A.surah && A.surah.nomor === s && !A.satu) { var e = $('#a' + A.ayat); if (e) { e.classList.add('on'); $('[data-a=putarAyat]', e).innerHTML = ik(A.main ? 'jeda' : 'main', 19); if (gulung && A.ayat !== tandaMain.l) { tandaMain.l = A.ayat; e.scrollIntoView({ block: 'start', behavior: 'auto' }); } } }
  }
  var simpanBaca = B.tunda(function () {
    if (B.kini().nama !== 'surah') return; var L = $$('.ayat'), s = B.surahAda(+B.kini().p[0]); if (!s) return;
    for (var i = 0; i < L.length; i++) if (L[i].getBoundingClientRect().bottom > 150) { LS.set('terakhir', { s: s.nomor, a: +L[i].dataset.ay, nama: s.namaLatin }); return; }
  }, 500);
  B.rute.surah = {
    judul: function (p) { return (B.P.surah.isi[p[0] - 1] || [])[1] || 'Surah'; }, nav: 'quran', data: ['surah', 'iqra'], polos: true, baca: true,
    gambar: function (p) {
      var n = +p[0], s = B.surahAda(n); if (!(n >= 1 && n <= 114)) { B.ke('quran', true); return false; } if (s) return baca(s);
      var m = B.P.surah.isi[n - 1]; return '<div class="lengket"><div class="wadah baris" style="min-height:62px">' + kembaliKe('quran') + '<span class="isi1"><span class="tebal">' + esc(m[1]) + '</span><br><span class="mini redup">' + esc(m[3]) + ' · ' + m[4] + ' ayat</span></span></div></div><div class="wadah tumpuk" id="tungguSurah" style="padding-top:18px"><div class="rangka" style="height:130px"></div><div class="rangka" style="height:130px"></div><div class="rangka" style="height:130px"></div></div>';
    },
    pasang: function (p) {
      var n = +p[0]; if (!B.surahAda(n)) { B.surah(n).then(function () { if (B.kini().nama === 'surah' && +B.kini().p[0] === n) B.segar(); }, function () { var t = $('#tungguSurah'); if (t) t.outerHTML = B.gagal('Surah ini belum tersimpan di perangkat. Sambungkan internet, lalu coba lagi. Surah yang pernah dibuka tetap bisa dibaca tanpa internet.'); }); return; }
      if (p[1]) { var e = $('#a' + p[1]); if (e) e.scrollIntoView({ block: 'start' }); history.replaceState(history.state, '', '#/surah/' + n); p.length = 1; }
      A.dengar(function () { tandaMain(true); }); tandaMain(false); window.addEventListener('scroll', simpanBaca, { passive: true }); simpanBaca(); if (n < 114 && navigator.onLine) setTimeout(function () { B.surah(n + 1).catch(function () { }); }, 2500);
    },
    tutup: function () { window.removeEventListener('scroll', simpanBaca); },
    aksi: {
      putarAyat: function (el) { var n = +el.dataset.n, s = B.surahAda(+B.kini().p[0]); if (A.surah && A.surah.nomor === s.nomor && A.ayat === n && !A.satu) A.tukar(); else { tandaMain.l = n; A.putar(s, n); } }, putarSemua: function () { tandaMain.l = 0; A.putar(B.surahAda(+B.kini().p[0]), 1); }, auTukar: function () { A.tukar(); }, auMundur: function () { A.putar(A.surah, Math.max(1, A.ayat - 1)); }, auMaju: function () { A.putar(A.surah, Math.min(A.surah.ayat.length, A.ayat + 1)); },
      auUlang: function () { A.mode = { lanjut: 'ayat', ayat: 'surah', surah: 'lanjut' }[A.mode]; B.toast({ lanjut: 'Lanjut otomatis', ayat: 'Mengulang ayat ini', surah: 'Mengulang surah ini' }[A.mode]); tandaMain(); },
      tandaiAyat: function (el) { var s = B.surahAda(+B.kini().p[0]), on = tandai(s.nomor, +el.dataset.n, s.namaLatin); el.classList.toggle('on', on); el.innerHTML = ik(on ? 'tandai' : 'tanda', 19); B.toast(on ? 'Penanda disimpan' : 'Penanda dihapus'); },
      salinAyat: function (el) { var s = B.surahAda(+B.kini().p[0]), a = s.ayat[el.dataset.n - 1]; var t = a.ar + '\n\n' + a.a + '\n\n(QS. ' + s.namaLatin + ' [' + s.nomor + ']: ' + a.n + ')'; B.lembar('Ayat ' + a.n, '<div class="tumpuk rapat"><button class="tbl" data-a="salinTeks" data-teks="' + esc(t) + '" data-pesan="Ayat tersalin">' + ik('salin', 18) + 'Salin ayat</button><button class="tbl putih" id="bgAyat">' + ik('bagi', 18) + 'Bagikan</button></div>'); $('#bgAyat').onclick = function () { B.bagi('QS. ' + s.namaLatin, t); }; },
      tafsir: function (el) {
        var n = +B.kini().p[0], a = +el.dataset.n; B.lembar('Tafsir ayat ' + a, '<div id="tfs"><div class="rangka" style="height:160px"></div></div>');
        B.IDB.get('tafsir_' + n).then(function (t) { return t || fetch((B.publik.api_quran || 'https://equran.id/api/v2') + '/tafsir/' + n).then(function (r) { return r.json(); }).then(function (d) { var o = d.data.tafsir.map(function (x) { return x.teks; }); B.IDB.set('tafsir_' + n, o); return o; }); }).then(function (t) { var e = $('#tfs'); if (e) e.innerHTML = '<div class="arti" style="white-space:pre-line">' + esc(t[a - 1]) + '</div><p class="sumber" style="margin-top:14px">Tafsir Kemenag melalui EQuran.id</p>'; }).catch(function () { var e = $('#tfs'); if (e) e.innerHTML = '<p>Tafsir surah ini belum tersimpan. Sambungkan internet, lalu coba lagi.</p>'; });
      }
    }
  };
  B.aksi.aturBaca = function () {
    var cth = B.P.iqra ? B.P.iqra.tingkat[5].l[0] : null;
    B.lembar('Pengaturan baca', '<div class="tumpuk"><label class="isian"><span>Ukuran huruf Arab</span><input type="range" min="0" max="4" value="' + S.arab + '" data-i="ukArab"></label>' + (cth ? '<div style="background:var(--latar);padding:6px 14px;border:1px solid var(--garis)">' + B.ar(cth.ar) + '</div>' : '') + '<label class="isian"><span>Ukuran huruf Latin</span><input type="range" min="0" max="3" value="' + S.latin + '" data-i="ukLatin"></label><div class="daftar">' + saklar('tLatin', 'Tampilkan Latin') + saklar('tArti', 'Tampilkan terjemahan') + saklar('lanjut', 'Lanjut ke ayat berikutnya') + '</div><div><span class="label">Pilih qari</span><div class="daftar" style="margin-top:8px" role="radiogroup">' + Object.keys(B.QARI).map(function (k) { return '<button class="brs" role="radio" aria-checked="' + (S.qari === k) + '" data-a="pilihQari" data-v="' + k + '"><span class="isi1">' + B.QARI[k] + '</span><span class="radio"></span></button>'; }).join('') + '</div></div><button class="tbl" data-a="tutupLembar">Selesai</button></div>');
  };
  function saklar(k, t) { return '<button class="brs" role="checkbox" aria-checked="' + !!S[k] + '" data-a="saklar" data-v="' + k + '"><span class="isi1">' + t + '</span><span class="cek">' + ik('cek', 17) + '</span></button>'; } B.saklar = saklar;
  B.aksi.saklar = function (el) { var o = {}; o[el.dataset.v] = !S[el.dataset.v]; B.atur(o, true); el.setAttribute('aria-checked', !!S[el.dataset.v]); };
  B.aksi.ukArab = function (el) { B.atur({ arab: +el.value }, true); }; B.aksi.ukLatin = function (el) { B.atur({ latin: +el.value }, true); };
  B.aksi.pilihQari = function (el) { B.atur({ qari: el.dataset.v }, true); $$('[data-a=pilihQari]').forEach(function (x) { x.setAttribute('aria-checked', x === el); }); if (A.main && A.surah && !A.satu) A.putar(A.surah, A.ayat); };

  /* ================= Susun Kalam ================= */
  var P0 = { s: 1, a: 1, b: 7 }, G = null;
  function skor() { return LS.get('susun', { poin: 0, hari: {} }); }
  function sering() { var o = LS.get('susunsalah', {}); return Object.keys(o).map(function (k) { var x = k.split(':'); return { s: +x[0], a: +x[1], c: o[k] }; }).sort(function (x, y) { return y.c - x.c; }).slice(0, 10); }
  function opsiAngka(a, b, v) { var o = ''; for (var i = a; i <= b; i++) o += '<option' + (i === v ? ' selected' : '') + '>' + i + '</option>'; return o; }
  B.rute.susun = {
    judul: 'Susun Kalam', nav: 'belajar', data: ['surah'],
    gambar: function () {
      var k = skor(), rh = I.rangkaian(k.hari, B.W.n), sn = B.W.n - (I.tgl(B.W.n).w + 6) % 7, sr = sering(), m = B.P.surah.isi[P0.s - 1];
      return B.hero({ hantu: 'SUSUN', judul: 'Susun Kalam', sub: 'Dengarkan ayatnya, lalu susun potongannya dari kanan ke kiri', kembali: 'belajar' }) + '<div class="wadah tumpuk sempit" style="padding-top:16px"><div class="kartu"><div class="baris antara"><span><span class="tebal" style="font-size:18px">' + (rh ? rh + ' hari berturut-turut' : 'Mulai rangkaian hari ini') + '</span><br><span class="kecil redup">Terus berlatih setiap hari</span></span><span class="cip utama">' + k.poin + ' poin</span></div><div style="display:grid;grid-template-columns:repeat(7,1fr);margin-top:14px;padding-top:14px;border-top:1px solid var(--garis)">' + ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (h, i) { var on = k.hari[I.iso(sn + i)]; return '<span class="tengah mini' + (sn + i === B.W.n ? ' tebal' : '') + '"><span class="nomor" style="width:28px;height:28px;margin:0 auto 4px;' + (on ? 'background:var(--utama);color:var(--diutama)' : '') + '">' + (on ? ik('cek', 15) : '') + '</span>' + h + '</span>'; }).join('') + '</div></div>' +
        '<div class="kartu tumpuk"><label class="isian"><span>Pilih surah</span><select data-c="skSurah">' + B.P.surah.isi.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === P0.s ? ' selected' : '') + '>' + s[0] + '. ' + esc(s[1]) + ' (' + s[4] + ' ayat)</option>'; }).join('') + '</select></label><div class="kisi"><label class="isian"><span>Dari ayat</span><select data-c="skA">' + opsiAngka(1, m[4], P0.a) + '</select></label><label class="isian"><span>Sampai ayat</span><select data-c="skB">' + opsiAngka(P0.a, m[4], P0.b) + '</select></label></div></div>' +
        (sr.length ? '<button class="kartu naik baris tekan" data-a="skSalah"><span class="gb w-peach" style="width:46px;height:46px;display:grid;place-items:center">' + ik('balik') + '</span><span class="isi1"><span class="tebal">Ulang ayat yang sering salah (' + sr.length + ')</span><br><span class="kecil redup">Latihan khusus ayat yang perlu diulang</span></span>' + ik('kanan') + '</button>' : '') + '<button class="tbl penuh" data-a="skMulai">Mulai menyusun</button></div>';
    },
    aksi: {
      skSurah: function (el) { P0.s = +el.value; P0.a = 1; P0.b = Math.min(7, B.P.surah.isi[P0.s - 1][4]); B.segar(); }, skA: function (el) { P0.a = +el.value; if (P0.b < P0.a) P0.b = Math.min(P0.a + 6, B.P.surah.isi[P0.s - 1][4]); B.segar(); }, skB: function (el) { P0.b = +el.value; },
      skMulai: function () { var L = []; for (var i = P0.a; i <= P0.b; i++) L.push({ s: P0.s, a: i }); mulaiSusun(L, B.P.surah.isi[P0.s - 1][1]); }, skSalah: function () { mulaiSusun(sering(), 'Ulangan'); }
    }
  };
  function mulaiSusun(L, judul) {
    var sr = {}; L.forEach(function (x) { sr[x.s] = 1; }); B.toast('Menyiapkan ayat…', null, null, 8000);
    Promise.all(Object.keys(sr).map(B.surah)).then(function () { var t = $('#toast'); if (t) t.remove(); G = { L: L, judul: judul, i: 0, poin: 0, tepat: 0, ulang: 0 }; siapAyat(); B.ke('susun-main'); }, function () { B.toast('Surah ini belum tersimpan. Sambungkan internet sebentar.'); });
  }
  function siapAyat() { var x = G.L[G.i], s = B.surahAda(x.s), a = s.ayat[x.a - 1]; G.surah = s; G.ay = a; G.kunci = I.pecahAyat(a.ar); G.kep = I.acakBeda(G.kunci).map(function (t, i) { return { id: i, t: t }; }); G.jwb = []; G.coba = 0; G.pet = 0; G.cek = null; G.beres = false; }
  function keping(k, i, di) { var c = di === 'j' && G.cek ? (G.cek[i] ? ' benar' : ' salah') : ''; return '<button class="keping' + c + (G.tunjuk === k.id ? ' hint' : '') + '" lang="ar" data-k="' + k.id + '" data-di="' + di + '">' + B.teksArab(k.t) + (c ? ik(G.cek[i] ? 'cek' : 'silang', 16) : '') + '</button>'; }
  function gbrSusun() {
    var pool = G.kep.filter(function (k) { return G.jwb.indexOf(k) < 0; });
    $('#sk').innerHTML = '<p class="kecil redup">Susun dari kanan ke kiri:</p><div class="susunan" id="skJ">' + G.jwb.map(function (k, i) { return keping(k, i, 'j'); }).join('') + '</div>' +
      (G.beres ? '<div class="kartu" style="background:var(--latarhijau);border-color:var(--hijau)"><p class="baris tebal" style="color:var(--hijauteks)">' + ik('centang', 20) + 'Benar, +' + G.nilai + ' poin</p><p class="arti" style="margin-top:6px">' + esc(G.ay.a) + '</p></div>' : '<p class="kecil redup">' + (pool.length ? 'Ketuk atau seret potongan:' : 'Semua potongan sudah dipakai. Tekan Cek susunan.') + '</p><div class="kolam" id="skP">' + pool.map(function (k) { return keping(k, 0, 'p'); }).join('') + '</div>');
    $('#skBwh').innerHTML = G.beres ? '<button class="tbl penuh" data-a="skLanjut">' + (G.i + 1 < G.L.length ? 'Ayat berikutnya' : 'Lihat hasil') + '</button>' : '<button class="tbl lunak kecil2" data-a="skPetunjuk">' + ik('ilmu', 17) + 'Petunjuk</button><button class="tbl putih kecil2" data-a="skUlangi">Ulangi</button><button class="tbl isi1" data-a="skCek"' + (pool.length ? ' disabled' : '') + '>Cek susunan</button>';
  }
  B.rute['susun-main'] = {
    judul: 'Menyusun ayat', nav: 'belajar', polos: true, kunci: true, baca: true,
    gambar: function () {
      if (!G) { B.ke('susun', true); return false; }
      return '<div class="langkahpenuh sempit"><div class="baris antara"><button class="tik lunak" data-a="skKeluar" aria-label="Keluar">' + ik('silang') + '</button><span class="tebal">Ayat ' + (G.i + 1) + ' dari ' + G.L.length + '</span><span class="cip utama">' + esc(G.surah.namaLatin) + ': ' + G.ay.n + '</span></div><div style="margin:12px 0 18px">' + B.progres((G.i + (G.beres ? 1 : 0)) / G.L.length * 100) + '</div><div class="tengah" style="margin-bottom:14px"><button class="tbl putih" data-a="skDengar">' + ik('suara', 19) + 'Dengarkan ayat</button></div><div class="tumpuk rapat" id="sk" style="flex:1;align-content:start"></div><div class="baris" id="skBwh" style="padding-top:16px"></div></div>';
    },
    pasang: function () { gbrSusun(); seret(); }, tutup: function () { A.henti(); },
    aksi: {
      skKeluar: function () { B.tanya('Keluar dari latihan?', '<p>Poin yang sudah didapat tetap tersimpan.</p>', 'Keluar', function () { B.ke('susun', true); }); }, skDengar: function () { A.url(G.ay.audio[S.qari] || G.ay.audio['05']); },
      skUlangi: function () { G.jwb = []; G.cek = null; gbrSusun(); },
      skPetunjuk: function () {                                   // potongan benar berikutnya diletakkan ke tempatnya
        var i = 0; while (i < G.jwb.length && G.jwb[i].t === G.kunci[i]) i++; if (i >= G.kunci.length) return; G.pet++; G.jwb = G.jwb.slice(0, i); G.cek = null; var k = G.kep.find(function (x) { return G.jwb.indexOf(x) < 0 && x.t === G.kunci[i]; }); G.jwb.push(k); G.tunjuk = k.id; gbrSusun(); G.tunjuk = null;
      },
      skCek: function () {
        G.coba++; G.cek = I.cekSusunan(G.jwb.map(function (k) { return k.t; }), G.kunci); var ok = G.cek.every(Boolean), id = G.surah.nomor + ':' + G.ay.n, sl = LS.get('susunsalah', {});
        if (!ok) { sl[id] = (sl[id] || 0) + 1; LS.set('susunsalah', sl); B.toast('Belum tepat. Perbaiki potongan yang bertanda silang.'); return gbrSusun(); }
        G.beres = true; G.nilai = I.nilaiAyat(G.coba, G.pet); G.poin += G.nilai; if (G.coba === 1 && !G.pet) { G.tepat++; if (sl[id]) { if (--sl[id] < 1) delete sl[id]; LS.set('susunsalah', sl); } } else G.ulang++;
        var k = skor(); k.poin += G.nilai; k.hari[I.iso(B.W.n)] = 1; LS.set('susun', k); gbrSusun();
      },
      skLanjut: function () { if (G.i + 1 < G.L.length) { G.i++; siapAyat(); B.segar(); window.scrollTo(0, 0); } else B.ke('susun-hasil', true); }
    }
  };
  function pindah(k, ke, posisi) { var i = G.jwb.indexOf(k); if (G.cek) { G.jwb = G.jwb.filter(function (x, j) { return G.cek[j] || x === k; }); G.cek = null; i = G.jwb.indexOf(k); } if (i >= 0) { G.jwb.splice(i, 1); if (posisi > i) posisi--; } if (ke === 'j') G.jwb.splice(posisi == null ? G.jwb.length : posisi, 0, k); gbrSusun(); }
  function seret() {
    var w = $('#sk'), d = null;
    w.addEventListener('pointerdown', function (e) { var el = e.target.closest('.keping'); if (!el || G.beres) return; d = { k: G.kep[G.kep.findIndex(function (x) { return x.id === +el.dataset.k; })], di: el.dataset.di, el: el, x: e.clientX, y: e.clientY }; try { el.setPointerCapture(e.pointerId); } catch (x) { } });
    w.addEventListener('pointermove', function (e) { if (!d) return; if (!d.h && Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 9) { var r = d.el.getBoundingClientRect(); d.h = d.el.cloneNode(true); d.h.classList.add('seret'); d.dx = d.x - r.left; d.dy = d.y - r.top; document.body.appendChild(d.h); d.el.style.opacity = .3; } if (d.h) { d.h.style.left = e.clientX - d.dx + 'px'; d.h.style.top = e.clientY - d.dy + 'px'; e.preventDefault(); } });
    function lepas(e) {
      if (!d) return; var x = d; d = null; if (!x.h) { if (e.type === 'pointerup') pindah(x.k, x.di === 'j' ? 'p' : 'j'); return; } x.h.remove(); var J = $('#skJ').getBoundingClientRect(), ds = e.clientY < J.bottom + 26 && e.clientY > J.top - 40;
      if (!ds) return pindah(x.k, 'p'); var ps = 0; $$('#skJ .keping').forEach(function (b, i) { var r = b.getBoundingClientRect(); if (e.clientY > r.bottom || (e.clientY > r.top - 4 && e.clientX < r.left + r.width / 2)) ps = i + 1; }); pindah(x.k, 'j', ps);
    }
    w.addEventListener('pointerup', lepas); w.addEventListener('pointercancel', lepas); w.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var el = e.target.closest('.keping'); if (!el || G.beres) return; e.preventDefault(); pindah(G.kep.find(function (x) { return x.id === +el.dataset.k; }), el.dataset.di === 'j' ? 'p' : 'j'); });
  }
  B.rute['susun-hasil'] = {
    judul: 'Hasil Susun Kalam', nav: 'belajar', data: ['surah'],
    gambar: function () {
      if (!G) { B.ke('susun', true); return false; } var k = skor(), n = G.L[G.L.length - 1].s;
      return B.hero({ jenis: 'mint', hantu: 'SELESAI', judul: 'Alhamdulillah, selesai', sub: G.judul + ' · ' + G.L.length + ' ayat', kembali: 'susun' }) + '<div class="wadah tumpuk sempit" style="padding-top:16px"><div class="kartu naik tengah"><p class="mini redup tebal">SKOR SESI INI</p><p class="utama" style="font-size:52px;font-weight:300">' + G.poin + ' poin</p></div><div class="daftar"><div class="brs">' + ik('centang', 21, 'utama') + '<span class="isi1">Benar pertama kali</span><b>' + G.tepat + '</b></div><div class="brs">' + ik('balik', 21, 'utama') + '<span class="isi1">Perlu diulang</span><b>' + G.ulang + '</b></div><div class="brs">' + ik('api', 21, 'utama') + '<span class="isi1">Rangkaian hari</span><b class="utama">' + I.rangkaian(k.hari, B.W.n) + ' hari berturut-turut</b></div></div>' + (n < 114 && G.judul !== 'Ulangan' ? '<button class="tbl penuh" data-a="skBerikut" data-n="' + (n + 1) + '">Lanjut surah berikutnya</button>' : '') + '<button class="tbl putih penuh" data-a="skLagi">Ulangi latihan ini</button></div>';
    },
    aksi: { skBerikut: function (el) { P0.s = +el.dataset.n; P0.a = 1; P0.b = Math.min(7, B.P.surah.isi[P0.s - 1][4]); B.ke('susun', true); }, skLagi: function () { mulaiSusun(G.L, G.judul); } }
  };

  /* ================= Iqra & Tajwid ================= */
  var Hj = 'ب';
  function suaraArab() { try { return speechSynthesis.getVoices().find(function (v) { return /^ar/i.test(v.lang); }); } catch (e) { return null; } }
  try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = function () { }; } catch (e) { }
  function ucap(t) { var v = suaraArab(); if (!v) return B.toast('Perangkat ini belum punya suara Arab. Dengarkan contoh dari guru atau buka tingkat 6.'); var u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = .7; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  function ayatIni(q) { B.surah(q[0]).then(function (s) { A.url(s.ayat[q[1] - 1].audio[S.qari]); }, function () { B.toast('Suara ayat membutuhkan internet.'); }); }
  function kemajuan(t) { return LS.get('iqra', {})[t] || {}; }
  B.rute.iqra = {
    judul: 'Iqra & Tajwid', nav: 'belajar', data: ['iqra'],
    gambar: function (p) {
      var t = p[0] || 'huruf', D = B.P.iqra, h = '';
      if (t === 'latihan' && p[1]) return tingkat(+p[1]);
      if (t === 'huruf') { var x = D.huruf.find(function (z) { return z.h === Hj; }); h = '<div class="dua-satu tumpuk"><div><div class="baris antara" style="margin-bottom:12px"><h2>Huruf hijaiyah</h2><span class="mini redup">Dibaca dari kanan</span></div><div class="hija">' + D.huruf.map(function (z) { return '<button data-a="ketukHuruf" data-h="' + z.h + '" aria-pressed="' + (z.h === Hj) + '" aria-label="' + z.n + '"><span lang="ar">' + z.h + '</span>' + z.n + '</button>'; }).join('') + '</div></div><div class="kartu baris" id="dtHuruf" style="gap:18px">' + detailHuruf(x) + '</div></div>'; }
      if (t === 'latihan') h = '<h2>Latihan membaca</h2><p class="kecil redup" style="margin:2px 0 14px">Semua tingkat terbuka. Mulai dari yang paling mudah.</p><div class="kolom2 tumpuk rapat">' + D.tingkat.map(function (g) { var k = kemajuan(g.id), n = Object.keys(k).length, s = n >= g.l.length; return '<a class="kartu naik tekan" style="display:block" href="#/iqra/latihan/' + g.id + '"><span class="baris" style="gap:16px"><span class="utama" style="font-size:34px;font-weight:300;width:26px">' + g.id + '</span><span class="isi1 tebal">' + esc(g.n) + '</span><span class="cip ' + (s ? 'hijau' : '') + '">' + (s ? 'Selesai' : n ? 'Sedang dipelajari' : 'Belum mulai') + '</span></span><span style="display:block;margin-top:12px">' + B.progres(n / g.l.length * 100, s ? 'hijau' : '') + '</span></a>'; }).join('') + '</div>';
      if (t === 'tajwid') h = '<div class="baris antara" style="margin-bottom:12px"><h2>Hukum tajwid</h2><button class="tbl kecil2" data-a="kuisTajwid">Kuis tajwid</button></div><div class="kolom2 tumpuk rapat">' + D.tajwid.map(function (g, i) { return '<details class="lipatan"' + (i === 0 ? ' open' : '') + '><summary>' + esc(g.n) + ik('bawah', 20) + '</summary><div class="tumpuk rapat"><p class="kecil redup">' + esc(g.k) + '</p>' + g.d.map(function (x) { return '<div style="background:var(--lembut);padding:12px 14px"><p class="tebal">' + esc(x.n) + '</p><p class="kecil">' + esc(x.i) + '</p>' + (x.c ? '<div class="baris antara" style="margin-top:4px"><button class="tik isi" data-a="ayatTajwid" data-q="' + x.c.q.join(':') + '" aria-label="Dengarkan ' + esc(x.c.s) + '">' + ik('main', 18) + '</button><span class="isi1">' + B.ar(x.c.ar, 'sedang') + '</span></div><p class="mini redup" style="text-align:right">QS. ' + esc(x.c.s) + '</p>' : '') + '</div>'; }).join('') + '</div></details>'; }).join('') + '</div>';
      return B.hero({ hantu: 'IQRA', judul: 'Iqra & Tajwid', kembali: 'belajar', bawah: B.segmen('tabIqra', [['huruf', 'Huruf'], ['latihan', 'Latihan'], ['tajwid', 'Tajwid']], t) }) + '<div class="wadah" style="padding-top:18px">' + h + '<div class="bagian">' + B.statusTinjau(D, 'Iqra dan Tajwid', t) + '</div></div>';
    },
    pasang: function (p) { if (p[1]) { var g = B.P.iqra.tingkat[p[1] - 1]; if (g) return; } }, tutup: function () { A.henti(); try { speechSynthesis.cancel(); } catch (e) { } },
    aksi: {
      tabIqra: function (el) { B.ke('iqra/' + el.dataset.v, true); },
      ketukHuruf: function (el) { Hj = el.dataset.h; $$('.hija button').forEach(function (b) { b.setAttribute('aria-pressed', b === el); }); var x = B.P.iqra.huruf.find(function (z) { return z.h === Hj; }); $('#dtHuruf').innerHTML = detailHuruf(x); A.url('./audio/huruf/' + x.f + '.mp3'); }, putarHuruf: function () { var x = B.P.iqra.huruf.find(function (z) { return z.h === Hj; }); A.url(x.u || './audio/huruf/' + x.f + '.mp3'); },
      ayatTajwid: function (el) { ayatIni(el.dataset.q.split(':').map(Number)); }, kuisTajwid: function () { mulaiKuis('tajwid'); },
      latihUcap: function (el) { var g = B.P.iqra.tingkat[B.kini().p[1] - 1], x = g.l[+el.dataset.n]; if (x.q) ayatIni(x.q); else ucap(x.ar); B.rute.iqra.aksi.latihCek(el, 0, true); },
      latihCek: function (el, e, paksa) { var t = +B.kini().p[1], g = B.P.iqra.tingkat[t - 1], o = LS.get('iqra', {}), k = o[t] || (o[t] = {}), n = +el.dataset.n; if (k[n] && !paksa) delete k[n]; else k[n] = 1; LS.set('iqra', o); var c = $('#lt' + n + ' [role=checkbox]'); c.setAttribute('aria-checked', !!k[n]); $('#ltPr').innerHTML = B.progres(Object.keys(k).length / g.l.length * 100, Object.keys(k).length >= g.l.length ? 'hijau' : ''); if (Object.keys(k).length >= g.l.length && !g._ucap) { g._ucap = 1; B.toast('Tingkat ' + t + ' selesai'); } },
      latihLatin: function (el) { var on = el.getAttribute('aria-checked') !== 'true'; el.setAttribute('aria-checked', on); $('#ltDaftar').classList.toggle('sembunyi-latin', !on); }
    }
  };
  function detailHuruf(x) { return '<span class="w-lilac" lang="ar" style="font-family:Arab;font-size:66px;line-height:1.5;width:104px;height:104px;display:grid;place-items:center;flex:none">' + x.h + '</span><span class="isi1"><span class="tebal" style="font-size:19px">Huruf ' + esc(x.n) + '</span><br><span class="kecil redup">' + esc(x.m) + '</span><br><button class="tbl kecil2" style="margin-top:10px" data-a="putarHuruf">' + ik('main', 16) + 'Dengarkan</button><span class="mini redup" style="display:block;margin-top:8px">Nama huruf dibacakan gaya Arab, misalnya "ba-un" untuk Ba.</span></span>'; }
  function tingkat(t) {
    var g = B.P.iqra.tingkat[t - 1]; if (!g) { B.ke('iqra/latihan', true); return false; } var k = kemajuan(t), n = Object.keys(k).length;
    return B.hero({ hantu: 'TINGKAT ' + t, judul: g.n, sub: g.k, kembali: 'iqra/latihan' }) + '<div class="wadah tumpuk" style="padding-top:16px"><div class="catat">' + esc(g.p) + '</div><div id="ltPr">' + B.progres(n / g.l.length * 100, n >= g.l.length ? 'hijau' : '') + '</div><div class="daftar"><button class="brs" role="checkbox" aria-checked="true" data-a="latihLatin"><span class="isi1">Tampilkan bacaan Latin</span><span class="cek">' + ik('cek', 17) + '</span></button></div><div class="kolom2 tumpuk rapat" id="ltDaftar">' + g.l.map(function (x, i) { return '<div class="kartu baris" id="lt' + i + '"><button class="tik isi" data-a="latihUcap" data-n="' + i + '" aria-label="Dengarkan">' + ik('suara', 19) + '</button><span class="isi1">' + B.ar(x.ar, t === 6 ? '' : 'besar') + '<p class="lat" style="text-align:right">' + esc(x.la) + '</p>' + (x.s ? '<p class="mini redup" style="text-align:right">' + esc(x.s) + '</p>' : '') + '</span><button role="checkbox" class="tik" aria-checked="' + !!k[i] + '" data-a="latihCek" data-n="' + i + '" aria-label="Sudah lancar"><span class="cek">' + ik('cek', 17) + '</span></button></div>'; }).join('') + '</div><div class="baris">' + (t > 1 ? '<a class="tbl putih isi1" href="#/iqra/latihan/' + (t - 1) + '">Tingkat ' + (t - 1) + '</a>' : '') + (t < 6 ? '<a class="tbl isi1" href="#/iqra/latihan/' + (t + 1) + '">Tingkat ' + (t + 1) + '</a>' : '<button class="tbl isi1" data-a="kuisTajwid">Coba kuis tajwid</button>') + '</div>' + B.statusTinjau(B.P.iqra, 'Iqra', 'tingkat ' + t) + '</div>';
  }

  /* ================= Kuis Hadits & Tajwid ================= */
  var K = null, Tm = 'Semua';
  function riwayat(j) { return LS.get('kuis', []).filter(function (x) { return (x.j || 'hadits') === (j || 'hadits'); }); }
  function mulaiKuis(j) {
    var bank = B.P.kuis[j].filter(function (s) { return j === 'tajwid' || Tm === 'Semua' || s.t === Tm; }), lalu = LS.get('kuislalu_' + j, []);
    var L = I.pilihSoal(bank, 10, lalu).map(function (s) { var o = I.acak([0, 1, 2, 3]); return { s: s, o: o, kunci: o.indexOf(0), jwb: null }; }); K = { j: j, L: L, i: 0, pilih: null }; LS.set('kuislalu_' + j, L.map(function (x) { return x.s.id; })); B.ke('kuis-main');
  }
  B.rute.kuis = {
    judul: 'Kuis Hadits', nav: 'belajar', data: ['kuis'],
    gambar: function () {
      var tm = ['Semua']; B.P.kuis.hadits.forEach(function (s) { if (tm.indexOf(s.t) < 0) tm.push(s.t); }); var r = riwayat();
      return B.hero({ hantu: 'KUIS', judul: 'Kuis Hadits', sub: 'Sepuluh soal setiap sesi. Jawaban yang keliru dibahas, bukan dihakimi.', kembali: 'belajar' }) + '<div class="wadah tumpuk sempit" style="padding-top:16px"><div><p class="label" style="margin-bottom:8px">Tema soal</p><div class="baris lipat" style="gap:8px">' + tm.map(function (t) { return '<button class="saring" aria-pressed="' + (t === Tm) + '" data-a="temaKuis" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div><button class="tbl penuh" data-a="mulaiKuis">Mulai sesi</button>' + (r.length ? grafik(r) : '<div class="kosong kartu">' + ik('kuis', 30) + 'Belum ada riwayat. Sesi pertama Anda akan tercatat di sini.</div>') + '</div>';
    },
    aksi: { temaKuis: function (el) { Tm = el.dataset.v; B.segar(); }, mulaiKuis: function () { mulaiKuis('hadits'); } }
  };
  function grafik(r) { return '<div class="kartu"><h3 style="margin-bottom:12px">Riwayat ' + Math.min(10, r.length) + ' sesi terakhir</h3><div class="tumpuk rapat">' + r.slice(0, 10).map(function (x) { return '<div class="baris kecil"><span style="width:76px">' + I.teksMasehi(x.n, true).replace(/ \d{4}$/, '').replace(/([A-Z][a-z]{2})[a-z]+/, '$1') + '</span><span class="isi1">' + B.progres(x.b / x.d * 100) + '</span><b class="angka">' + x.b + '/' + x.d + '</b></div>'; }).join('') + '</div></div>'; }
  B.rute['kuis-main'] = {
    judul: 'Kuis', nav: 'belajar', polos: true, kunci: true, baca: true,
    gambar: function () {
      if (!K) { B.ke('kuis', true); return false; } var x = K.L[K.i], s = x.s, jw = x.jwb != null;
      return '<div class="langkahpenuh sempit"><div class="baris antara"><button class="tik" data-a="keluarKuis" aria-label="Keluar">' + ik('silang') + '</button><span class="tebal">Soal ' + (K.i + 1) + ' dari ' + K.L.length + '</span><span style="width:44px"></span></div><div class="ruas" style="margin:10px 0 20px">' + K.L.map(function (_, i) { return '<i class="' + (i <= K.i ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="tumpuk" style="flex:1;align-content:start"><span><span class="cip utama">' + esc(s.t) + '</span></span><h2>' + esc(s.q) + '</h2><div class="tumpuk rapat">' + x.o.map(function (o, i) { var c = jw ? (i === x.kunci ? ' benar' : i === x.jwb ? ' salah' : ' redam') : ''; return '<button class="opsi' + c + '" ' + (jw ? 'disabled' : 'data-a="pilihOpsi" data-n="' + i + '" aria-pressed="' + (K.pilih === i) + '"') + '><span class="h">' + 'ABCD'[i] + '</span><span class="isi1">' + esc(s.o[o]) + '</span>' + (jw && i === x.kunci ? ik('cek', 21) : jw && i === x.jwb ? ik('silang', 21) : '') + '</button>'; }).join('') + '</div>' +
        (jw ? '<div class="kartu"><h3 class="baris">' + ik('tafsir', 19, 'utama') + (x.jwb === x.kunci ? 'Benar. ' : '') + 'Pembahasan</h3><p style="margin-top:8px">' + esc(s.b) + '</p>' + (s.k ? '<div class="enam" style="margin-top:14px"><div style="display:block"><span class="mini redup">Kitab</span><br><b>' + esc(s.k) + '</b></div><div style="display:block"><span class="mini redup">Nomor</span><br><b>' + esc(s.n) + '</b></div><div style="display:block"><span class="mini redup">Derajat</span><br><b style="color:var(--hijauteks)">' + esc(s.d) + '</b></div></div>' : '') + '</div>' + B.statusTinjau(s, 'Kuis', s.id) : '') + '</div><div style="padding-top:18px">' + (jw ? '<button class="tbl penuh" data-a="soalLanjut">' + (K.i + 1 < K.L.length ? 'Soal berikutnya' : 'Lihat hasil') + '</button>' : '<button class="tbl penuh" data-a="jawabSoal"' + (K.pilih == null ? ' disabled' : '') + '>Jawab</button>') + '</div></div>';
    },
    aksi: {
      pilihOpsi: function (el) { K.pilih = +el.dataset.n; B.$$('.opsi').forEach(function (b) { b.setAttribute('aria-pressed', b === el); }); $('[data-a=jawabSoal]').disabled = false; }, jawabSoal: function () { K.L[K.i].jwb = K.pilih; B.segar(); }, keluarKuis: function () { B.tanya('Keluar dari kuis?', '<p>Sesi ini belum selesai dan tidak dicatat.</p>', 'Keluar', function () { B.ke(K.j === 'tajwid' ? 'iqra/tajwid' : 'kuis', true); }); },
      soalLanjut: function () { if (K.i + 1 < K.L.length) { K.i++; K.pilih = null; B.segar(); window.scrollTo(0, 0); return; } var b = K.L.filter(function (x) { return x.jwb === x.kunci; }).length, r = LS.get('kuis', []); K.benar = b; r.unshift({ j: K.j, n: B.W.n, b: b, d: K.L.length }); LS.set('kuis', r.slice(0, 30)); B.ke('kuis-hasil', true); }
    }
  };
  B.rute['kuis-hasil'] = {
    judul: 'Hasil kuis', nav: 'belajar', data: ['kuis'],
    gambar: function () {
      if (!K || K.benar == null) { B.ke('kuis', true); return false; } var n = K.L.length, b = K.benar, sl = K.L.filter(function (x) { return x.jwb !== x.kunci; }), kel = 2 * Math.PI * 58;
      return B.hero({ jenis: 'mint', hantu: 'SELESAI', judul: 'Sesi selesai', kembali: K.j === 'tajwid' ? 'iqra/tajwid' : 'kuis' }) + '<div class="wadah tumpuk sempit" style="padding-top:16px"><div class="kartu naik tengah"><svg viewBox="0 0 140 140" width="150" height="150" style="margin:0 auto;display:block" role="img" aria-label="' + b + ' dari ' + n + ' benar"><circle cx="70" cy="70" r="58" fill="none" stroke="var(--lembut)" stroke-width="11"/><circle cx="70" cy="70" r="58" fill="none" stroke="var(--utama)" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + kel * b / n + ' ' + kel + '" transform="rotate(-90 70 70)"/><text x="70" y="77" text-anchor="middle" font-size="21" font-weight="600" fill="var(--teks)" font-family="Jakarta,sans-serif">' + b + ' dari ' + n + '</text></svg><p class="kecil redup" style="margin-top:8px">' + (sl.length ? sl.length + ' soal lagi untuk dipelajari ulang' : 'Semua jawaban benar. Barakallahu fiik.') + '</p></div>' + (sl.length ? '<h2>Perlu dipelajari ulang</h2><div class="tumpuk rapat">' + sl.map(function (x) { return '<details class="lipatan"><summary><span class="isi1">' + esc(x.s.q) + '</span>' + ik('bawah', 20) + '</summary><div><p class="tebal" style="color:var(--hijauteks)">' + esc(x.s.o[0]) + '</p><p class="kecil" style="margin-top:4px">' + esc(x.s.b) + '</p>' + (x.s.k ? '<p class="sumber" style="margin-top:6px">' + esc(x.s.k + ' No. ' + x.s.n + ' (' + x.s.d + ')') + '</p>' : '') + '</div></details>'; }).join('') + '</div>' : '') + grafik(riwayat(K.j)) + '<button class="tbl penuh" data-a="sesiBaru">Mulai sesi baru</button><a class="tbl putih penuh" href="#/belajar">Kembali ke Belajar</a></div>';
    },
    aksi: { sesiBaru: function () { mulaiKuis(K.j); } }
  };

  /* ================= Kisah ================= */
  var Ks = 'nabi';
  B.rute.kisah = {
    judul: function (p) { var k = p[0] && B.P.kisah.isi.find(function (x) { return x.id === p[0]; }); return k ? k.n : 'Kisah Nabi & Sahabat'; }, nav: 'belajar', data: ['kisah'],
    gambar: function (p) {
      var bc = LS.get('kisah', {});
      if (p[0]) {
        var L = B.P.kisah.isi, i = L.findIndex(function (x) { return x.id === p[0]; }), k = L[i]; if (!k) { B.ke('kisah', true); return false; } var a = L[i - 1], z = L[i + 1];
        return B.hero({ hantu: k.t === 'nabi' ? 'NABI' : 'SAHABAT', judul: k.n, sub: k.g, kembali: 'kisah' }) + '<div class="wadah tumpuk sempit" style="padding-top:18px"><div class="kartu tumpuk">' + k.i.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div><div class="catat"><p class="tebal" style="margin-bottom:6px">Hikmah</p>' + k.h.map(function (x) { return '<p class="baris" style="align-items:flex-start;margin-top:4px">' + ik('centang', 18, 'utama') + '<span>' + esc(x) + '</span></p>'; }).join('') + '</div><p class="sumber"><b>Rujukan:</b> ' + esc(k.s) + '</p><button class="tbl ' + (bc[k.id] ? 'lunak' : '') + ' penuh" data-a="kisahBaca" data-id="' + k.id + '">' + ik('cek', 18) + (bc[k.id] ? 'Sudah dibaca' : 'Tandai sudah dibaca') + '</button><div class="baris">' + (a ? '<a class="tbl putih isi1" href="#/kisah/' + a.id + '">Sebelumnya</a>' : '') + (z ? '<a class="tbl putih isi1" href="#/kisah/' + z.id + '">Berikutnya</a>' : '') + '</div>' + B.statusTinjau(k, 'Kisah', k.id) + '</div>';
      }
      var D = B.P.kisah.isi.filter(function (x) { return x.t === Ks; }), n = D.filter(function (x) { return bc[x.id]; }).length, wr = ['mint', 'lilac', 'amber', 'sky', 'rose', 'peach', 'sage'];
      return B.hero({ hantu: 'KISAH', judul: 'Kisah Nabi & Sahabat', sub: 'Disusun dari Al-Qur\'an dan hadits, tanpa gambar sosok', kembali: 'belajar', bawah: B.segmen('tabKisah', [['nabi', '25 Nabi'], ['sahabat', 'Sahabat']], Ks) }) + '<div class="wadah tumpuk" style="padding-top:16px"><div class="kartu"><div class="baris antara kecil" style="margin-bottom:8px"><span class="tebal">' + n + ' dari ' + D.length + ' sudah dibaca</span><span class="utama tebal">' + Math.round(n / D.length * 100) + '%</span></div>' + B.progres(n / D.length * 100) + '</div><div class="kisi luas satu-hp">' + D.map(function (k, i) { return '<a class="kartu naik baris tekan" href="#/kisah/' + k.id + '"><span class="w-' + wr[i % 7] + '" style="width:52px;height:52px;display:grid;place-items:center;font-size:20px;font-weight:300;flex:none">' + (i + 1) + '</span><span class="isi1"><span class="tebal">' + esc(k.n) + '</span><br><span class="kecil redup">' + esc(k.g) + '</span></span>' + (bc[k.id] ? '<span style="color:var(--hijau)">' + ik('centang', 21) + '</span>' : ik('kanan', 19)) + '</a>'; }).join('') + '</div></div>';
    },
    aksi: { tabKisah: function (el) { Ks = el.dataset.v; B.segar(); }, kisahBaca: function (el) { var b = LS.get('kisah', {}); if (b[el.dataset.id]) delete b[el.dataset.id]; else b[el.dataset.id] = 1; LS.set('kisah', b); B.segar(); } }
  };
})();
