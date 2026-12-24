/* =====================================================================
 * app.js — mesin aplikasi: penyimpanan, router instan, tema, lokasi,
 * jadwal, paket isi, pemutar audio, dan hubungan ke server.
 * ===================================================================== */
(function () {
  'use strict';
  var I = INTI, CFG = window.KONFIG || {};
  var B = window.B = { VERSI: '1.0.2', I: I, aksi: {}, rute: {} };
  var $ = B.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = B.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = B.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function tunda(fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; }
  B.tunda = tunda;
  var senggang = window.requestIdleCallback ? function (f, t) { requestIdleCallback(f, { timeout: t || 2500 }); } : function (f) { setTimeout(f, 600); };

  /* ---------- penyimpanan kecil (localStorage) dan besar (IndexedDB) */
  var MEM = {};
  var LS = B.LS = {
    get: function (k, d) { try { var v = localStorage.getItem('bi_' + k); return v == null ? (k in MEM ? MEM[k] : d) : JSON.parse(v); } catch (e) { return k in MEM ? MEM[k] : d; } },
    set: function (k, v) { MEM[k] = v; try { localStorage.setItem('bi_' + k, JSON.stringify(v)); } catch (e) { bersihJadwal(true); try { localStorage.setItem('bi_' + k, JSON.stringify(v)); } catch (x) { } } },
    del: function (k) { delete MEM[k]; try { localStorage.removeItem('bi_' + k); } catch (e) { } },
    semua: function () { var o = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('bi_') === 0) o[k.slice(3)] = JSON.parse(localStorage.getItem(k)); } } catch (e) { } return o; }
  };
  var _db;
  function db() {
    return _db || (_db = new Promise(function (ok) {
      try { var r = indexedDB.open('beranda-islam', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = r.onblocked = function () { ok(null); }; } catch (e) { ok(null); }
    }));
  }
  function idb(mode, fn) { return db().then(function (d) { if (!d) return null; return new Promise(function (ok) { try { var t = d.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { ok(null); }; } catch (e) { ok(null); } }); }); }
  B.IDB = {
    get: function (k) { return idb('readonly', function (s) { return s.get(k); }); },
    set: function (k, v) { return idb('readwrite', function (s) { return s.put(v, k); }); },
    del: function (k) { return idb('readwrite', function (s) { return s.delete(k); }); },
    kunci: function () { return idb('readonly', function (s) { return s.getAllKeys(); }).then(function (x) { return x || []; }); },
    kosong: function () { return idb('readwrite', function (s) { return s.clear(); }); }
  };

  /* ---------- pengaturan */
  var MKS = { jenis: 'kota', id: 'b7b16ecf8ca53723593894116071700c', nama: 'Kota Makassar', prov: 'Sulawesi Selatan', la: -5.1477, lo: 119.4327, off: 8, tz: 'Asia/Makassar', z: 'WITA' };
  var BAWAAN = { tema: 'otomatis', metode: 'kemenag', mazhab: 'syafii', ikut: false, lokasi: MKS, pilihKota: false, arab: 1, latin: 1, tLatin: true, tArti: true, qari: '05', lanjut: true, panggil: '', statistik: true, getar: true, bunyi: false, kalender: 'masehi' };
  var S = B.S = Object.assign({}, BAWAAN, LS.get('set', {}));
  B.atur = function (o, diam) { Object.assign(S, o); LS.set('set', S); terapkan(); if (!diam) B.segar(); };
  var SK_ARAB = [0.86, 1, 1.18, 1.38, 1.6], SK_LATIN = [0.94, 1, 1.12, 1.25];
  B.SK = { arab: SK_ARAB, latin: SK_LATIN };
  function terapkan() {
    var h = document.documentElement; h.style.setProperty('--skala-arab', SK_ARAB[S.arab] || 1); h.style.setProperty('--skala', SK_LATIN[S.latin] || 1);
    h.classList.toggle('tanpa-latin', !S.tLatin); h.classList.toggle('tanpa-arti', !S.tArti); tema();
  }

  /* ---------- waktu di lokasi terpilih */
  var _jd = {};
  function offsetHari(n) { var l = S.lokasi; return l.jenis === 'luar' ? I.selisihZona(l.tz, n) : l.off; }
  function metodeAktif() { var l = S.lokasi; if (l.jenis === 'luar') return S.metode === 'kemenag' || S.metode === 'muhammadiyah' ? (l.arab ? 'ummalqura' : 'mwl') : S.metode; return S.metode; }
  B.metodeAktif = metodeAktif;
  B.jadwal = function (n) {                                      // {w:[6 menit], imsak, resmi}
    var l = S.lokasi, m = metodeAktif(), k = [l.id || (l.la + ',' + l.lo), m, S.mazhab, n].join('|');
    if (_jd[k]) return _jd[k];
    var hs = null, t = I.tgl(n);
    if (m === 'kemenag' && l.jenis === 'kota') { var b = bulanan(l.id, t.y + '-' + I.p2(t.m)); if (b && b[t.d]) hs = b[t.d].slice(); }
    var resmi = !!hs;
    if (!hs) hs = I.jadwal(n, { la: l.la, lo: l.lo, off: offsetHari(n), kor: l.kor }, { metode: m, mazhab: S.mazhab });
    else if (S.mazhab === 'hanafi') hs[3] = I.jadwal(n, { la: l.la, lo: l.lo, off: l.off, kor: l.kor }, { metode: m, mazhab: 'hanafi' })[3];
    return (_jd[k] = { w: hs, imsak: hs[0] - 10, resmi: resmi });
  };
  var _bl = {};
  function bulanan(id, ym) { var k = 'jad_' + id + '_' + ym; if (!(k in _bl)) _bl[k] = LS.get(k, null); return _bl[k]; }
  function bersihJadwal(semua) { try { var bts = I.iso(I.kini(S.lokasi.tz).n - 35).slice(0, 7); Object.keys(localStorage).forEach(function (k) { if (k.indexOf('bi_jad_') === 0 && (semua || k.slice(-7) < bts || k.indexOf(S.lokasi.id) < 0)) localStorage.removeItem(k); }); } catch (e) { } }
  var _minta = {};
  function ambilBulan(ym) {
    var l = S.lokasi, k = 'jad_' + l.id + '_' + ym; if (l.jenis !== 'kota' || S.metode !== 'kemenag' || bulanan(l.id, ym) || _minta[k] || !navigator.onLine) return;
    _minta[k] = 1;
    fetch((B.publik.api_jadwal || 'https://api.myquran.com/v3') + '/sholat/jadwal/' + l.id + '/' + ym).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var o = {}, j = d.data.jadwal; Object.keys(j).forEach(function (t) { var x = j[t]; o[+t.slice(8, 10)] = [x.subuh, x.terbit, x.dzuhur, x.ashar, x.maghrib, x.isya].map(I.dariJam); });
      if (Object.keys(o).length < 27) return; _bl[k] = o; LS.set(k, o); _jd = {}; bersihJadwal(); if (l.id === S.lokasi.id) B.segar(true);
    }).catch(function () { setTimeout(function () { delete _minta[k]; }, 60000); });
  }
  function segarkanJadwal() { var t = I.tgl(B.W.n), y = t.y, m = t.m; ambilBulan(y + '-' + I.p2(m)); if (t.d >= 25) setTimeout(function () { ambilBulan(m === 12 ? (y + 1) + '-01' : y + '-' + I.p2(m + 1)); }, 9000); }
  B.hitungWaktu = function () {
    var k = I.kini(S.lokasi.tz), j = B.jadwal(k.n), b = I.berikutnya(j.w, k.s, B.jadwal(k.n + 1).w);
    return (B.W = { n: k.n, s: k.s, m: k.s / 60, j: j.w, imsak: j.imsak, resmi: j.resmi, ix: b.ix, sisa: b.sisa, besok: b.besok, malam: k.s / 60 >= j.w[4] });
  };

  /* ---------- tema */
  function gelapKah() { if (S.tema === 'malam') return true; if (S.tema === 'siang') return false; var w = B.W || B.hitungWaktu(); return w.m < w.j[1] || w.m >= w.j[4]; }
  function tema() {
    var g = gelapKah(), h = document.documentElement, baru = g ? 'malam' : 'siang'; LS.set('gelap', g);
    if (h.getAttribute('data-tema') === baru) return; h.classList.add('ganti-tema'); h.setAttribute('data-tema', baru); setTimeout(function () { h.classList.remove('ganti-tema'); }, 350);
    var m = $('meta[name=theme-color]'); if (m) m.content = g ? '#23253A' : '#C4B6F6';
  }
  B.gelap = function () { return document.documentElement.getAttribute('data-tema') === 'malam'; };

  /* ---------- paket isi: berkas bawaan, diganti versi admin bila lebih baru */
  var P = B.P = {}, _muat = {}, VP = LS.get('versipaket', {});
  B.PAKET = ['surah', 'doa', 'dzikir', 'iqra', 'kuis', 'panduan', 'kisah', 'kota', 'info'];
  B.muat = function (nm) {
    if (P[nm]) return Promise.resolve(P[nm]); if (_muat[nm]) return _muat[nm];
    return (_muat[nm] = fetch('./data/' + nm + '.json').then(function (r) { if (!r.ok) throw new Error('Gagal memuat ' + nm); return r.json(); }).then(function (d) {
      if (VP[nm] > (d.v || 1)) return B.IDB.get('paket_' + nm).then(function (x) { return x && x.v ? x : d; }); return d;
    }).then(function (d) { P[nm] = d; delete _muat[nm]; return d; }, function (e) { delete _muat[nm]; throw e; }));
  };

  /* ---------- router: gambar langsung dari memori, tanpa menunggu jaringan */
  var isi, SEQ = 0, kini = { def: null, p: [] }, gulir = {}, idEntri = 0;
  B.kini = function () { return kini; };
  function alamat() { var h = location.hash.replace(/^#\/?/, ''), q = h.split('/').map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } }); return { nama: q[0] || 'beranda', p: q.slice(1) }; }
  B.ke = function (h, ganti) { if (ganti) { history.replaceState(history.state, '', '#/' + h); tampil(true); } else if (location.hash === '#/' + h) tampil(true); else location.hash = '#/' + h; };
  B.mundur = function (cad) { if (history.state && history.state.ke > 0) history.back(); else B.ke(cad || 'beranda'); };
  function tampil(tetap) {
    var r = alamat(), d = B.rute[r.nama]; if (!d) { B.ke('beranda', true); return; }
    var seq = ++SEQ; if (kini.id != null && !tetap) gulir[kini.id] = window.scrollY;
    var st = history.state, lama = st && st.id != null && !tetap; if (!st || st.id == null) { st = { id: ++idEntri + '-' + Date.now(), ke: (kini.ke == null ? 0 : kini.ke + 1) }; try { history.replaceState(st, ''); } catch (e) { } }
    tutupLembar(true); if (kini.def && kini.def.tutup) try { kini.def.tutup(); } catch (e) { }
    var kurang = (d.data || []).filter(function (x) { return !P[x]; });
    kini = { def: d, p: r.p, nama: r.nama, id: st.id, ke: st.ke || 0 };
    if (!kurang.length) return gambar(seq, lama ? gulir[st.id] || 0 : 0);
    var t = setTimeout(function () { if (seq === SEQ) isi.innerHTML = '<div class="wadah tumpuk" style="padding-top:28px"><div class="rangka" style="height:120px"></div><div class="rangka" style="height:84px"></div><div class="rangka" style="height:84px"></div></div>'; }, 90);
    Promise.all(kurang.map(B.muat)).then(function () { clearTimeout(t); if (seq === SEQ) gambar(seq, 0); }, function () { clearTimeout(t); if (seq === SEQ) isi.innerHTML = B.gagal('Isi halaman ini belum tersimpan di perangkat dan internet sedang tidak tersambung.'); });
  }
  function gambar(seq, y) {
    var d = kini.def, html; B.hitungWaktu();
    try { html = d.gambar(kini.p); } catch (e) { console.error(e); html = B.gagal('Halaman ini gagal ditampilkan.'); }
    if (html === false) return;
    isi.innerHTML = '<div class="hal">' + html + '</div>'; document.body.classList.toggle('tanpa-nav', !!d.polos);
    document.title = (typeof d.judul === 'function' ? d.judul(kini.p) : d.judul) + ' — Beranda Islam';
    navigasi(d.nav); tema(); window.scrollTo(0, y || 0); if (d.pasang) d.pasang(kini.p); titik();
    if (d.detik) d.detik(B.W);
  }
  B.segar = function (diam) {                                  // gambar ulang halaman aktif tanpa kedip, posisi gulir tetap
    if (!kini.def || !isi) return; if (diam && (kini.def.kunci || document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) return;
    if ((kini.def.data || []).some(function (x) { return !P[x]; })) return;
    var y = window.scrollY; if (kini.def.tutup) try { kini.def.tutup(); } catch (e) { } B.hitungWaktu();
    var html = kini.def.gambar(kini.p); if (html === false) return; isi.innerHTML = '<div>' + html + '</div>'; window.scrollTo(0, y); if (kini.def.pasang) kini.def.pasang(kini.p); if (kini.def.detik) kini.def.detik(B.W); titik();
  };
  B.gagal = function (t) { return '<div class="wadah"><div class="kosong" style="padding-top:22vh">' + ik('luring', 36) + '<p>' + esc(t) + '</p><p style="margin-top:16px"><button class="tbl" data-a="cobaLagi">Coba lagi</button></p></div></div>'; };
  B.aksi.cobaLagi = function () { tampil(true); };
  B.aksi.mundur = function (el) { B.mundur(el.dataset.ke); };

  /* ---------- kejadian: satu pendengar untuk seluruh aplikasi */
  function pakai(atr, ev) {
    var el = ev.target.closest && ev.target.closest('[data-' + atr + ']'); if (!el) return; var n = el.getAttribute('data-' + atr);
    var f = (kini.def && kini.def.aksi && kini.def.aksi[n]) || B.aksi[n]; if (f) { if (atr === 's') ev.preventDefault(); f(el, ev); }
  }
  document.addEventListener('click', function (e) { pakai('a', e); });
  document.addEventListener('input', function (e) { pakai('i', e); });
  document.addEventListener('change', function (e) { pakai('c', e); });
  document.addEventListener('submit', function (e) { pakai('s', e); });

  /* ---------- lembar bawah, toast */
  var _balik;
  B.lembar = function (judul, html, o) {
    tutupLembar(true); o = o || {}; _balik = document.activeElement; var t = document.createElement('div'); t.className = 'tirai'; t.id = 'tirai';
    t.innerHTML = o.panel ? '<div class="panel" role="dialog" aria-modal="true" aria-label="' + esc(judul) + '">' + html + '</div>' : '<div class="lembar" role="dialog" aria-modal="true" aria-label="' + esc(judul) + '"><div class="kepala"><h2>' + esc(judul) + '</h2><button class="tik" data-a="tutupLembar" aria-label="Tutup">' + ik('silang') + '</button></div>' + html + '</div>';
    t.addEventListener('mousedown', function (e) { if (e.target === t) tutupLembar(); }); document.body.appendChild(t); document.body.style.overflow = 'hidden'; if (o.pasang) o.pasang(t); B._saatTutup = o.tutup;
    var f = $('[data-fokus]', t); if (f) f.focus(); return t;
  };
  function tutupLembar(diam) { var t = $('#tirai'); if (!t) return; t.remove(); document.body.style.overflow = ''; var f = B._saatTutup; B._saatTutup = null; if (f) f(); if (!diam && _balik && _balik.focus) try { _balik.focus({ preventScroll: true }); } catch (e) { } }
  B.tutupLembar = tutupLembar; B.aksi.tutupLembar = function () { tutupLembar(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutupLembar(); });
  var tt; B.toast = function (teks, label, fn, lama) {
    var o = $('#toast'); if (o) o.remove(); o = document.createElement('div'); o.id = 'toast'; o.setAttribute('role', 'status'); o.innerHTML = '<span>' + esc(teks) + '</span>' + (label ? '<button>' + esc(label) + '</button>' : '');
    if (label) $('button', o).onclick = function () { o.remove(); fn(); }; document.body.appendChild(o); clearTimeout(tt); tt = setTimeout(function () { o.remove(); }, lama || (label ? 7000 : 2600));
  };
  B.tanya = function (judul, isiHtml, tombol, fn, bahaya) { B.lembar(judul, '<div class="tumpuk"><div>' + isiHtml + '</div><div class="baris"><button class="tbl putih isi1" data-a="tutupLembar">Batal</button><button class="tbl isi1' + (bahaya ? ' bahaya' : '') + '" id="yaLanjut">' + esc(tombol) + '</button></div></div>'); $('#yaLanjut').onclick = function () { tutupLembar(); fn(); }; };

  /* ---------- salin & bagikan */
  B.salin = function (teks, pesan) {
    function manual() { B.lembar('Salin teks', '<div class="isian"><textarea readonly data-fokus>' + esc(teks) + '</textarea></div>'); $('#tirai textarea').select(); }
    try { navigator.clipboard.writeText(teks).then(function () { B.toast(pesan || 'Tersalin'); }, manual); } catch (e) { manual(); }
  };
  B.bagi = function (judul, teks, url) { if (navigator.share) navigator.share({ title: judul, text: teks, url: url }).catch(function () { }); else B.salin(teks + (url ? '\n' + url : ''), 'Tersalin, siap ditempel'); };
  B.alamatApp = function () { return location.origin + location.pathname.replace(/index\.html$/, ''); };
  B.aksi.bagiApp = function () { B.bagi('Beranda Islam', 'Beranda Islam: jadwal sholat, Al-Qur\'an, doa, dan panduan ibadah. Gratis untuk keluarga.', B.alamatApp()); };
  B.aksi.salinTeks = function (el) { B.salin(el.dataset.teks, el.dataset.pesan); };

  /* ---------- potongan tampilan yang dipakai banyak halaman */
  B.teksArab = function (t) { return esc(String(t || '').replace(/\s*\u06D5([\u06D6-\u06DC])/g, '$1').replace(/\s+([\u06D6-\u06DC\u06DE\u06E9])/g, '$1')); };
  B.ar = function (t, k) { return '<p class="ar' + (k ? ' ' + k : '') + '" lang="ar" dir="rtl">' + B.teksArab(t) + '</p>'; };
  B.hero = function (o) {
    return '<header class="hero ' + (o.jenis || '') + '"><div class="hantu" aria-hidden="true">' + esc(o.hantu || '') + '</div><div class="wadah"><div class="kepala">' +
      (o.kembali === false ? '<span></span>' : '<button class="tik putih" data-a="mundur" data-ke="' + (o.kembali || 'beranda') + '" aria-label="Kembali">' + ik('kembali') + '</button>') + (o.kanan || '') + '</div>' + (o.label ? '<span class="cip aksen" style="margin-bottom:8px">' + esc(o.label) + '</span>' : '') +
      '<h1>' + esc(o.judul) + '</h1>' + (o.sub ? '<p class="sub">' + esc(o.sub) + '</p>' : '') + (o.bawah ? '<div style="margin-top:16px">' + o.bawah + '</div>' : '') + '</div></header>';
  };
  B.segmen = function (aksi, daftar, aktif, k) { return '<div class="segmen ' + (k || '') + '" role="tablist">' + daftar.map(function (x) { return '<button role="tab" data-a="' + aksi + '" data-v="' + x[0] + '" aria-selected="' + (x[0] === aktif) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>'; };
  /* nama peninjau hanya tampil pada isi yang memang sudah ditinjau; keterangan umumnya ada di halaman Tentang */
  B.statusTinjau = function (x, jenis, id) {
    return '<div class="baris antara lipat" style="padding-top:4px">' + (x.tj && B.publik.tampil_tinjauan !== 'tidak' ? '<span class="status">' + ik('aman', 16) + '<span>Sudah ditinjau oleh ' + esc(x.tj) + '</span></span>' : '<span></span>') +
      '<button class="baris mini redup" style="min-height:44px" data-a="lapor" data-jenis="' + esc(jenis) + '" data-id="' + esc(id) + '">' + ik('lapor', 15) + 'Laporkan kesalahan</button></div>';
  };
  B.progres = function (p, k) { return '<div class="batang ' + (k || '') + '"><i style="width:' + Math.max(0, Math.min(100, p)) + '%"></i></div>'; };

  /* ---------- gambar dari panel: logo dari penyimpanan cepat, latar dari IndexedDB. Dipasang sebelum halaman digambar. */
  B.gbr = {}; var POLA_GBR = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/]+=*$/, _blob = {};
  function keBlob(d) { var p = d.split(','), b = atob(p[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([a], { type: p[0].slice(5).split(';')[0] })); }
  B.logo = function (u, k) { return B.gbr.logo ? '<img src="' + B.gbr.logo + '" alt="" class="' + (k || '') + '">' : ik('sholat', u); };
  function setGbr(id, d) { if (_blob[id]) { URL.revokeObjectURL(_blob[id]); delete _blob[id]; } if (!d || !POLA_GBR.test(d)) { delete B.gbr[id]; return; } B.gbr[id] = id === 'logo' ? d : (_blob[id] = keBlob(d)); }
  function pasangGbr() {                                        // lapisan warna di atas foto menjaga tulisan tetap terbaca
    var g = B.gbr, t = 'linear-gradient(rgba(247,243,252,.7),rgba(247,243,252,.7))', m = 'linear-gradient(rgba(35,37,58,.74),rgba(35,37,58,.74))', u = function (l, x) { return l + ',url("' + x + '")'; }, s = $('#gbrGaya'); if (!s) { s = document.createElement('style'); s.id = 'gbrGaya'; document.head.appendChild(s); }
    s.textContent = ':root{' + (g.siang ? '--hero:' + u(t, g.siang) + ';' : '') + (g.siang_ibadah ? '--heromint:' + u(t, g.siang_ibadah) + ';' : '') + (g.ramadhan ? '--emasgbr:' + u(m, g.ramadhan) + ';' : '') + '}:root[data-tema=malam]{' + (g.malam ? '--hero:' + u(m, g.malam) + ';' : '') + (g.malam_ibadah ? '--heromint:' + u(m, g.malam_ibadah) + ';' : '') + '}';
    if (g.logo) $$('link[rel=icon],link[rel=apple-touch-icon]').forEach(function (l) { l.removeAttribute('type'); l.href = g.logo; });
  }
  function siapkanGbr() { var v = LS.get('gambarv', {}), k = Object.keys(v).filter(function (x) { return x !== 'logo'; }); setGbr('logo', LS.get('logo', '')); if (!k.length) { if (B.gbr.logo) pasangGbr(); return null; } return Promise.race([Promise.all(k.map(function (x) { return B.IDB.get('gbr_' + x).then(function (d) { setGbr(x, d); }); })), new Promise(function (r) { setTimeout(r, 400); })]).catch(function () { }).then(pasangGbr); }
  function sinkronGbr(baru) {
    baru = baru || {}; var v = LS.get('gambarv', {}), ids = Object.keys(Object.assign({}, v, baru)).filter(function (x) { return /^[a-z_]+$/.test(x) && (v[x] || '') !== (baru[x] || ''); }); if (!ids.length) return null;
    return Promise.all(ids.map(function (x) {
      var simpan = function (d) { if (x === 'logo') LS.set('logo', d); setGbr(x, d); return (x === 'logo' ? Promise.resolve() : d ? B.IDB.set('gbr_' + x, d) : B.IDB.del('gbr_' + x)).then(function () { var w = LS.get('gambarv', {}); if (d) w[x] = baru[x]; else delete w[x]; LS.set('gambarv', w); }); };
      return baru[x] ? G.get('action=gambar&id=' + x).then(function (r) { if (r && POLA_GBR.test(r.gambar)) return simpan(r.gambar); }) : simpan('');
    })).then(function () { pasangGbr(); kerangka(); navigasi(kini.def && kini.def.nav); });
  }

  /* ---------- navigasi */
  var NAV = [['beranda', 'Beranda', 'rumah'], ['quran', "Al-Qur'an", 'buku'], ['belajar', 'Belajar', 'belajar'], ['ibadah', 'Ibadah', 'ibadah'], ['lainnya', 'Lainnya', 'menu']];
  function kerangka() {
    $('#bawah').innerHTML = NAV.map(function (x) { return '<a href="#/' + x[0] + '" data-n="' + x[0] + '">' + ik(x[2]) + '<span>' + x[1] + '</span></a>'; }).join('');
    $('#atas').innerHTML = '<div class="wadah"><a class="merek" href="#/beranda"><span class="gb' + (B.gbr.logo ? ' polos' : '') + '">' + B.logo(24) + '</span><span>Beranda Islam<small>Pendamping ibadah keluarga</small></span></a><nav aria-label="Menu utama">' + NAV.map(function (x) { return '<a href="#/' + x[0] + '" data-n="' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</nav><button class="tbl lunak kecil2" data-a="tukarTema" id="tbTema"></button><button class="tbl kecil2" data-a="bagiApp">' + ik('bagi', 17) + 'Bagikan</button></div>';
    $('#tepi').innerHTML = ik('menu', 24);
  }
  function navigasi(n) {
    $$('[data-n]').forEach(function (a) { if (a.dataset.n === n) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var t = $('#tbTema'); if (t) t.innerHTML = ik(gelapKah() ? 'malam' : 'siang', 17) + (gelapKah() ? 'Malam' : 'Siang');
  }
  B.aksi.tukarTema = function () { B.atur({ tema: B.gelap() ? 'siang' : 'malam' }); navigasi(kini.def && kini.def.nav); };
  B.aksi.pilihTema = function (el) { B.atur({ tema: el.dataset.v }); navigasi(kini.def && kini.def.nav); };
  var pengamat;
  function titik() {                                           // titik lompat antarbagian (laptop, Beranda)
    var t = $('#titik'), bg = $$('[data-bagian]', isi); if (pengamat) pengamat.disconnect(); t.hidden = bg.length < 2 || kini.nama !== 'beranda'; if (t.hidden) return;
    t.innerHTML = bg.map(function (b, i) { return '<button data-a="lompat" data-i="' + i + '" aria-label="' + esc(b.dataset.bagian) + '" title="' + esc(b.dataset.bagian) + '" aria-current="' + (i === 0) + '"><i></i></button>'; }).join('');
    if (!window.IntersectionObserver) return; pengamat = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var i = bg.indexOf(e.target); $$('button', t).forEach(function (b, j) { b.setAttribute('aria-current', i === j); }); } }); }, { rootMargin: '-45% 0px -50% 0px' }); bg.forEach(function (b) { pengamat.observe(b); });
  }
  B.aksi.lompat = function (el) { var b = $$('[data-bagian]', isi)[+el.dataset.i]; if (b) window.scrollTo({ top: b.getBoundingClientRect().top + scrollY - 90, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };

  /* ---------- lokasi */
  B.jadiLokasi = function (k) { return { jenis: 'kota', id: k[0], nama: k[1], prov: k[2], la: k[3], lo: k[4], off: k[5], tz: I.ZONA[k[5]][1], z: I.ZONA[k[5]][0], kor: k[6] }; };
  B.setLokasi = function (l, o) { o = o || {}; var lama = S.lokasi, ikutLama = S.ikut; B.atur({ lokasi: l, pilihKota: true, ikut: !!o.ikut }, true); _jd = {}; B.hitungWaktu(); tema(); B.segar(); segarkanJadwal(); if (o.pesan) B.toast(o.pesan, 'Batalkan', function () { B.atur({ lokasi: lama, ikut: ikutLama && !o.ikut }, true); _jd = {}; B.segar(); }); };
  B.cariGPS = function (diam) {
    if (!navigator.geolocation) { if (!diam) B.toast('Perangkat ini tidak mendukung lokasi. Silakan cari kota.'); return; } if (!diam) B.toast('Mencari lokasi…', null, null, 12000);
    navigator.geolocation.getCurrentPosition(function (p) {
      var la = p.coords.latitude, lo = p.coords.longitude;
      B.muat('kota').then(function (K) {
        var t = I.kotaTerdekat(la, lo, K.isi), tz = Intl.DateTimeFormat().resolvedOptions().timeZone, l;
        if (t.jarak <= 150) l = B.jadiLokasi(t.kota);
        else { var jauh = la > 16 && la < 32.5 && lo > 34 && lo < 56; l = { jenis: 'luar', nama: I.jarak({ la: la, lo: lo }, { la: 21.4225, lo: 39.8262 }) < 40 ? 'Makkah' : I.jarak({ la: la, lo: lo }, { la: 24.4672, lo: 39.6111 }) < 40 ? 'Madinah' : 'Lokasi saya', la: +la.toFixed(3), lo: +lo.toFixed(3), tz: tz, z: (function () { var o = I.selisihZona(tz, I.kini(tz).n); return 'UTC' + (o < 0 ? '-' : '+') + Math.floor(Math.abs(o)) + (o % 1 ? ':' + I.p2(Math.round(Math.abs(o % 1) * 60)) : ''); })(), arab: jauh }; }
        var sama = l.jenis === S.lokasi.jenis && (l.id ? l.id === S.lokasi.id : I.jarak(l, S.lokasi) < 15);
        if (sama) { if (!S.ikut || !S.pilihKota) { B.atur({ ikut: true, pilihKota: true }); } if (!diam) B.toast('Lokasi: ' + l.nama + ' (' + l.z + ')'); return; }
        tutupLembar(true); B.setLokasi(l, { ikut: true, pesan: (diam ? 'Lokasi berpindah ke ' : 'Lokasi: ') + l.nama + ' (' + l.z + ')' });
      });
    }, function (e) { if (!diam) B.toast(e.code === 1 ? 'Izin lokasi ditolak. Silakan cari kota.' : 'Lokasi tidak ditemukan. Silakan cari kota.', 'Cari kota', B.bukaKota); if (e.code === 1 && S.ikut) B.atur({ ikut: false }, true); }, { maximumAge: diam ? 300000 : 0, timeout: 12000 });
  };
  B.aksi.gps = function () { B.cariGPS(false); };
  function hasilKota(q) {
    var K = P.kota.isi, n = I.normal(q), h = n.length < 3 ? K.filter(function (k) { return /^Kota (Makassar|Jakarta|Surabaya|Bandung|Medan|Denpasar|Balikpapan|Jayapura|Palembang|Semarang)$/.test(k[1]); }) : K.filter(function (k) { return I.normal(k[1] + ' ' + k[2]).indexOf(n) >= 0; }).slice(0, 40);
    return h.length ? h.map(function (k) { return '<button class="brs" data-a="ambilKota" data-id="' + k[0] + '">' + ik('lokasi', 20) + '<span class="isi1"><span class="tebal">' + esc(k[1]) + '</span><br><span class="mini redup">' + esc(k[2]) + '</span></span><span class="cip">' + I.ZONA[k[5]][0] + '</span></button>'; }).join('') : '<div class="kosong kecil">Kota tidak ditemukan. Coba nama kabupaten atau provinsinya.</div>';
  }
  B.bukaKota = function () { B.muat('kota').then(function () { B.lembar('Pilih kota', '<div class="tumpuk rapat"><button class="tbl lunak penuh" data-a="gps">' + ik('lokasi', 19) + 'Pakai lokasi saya</button><label class="kotak-cari">' + ik('cari', 20) + '<span class="sr">Cari kota</span><input data-i="cariKota" placeholder="Ketik minimal 3 huruf" autocomplete="off" data-fokus></label><div class="daftar" id="hasilKota">' + hasilKota('') + '</div></div>'); }, function () { B.toast('Daftar kota belum tersimpan. Sambungkan internet sebentar.'); }); };
  B.aksi.bukaKota = B.bukaKota; B.aksi.cariKota = function (el) { $('#hasilKota').innerHTML = hasilKota(el.value); };
  B.aksi.ambilKota = function (el) { var k = P.kota.isi.find(function (x) { return x[0] === el.dataset.id; }); tutupLembar(true); B.setLokasi(B.jadiLokasi(k)); B.toast(k[1] + ' dipilih'); };
  B.aksi.nantiKota = function () { B.atur({ pilihKota: true }); };
  B.labelLokasi = function () { return esc(S.lokasi.nama) + ' | ' + esc(S.lokasi.z); };

  /* ---------- pemutar audio */
  var au = null, A = B.A = { surah: null, ayat: 0, mode: 'lanjut', main: false, pend: [] };
  A.dengar = function (f) { A.pend = [f]; }; function kabari() { A.pend.forEach(function (f) { try { f(A); } catch (e) { } }); }
  function mesin() {
    if (au) return au; au = new Audio(); au.preload = 'none';
    au.addEventListener('ended', function () { if (A.satu) { A.satu = null; A.main = false; kabari(); return; } if (A.mode === 'ayat') return A.putar(A.surah, A.ayat); if (S.lanjut && A.ayat < A.surah.ayat.length) return A.putar(A.surah, A.ayat + 1); if (A.mode === 'surah') return A.putar(A.surah, 1); A.main = false; kabari(); });
    au.addEventListener('play', function () { A.main = true; kabari(); }); au.addEventListener('pause', function () { A.main = false; kabari(); });
    au.addEventListener('timeupdate', function () { var b = $('#pemutar .batang i'); if (b && au.duration) b.style.width = (au.currentTime / au.duration * 100) + '%'; });
    au.addEventListener('error', function () { if (!au.getAttribute('src')) return; A.main = false; kabari(); B.toast(navigator.onLine ? 'Suara gagal dimuat. Coba lagi.' : 'Suara membutuhkan internet.'); }); return au;
  }
  A.putar = function (surah, ayat) {
    var m = mesin(), x = surah.ayat[ayat - 1]; if (!x) return; A.surah = surah; A.ayat = ayat; A.satu = null; m.src = x.audio[S.qari] || x.audio['05']; m.play().catch(function () { }); kabari();
    var z = surah.ayat[ayat]; if (z && S.lanjut) { var p = new Audio(); p.preload = 'auto'; p.src = z.audio[S.qari] || z.audio['05']; }
    if ('mediaSession' in navigator) try { navigator.mediaSession.metadata = new MediaMetadata({ title: surah.namaLatin + ' ayat ' + ayat, artist: B.QARI[S.qari], album: 'Beranda Islam' }); navigator.mediaSession.setActionHandler('nexttrack', function () { A.putar(A.surah, Math.min(A.ayat + 1, A.surah.ayat.length)); }); navigator.mediaSession.setActionHandler('previoustrack', function () { A.putar(A.surah, Math.max(1, A.ayat - 1)); }); } catch (e) { }
  };
  A.url = function (u) { var m = mesin(); A.satu = u; m.src = u; m.play().catch(function () { }); };
  A.tukar = function () { var m = mesin(); if (A.main) m.pause(); else m.play().catch(function () { }); };
  A.henti = function () { if (au) { au.pause(); au.removeAttribute('src'); } A.main = false; A.satu = null; };
  B.QARI = { '01': 'Abdullah Al-Juhany', '02': 'Abdul Muhsin Al-Qasim', '03': 'Abdurrahman As-Sudais', '04': 'Ibrahim Al-Dossari', '05': 'Misyari Rasyid Al-Afasi', '06': 'Yasser Al-Dosari' };

  /* ---------- surah: perangkat dulu, lalu EQuran.id */
  var _sr = {}, _srp = {};
  B.surahAda = function (n) { return _sr[n]; };
  B.surah = function (n) {
    n = +n; if (_sr[n]) return Promise.resolve(_sr[n]); if (_srp[n]) return _srp[n];
    return (_srp[n] = B.IDB.get('surah_' + n).then(function (x) {
      if (x) return x;
      return fetch((B.publik.api_quran || 'https://equran.id/api/v2') + '/surat/' + n).then(function (r) { if (!r.ok) throw new Error('Gagal'); return r.json(); }).then(function (d) {
        d = d.data; var o = { nomor: d.nomor, namaLatin: d.namaLatin, arti: d.arti, tempat: d.tempatTurun, ayat: d.ayat.map(function (a) { return { n: a.nomorAyat, ar: a.teksArab.trim(), la: a.teksLatin.trim(), a: a.teksIndonesia.trim(), audio: a.audio }; }) };
        B.IDB.set('surah_' + n, o); var l = LS.get('surahada', {}); l[n] = 1; LS.set('surahada', l); return o;
      });
    }).then(function (x) { _sr[n] = x; delete _srp[n]; return x; }, function (e) { delete _srp[n]; throw e; }));
  };

  /* ---------- hubungan ke server (Google Apps Script) */
  B.publik = Object.assign({ penerbit_nama: 'APM DIGITAL', penerbit_website: 'https://apm-digital.vercel.app/', penerbit_wa: '087793887453', pesan_judul: 'Ingin punya aplikasi sendiri?', pesan_isi: 'APM DIGITAL menerima pembuatan aplikasi web dan aplikasi HP untuk usaha, sekolah, masjid, dan komunitas.', pesan_wa: "Assalamu'alaikum APM DIGITAL, saya tahu dari aplikasi Beranda Islam. Saya ingin bertanya tentang pembuatan aplikasi.", dukungan_aktif: 'ya', dukungan_isi: 'Beranda Islam gratis sepenuhnya, dengan atau tanpa dukungan. Tidak ada fitur yang dikunci dan tidak ada iklan.\n\nBila aplikasi ini bermanfaat, Anda boleh ikut membantu waktu pengembangan, perbaikan, dan penambahan isinya. Besarnya bebas.', dukungan_rekening: '', dukungan_url: '', dukungan_laporan: '', dukungan_qris_v: '', tampil_tinjauan: 'ya' }, LS.get('publik', {}));
  var G = B.G = {
    ada: function () { return /^https:\/\/script\.google\.com\/|^http:\/\/localhost/.test(CFG.GAS_URL || ''); },
    post: function (aksi, isiP, ms) { var c = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, ms || 30000); return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: aksi, payload: isiP || {} }), redirect: 'follow', signal: c ? c.signal : undefined }).then(function (r) { return r.json(); }).then(function (d) { clearTimeout(t); if (!d.ok) { var e = new Error((d.error || {}).message || 'Gagal'); e.kode = (d.error || {}).code; throw e; } return d.data; }, function (e) { clearTimeout(t); throw e; }); },
    get: function (q) { return fetch(CFG.GAS_URL + '?' + q, { redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (d) { if (!d.ok) throw new Error('Gagal'); return d.data; }); },
    /* kiriman (saran, laporan) disimpan dulu di perangkat, lalu dikirim saat server terjangkau: pengguna tidak menunggu */
    antre: function (aksi, isiP, catatan) { var a = LS.get('antre', []); a.push({ aksi: aksi, isi: isiP, c: catatan, t: Date.now(), coba: 0 }); LS.set('antre', a); G.kuras(); },
    kuras: tunda(function () {
      var a = LS.get('antre', []); if (!a.length || G._jln || !G.ada() || !navigator.onLine) return; G._jln = 1; var x = a[0];
      function lepas() { LS.set('antre', LS.get('antre', []).filter(function (y) { return y.t !== x.t; })); }
      G.post(x.aksi, x.isi).then(function (d) { G._jln = 0; lepas(); if (x.c && B.saatTerkirim[x.c.jenis]) B.saatTerkirim[x.c.jenis](x, d); G.kuras(); }, function (e) { G._jln = 0; if (e.kode === 'VALIDATION' || e.kode === 'BATAS') { lepas(); B.toast(e.message); G.kuras(); } });
    }, 300)
  };
  B.saatTerkirim = {};
  B.sinkron = function (paksa) {
    if (!G.ada() || !navigator.onLine) return Promise.resolve(false); var L = LS.get('cekversi', 0), skr = Date.now(); if (!paksa && skr < L) return Promise.resolve(false);
    LS.set('cekversi', skr + 6 * 36e5);                         // gagal: coba lagi 6 jam kemudian
    return G.get('action=versi').then(function (d) {
      LS.set('cekversi', skr + 24 * 36e5 + Math.random() * 36e5); if (d.publik) { Object.assign(B.publik, d.publik); LS.set('publik', d.publik); }
      if (d.jam && Math.abs(d.jam - Date.now()) > 3e5) B.toast('Jam perangkat berbeda lebih dari 5 menit. Periksa pengaturan jam agar jadwal tepat.', 'Mengerti', function () { }, 12000);
      var v = d.v || {}, tugas = [], qv = (d.publik || {}).dukungan_qris_v || ''; if (qv !== LS.get('qrisv', '')) tugas.push(qv ? G.get('action=qris').then(function (q) { if (!q || !/^data:image\/(png|jpeg);base64,/.test(q.gambar)) return; B.qris = q.gambar; return B.IDB.set('qris', q.gambar).then(function () { LS.set('qrisv', qv); }); }) : B.IDB.del('qris').then(function () { B.qris = null; LS.set('qrisv', ''); })); if (v.kalender > I.kalender().v) tugas.push(G.get('action=kalender').then(function (k) { if (k && k.bulan && k.bulan.length > 3) { I.pasangKalender(k); LS.set('kalender', k); _jd = {}; } }));
      var sg = sinkronGbr((d.publik || {}).gambar); if (sg) tugas.push(sg);
      ['doa', 'dzikir', 'iqra', 'kuis', 'panduan', 'kisah', 'info'].forEach(function (m) { if (v[m] > Math.max(VP[m] || 0, (P[m] || {}).v || 1)) tugas.push(G.get('action=konten&modul=' + m).then(function (k) { if (!k || !k.v) return; return B.IDB.set('paket_' + m, k).then(function () { VP[m] = k.v; LS.set('versipaket', VP); P[m] = k; }); })); });
      return Promise.all(tugas).then(function () { if (tugas.length) B.segar(true); return tugas.length; });
    }).catch(function () { return false; });
  };
  function hitungPakai() {                                      // hitungan anonim: hanya angka dan provinsi, tanpa identitas
    if (!S.statistik || !G.ada() || !navigator.onLine) return; var hr = I.iso(B.W.n), st = LS.get('stat', {}); if (st.hr === hr) return;
    var pwa = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, o = { baru: st.pernah ? 0 : 1, aktif: 1, pasang: pwa && !st.pasang ? 1 : 0, prov: S.lokasi.jenis === 'kota' ? S.lokasi.prov : 'Luar Indonesia' };
    setTimeout(function () { G.post('hitung', o).then(function () { LS.set('stat', { hr: hr, pernah: 1, pasang: st.pasang || !!o.pasang }); }).catch(function () { }); }, 3000 + Math.random() * 12000);
  }

  /* ---------- pasang aplikasi & versi baru */
  var tawar = null; window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); tawar = e; B.bisaPasang = true; });
  B.terpasang = function () { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; };
  B.aksi.pasangApp = function () {
    if (tawar) { tawar.prompt(); tawar.userChoice.then(function (x) { if (x.outcome === 'accepted') B.toast('Aplikasi sedang dipasang'); tawar = null; B.bisaPasang = false; }); return; }
    if (B.terpasang()) return B.toast('Aplikasi sudah terpasang di perangkat ini'); B.ke('pasang');
  };
  function sw() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('./sw.js').then(function (r) { r.addEventListener('updatefound', function () { var w = r.installing; w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) B.toast('Versi baru tersedia', 'Muat ulang', function () { w.postMessage('lanjut'); navigator.serviceWorker.addEventListener('controllerchange', function () { location.reload(); }); }, 20000); }); }); }).catch(function () { });
  }

  /* ---------- detak: jam, hitung mundur, pergantian hari */
  var hariLalu, magLalu;
  function detak() {
    if (document.hidden) return; var w = B.hitungWaktu(), mg = w.malam;
    if (hariLalu !== undefined && (hariLalu !== w.n || magLalu !== mg)) { hariLalu = w.n; magLalu = mg; if (!(kini.def && kini.def.baca)) tema(); B.segar(true); segarkanJadwal(); } else if (S.tema === 'otomatis' && gelapKah() !== B.gelap() && !(kini.def && kini.def.baca)) { tema(); B.segar(true); }/* terbit dan Maghrib */ hariLalu = w.n; magLalu = mg;
    if (kini.def && kini.def.detik) kini.def.detik(w);
  }
  function bangun() { detak(); if (document.hidden) return; if (S.ikut) B.cariGPS(true); segarkanJadwal(); B.sinkron(); hitungPakai(); G.kuras(); }

  B.mulai = function () { var p = siapkanGbr(); if (p) p.then(jalan); else jalan(); };
  function jalan() {
    isi = $('#isi'); var k = LS.get('kalender', null); if (k && k.v > I.BAWAAN.v) I.pasangKalender(k);
    try { history.scrollRestoration = 'manual'; } catch (e) { }
    B.hitungWaktu(); terapkan(); kerangka(); hariLalu = B.W.n; magLalu = B.W.malam; tampil();
    window.addEventListener('hashchange', function () { tampil(); });
    setTimeout(function () { detak(); setInterval(detak, 1000); }, 1000 - Date.now() % 1000);
    document.addEventListener('visibilitychange', tunda(bangun, 250)); window.addEventListener('online', tunda(bangun, 1500));
    /* setelah layar pertama tampil: muat semua paket ke memori agar pindah menu selalu instan */
    senggang(function () { B.PAKET.reduce(function (p, n) { return p.then(function () { return B.muat(n).catch(function () { }); }); }, Promise.resolve()).then(function () { B.siap = true; senggang(function () { bangun(); sw(); if (B.surah && navigator.onLine) B.surah(1).catch(function () { }); }); }); }, 1200);
    LS.set('buka', LS.get('buka', 0) + 1);
  }
})();
