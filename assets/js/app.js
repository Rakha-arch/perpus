/* app.js — router hash + satu fungsi render per layar. */

(function () {
  'use strict';

  var Store = window.Store;
  var viewEl = document.getElementById('view');
  var searchInput = document.getElementById('search-input');
  var avatarBtn = document.getElementById('avatar-btn');
  var accountMenu = document.getElementById('account-menu');
  var notifMenu = document.getElementById('notif-menu');
  var notifBody = document.getElementById('notif-body');
  var bellDot = document.getElementById('bell-dot');

  var state = {
    type: 'all', category: '', author: '', year: '', sort: 'newest',
    slide: 0, fs: 1, profileTab: 'lini'
  };
  var openComments = {};
  var timers = [];

  /* ------------------------------------------------------------------ util */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* kolom input dengan label — dipakai form admin dan form ubah profil */
  function aField(name, label, value, opts) {
    opts = opts || {};
    return '<div class="afield">' +
      '<label for="f-' + name + '">' + label + '</label>' +
      '<input id="f-' + name + '" name="' + name + '" type="' + (opts.type || 'text') + '"' +
        ' value="' + esc(value == null ? '' : value) + '"' +
        (opts.step ? ' step="' + opts.step + '"' : '') +
        (opts.required ? ' required' : '') + '>' +
      '</div>';
  }


  var DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function fmtDate(ts) {
    var d = new Date(ts);
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function fmtLong(ts) {
    var d = new Date(ts);
    return DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() +
      ' pukul ' + pad(d.getHours()) + '.' + pad(d.getMinutes());
  }
  function relTime(ts) {
    var diff = Date.now() - ts;
    if (diff < 60000) return 'baru saja';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' menit lalu';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' jam lalu';
    if (diff < 7 * 86400000) return Math.floor(diff / 86400000) + ' hari lalu';
    return fmtDate(ts);
  }
  function daysLeft(ts) {
    var ms = ts - Date.now();
    if (ms < 0) return { text: 'Lewat ' + Math.ceil(-ms / 86400000) + ' hari', kind: 'danger' };
    var d = Math.ceil(ms / 86400000);
    if (d <= 2) return { text: 'Sisa ' + d + ' hari', kind: 'warn' };
    return { text: 'Sisa ' + d + ' hari', kind: 'ok' };
  }

  var dialogClose = null;

  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      var host = document.getElementById('dialog');
      host.innerHTML =
        '<div class="dialog-card" role="dialog" aria-modal="true">' +
          '<h3>' + esc(opts.title) + '</h3>' +
          '<p>' + esc(opts.message) + '</p>' +
          '<div class="dialog-actions">' +
            '<button class="btn" data-dialog="cancel">Batal</button>' +
            '<button class="btn ' + (opts.danger ? 'danger' : 'primary') + '" data-dialog="ok">' +
              esc(opts.confirmText || 'Lanjutkan') + '</button>' +
          '</div>' +
        '</div>';
      host.hidden = false;
      dialogClose = function (value) {
        host.hidden = true;
        host.innerHTML = '';
        dialogClose = null;
        resolve(value);
      };
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dialog]');
    if (!b || !dialogClose) return;
    dialogClose(b.dataset.dialog === 'ok');
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && dialogClose) dialogClose(false);
  });

  function toast(message, kind) {
    var host = document.getElementById('toasts');
    var el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.textContent = message;
    host.appendChild(el);
    setTimeout(function () {
      el.style.transition = 'opacity .2s';
      el.style.opacity = '0';
      setTimeout(function () { el.remove(); }, 220);
    }, 2600);
  }

  function initialsOf(name) { return Store.initialsOf(name); }

  var ICON = {
    like: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v9H4.5A1.5 1.5 0 0 1 3 17.5v-6A1.5 1.5 0 0 1 4.5 10z"/><path d="M7 10l3.6-6.2a1.8 1.8 0 0 1 3.1 1.8L12.8 9h5.4a2 2 0 0 1 2 2.4l-1.4 6a2 2 0 0 1-2 1.6H7z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.6 9.6 0 0 1-3.2-.6L3 21l1.7-4.6A8.2 8.2 0 0 1 3.6 11.5 8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 0 20 17.5z"/></svg>'
  };

  /* --------------------------------------------------------------- komponen */

  function coverStyle(item) {
    var hue = Store.catalog.tone(item.id) % 360;
    return '--c1:hsl(' + hue + ' 58% 44%);--c2:hsl(' + ((hue + 34) % 360) + ' 64% 23%)';
  }

  function coverHTML(item, opts) {
    opts = opts || {};
    var style = coverStyle(item);
    var badge = item.type === 'book' ? 'Buku' : item.type === 'video' ? 'Video' : 'Audio';
    var extra = '';
    if (item.type !== 'book') {
      extra += '<span class="cover-play"><span>▶</span></span>' +
        (item.duration ? '<span class="cover-dur">' + esc(item.duration) + '</span>' : '');
    }
    if (opts.progress != null) {
      extra += '<span class="cover-progress"><i style="width:' + Math.max(3, Math.min(100, opts.progress)) + '%"></i></span>';
    }
    var mono = String(item.title || '?').trim().charAt(0).toUpperCase();
    return '<div class="cover" style="' + style + '">' +
      '<span class="cover-badge">' + badge + '</span>' +
      '<span class="cover-mono">' + esc(mono) + '</span>' +
      '<span class="cover-title">' + esc(item.title) + '</span>' +
      '<span class="cover-author">' + esc(item.author) + '</span>' +
      extra +
      '</div>';
  }

  function starsHTML(rating) {
    var filled = Math.round(rating || 0), out = '';
    for (var i = 0; i < 5; i++) out += '<span style="opacity:' + (i < filled ? 1 : .26) + '">★</span>';
    return '<span class="stars">' + out + '</span>';
  }

  function cardHTML(item, opts) {
    opts = opts || {};
    var meta = item.type === 'book'
      ? 'cuplikan ' + item.pages + ' hlm'
      : esc(item.duration || '');
    return '<a class="card" href="#/item/' + item.id + '" title="' + esc(item.title) + '">' +
      coverHTML(item, { progress: opts.progress }) +
      '<div class="card-body">' +
        '<p class="card-sub"><strong>' + esc(item.author) + '</strong> · ' + item.year + '</p>' +
        '<div class="card-meta"><span class="star">★</span>' + (item.rating || 0).toFixed(1) +
          '<span>·</span>' + meta + '</div>' +
      '</div>' +
      '</a>';
  }

  function gridHTML(rows, opts) {
    if (!rows.length) {
      return '<div class="empty">' +
        '<span class="emoji">🔍</span>' +
        '<h3>Belum ada koleksi yang cocok</h3>' +
        '<p>Coba ubah kata kunci atau kosongkan filter kategori, pengarang, dan tahun.</p>' +
        '<button class="btn" data-action="reset-filter">Bersihkan filter</button>' +
        '</div>';
    }
    return '<div class="grid">' + rows.map(function (it) {
      return cardHTML(it, opts && opts[it.id]);
    }).join('') + '</div>';
  }

  function typePills() {
    var opts = [['all', 'Semua'], ['book', 'Buku'], ['video', 'Video'], ['audio', 'Audio']];
    return opts.map(function (o) {
      return '<button class="pill' + (state.type === o[0] ? ' active' : '') + '" data-action="type" data-type="' + o[0] + '">' + o[1] + '</button>';
    }).join('');
  }

  function selectHTML(name, label, options, current, blank) {
    var out = '<div class="select-wrap"><select data-filter="' + name + '" aria-label="' + label + '">' +
      '<option value="">' + label + '</option>';
    options.forEach(function (v) {
      out += '<option value="' + esc(v) + '"' + (String(current) === String(v) ? ' selected' : '') + '>' + esc(v) + '</option>';
    });
    return out + '</select></div>';
  }

  function filteredRows() {
    return Store.catalog.list({
      type: state.type, category: state.category,
      author: state.author, year: state.year, sort: state.sort
    });
  }

  /* ------------------------------------------------------------------ hero */

  function heroHTML() {
    var items = Store.catalog.featured();
    if (!items.length) return '';
    if (state.slide >= items.length) state.slide = 0;
    var it = items[state.slide];
    var hue = Store.catalog.tone(it.id) % 360;
    var c1 = 'hsl(' + hue + ' 52% 32%)';
    var c2 = 'hsl(' + ((hue + 42) % 360) + ' 58% 17%)';
    var label = it.type === 'book' ? 'Pilihan Pustakawan' : it.type === 'video' ? 'Video Pilihan' : 'Audio Pilihan';

    return '<section class="hero" id="hero">' +
      '<div class="hero-slide" style="--c1:' + c1 + ';--c2:' + c2 + '">' +
        '<div class="hero-copy">' +
          '<span class="hero-eyebrow">' + label + '</span>' +
          '<h2 class="hero-title">' + esc(it.title) + '</h2>' +
          '<p class="hero-meta">' + esc(it.author) + ' · ' + it.year + ' · ' + esc(it.category) + '</p>' +
          '<p class="hero-desc">' + esc(it.synopsis) + '</p>' +
          '<a class="hero-cta" href="#/item/' + it.id + '">' +
            (it.type === 'book' ? 'Baca sekarang' : 'Lihat koleksi') +
            ' <span aria-hidden="true">→</span></a>' +
        '</div>' +
        '<div class="hero-art"><div class="hero-cover">' +
          '<span class="hc-title">' + esc(it.title) + '</span>' +
          '<span class="hc-author">' + esc(it.author) + '</span>' +
        '</div></div>' +
      '</div>' +
      '<button class="hero-arrow prev" data-action="slide" data-dir="-1" aria-label="Slide sebelumnya">‹</button>' +
      '<button class="hero-arrow next" data-action="slide" data-dir="1" aria-label="Slide berikutnya">›</button>' +
      '<div class="hero-dots">' + items.map(function (x, i) {
        return '<button data-action="dot" data-idx="' + i + '" class="' + (i === state.slide ? 'active' : '') +
          '" aria-label="Slide ' + (i + 1) + '"></button>';
      }).join('') + '</div>' +
      '</section>';
  }

  function paintHero() {
    var host = document.getElementById('hero');
    if (!host) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = heroHTML();
    host.replaceWith(tmp.firstElementChild);
  }

  /* ------------------------------------------------------------------ beranda */

  function continueSection() {
    if (!Store.auth.isLoggedIn()) return '';
    var rows = Store.reading.continueList();
    if (!rows.length) return '';
    var cards = rows.slice(0, 6).map(function (r) {
      var pct = Math.round(((r.page + 1) / r.total) * 100);
      return cardHTML(r.item, { progress: pct });
    }).join('');
    return '<div class="section-head"><h2>Lanjut baca</h2><span class="spacer"></span>' +
      '<a class="link-more" href="#/rak">Rak pinjam</a></div>' +
      '<div class="grid">' + cards + '</div>' +
      '<div style="height:28px"></div>';
  }

  function viewHome() {
    var facets = Store.catalog.facets();
    var html = '<div class="wrap">' +
      '<div class="filters" id="filters">' +
        '<div class="pills" id="type-pills">' + typePills() + '</div>' +
        '<span class="spacer"></span>' +
        selectHTML('category', 'Kategori', facets.categories, state.category) +
        selectHTML('author', 'Pengarang', facets.authors, state.author) +
        selectHTML('year', 'Tahun terbit', facets.years, state.year) +
        '<span class="filter-label" id="result-count"></span>' +
      '</div>' +
      heroHTML() +
      continueSection() +
      '<div class="section-head"><h2>Rekomendasi</h2><span class="spacer"></span>' +
        '<div class="select-wrap"><select data-filter="sort" aria-label="Urutkan">' +
          '<option value="newest"' + (state.sort === 'newest' ? ' selected' : '') + '>Terbaru</option>' +
          '<option value="rating"' + (state.sort === 'rating' ? ' selected' : '') + '>Rating tertinggi</option>' +
          '<option value="title"' + (state.sort === 'title' ? ' selected' : '') + '>Judul A–Z</option>' +
        '</select></div>' +
      '</div>' +
      '<div id="results"></div>' +
      '</div>';

    return {
      html: html,
      title: 'Pustakaku — Perpustakaan Digital',
      mount: function () {
        paintResults();
        startHeroTimer();
      }
    };
  }

  function paintResults() {
    var host = document.getElementById('results');
    if (!host) return;
    var rows = filteredRows();
    host.innerHTML = gridHTML(rows);
    var count = document.getElementById('result-count');
    if (count) count.textContent = rows.length + ' koleksi';
    var pills = document.getElementById('type-pills');
    if (pills) pills.innerHTML = typePills();
    var hero = document.getElementById('hero');
    if (hero) hero.hidden = !(state.type === 'all' && !state.category && !state.author && !state.year);
  }

  function startHeroTimer() {
    clearTimers();
    if (!document.getElementById('hero')) return;
    timers.push(setInterval(function () {
      var items = Store.catalog.featured();
      state.slide = (state.slide + 1) % Math.max(items.length, 1);
      paintHero();
      startHeroTimer();
    }, 7000));
  }

  function clearTimers() {
    timers.forEach(function (t) { clearInterval(t); clearTimeout(t); });
    timers = [];
  }

  /* ------------------------------------------------------------------ pencarian */

  function viewSearch(query) {
    var rows = Store.catalog.list({ q: query, sort: state.sort });
    var html = '<div class="wrap">' +
      '<div class="page-head"><h1>Hasil pencarian</h1>' +
      '<p>' + (query ? '“' + esc(query) + '” · ' + rows.length + ' koleksi ditemukan'
        : 'Ketik judul, pengarang, atau kategori di kolom pencarian.') + '</p></div>' +
      (query ? gridHTML(rows) : '') +
      '</div>';
    return { html: html, title: 'Cari: ' + query + ' — Pustakaku', mount: function () {} };
  }

  /* ------------------------------------------------------------------ detail */

  function viewItem(id) {
    var item = Store.catalog.get(id);
    if (!item) return notFound();

    var loggedIn = Store.auth.isLoggedIn();
    var borrowed = loggedIn && Store.loans.isBorrowed(id);
    var saved = loggedIn && Store.favorites.has(id);
    var prog = loggedIn ? Store.reading.progress(id) : null;
    var related = Store.catalog.list({ category: item.category }).filter(function (x) { return x.id !== item.id; }).slice(0, 6);

    var primary;
    if (item.type === 'book') {
      primary = '<a class="btn primary" href="#/baca/' + item.id + '">' +
        (prog && prog.page > 0 && !prog.finishedAt ? 'Lanjut baca' : 'Baca sekarang') + '</a>';
    } else {
      primary = '<button class="btn primary" data-action="play" data-id="' + item.id + '">Putar cuplikan</button>';
    }

    var borrowBtn = item.type === 'book'
      ? (borrowed
        ? '<button class="btn on" data-action="return" data-id="' + item.id + '">Ada di rak · Kembalikan</button>'
        : '<button class="btn" data-action="borrow" data-id="' + item.id + '">Pinjam 7 hari</button>')
      : '';

    var specs = '<dl class="specs">' +
      '<div><dt>Penerbit</dt><dd>' + esc(item.publisher || '—') + '</dd></div>' +
      '<div><dt>Tahun terbit</dt><dd>' + item.year + '</dd></div>' +
      '<div><dt>Kategori</dt><dd>' + esc(item.category) + '</dd></div>' +
      '<div><dt>' + (item.type === 'book' ? 'Cuplikan' : 'Durasi') + '</dt><dd>' +
        (item.type === 'book' ? item.pages + ' halaman' : esc(item.duration || '—')) + '</dd></div>' +
      '</dl>';

    var html = '<div class="wrap">' +
      '<button class="back-link" data-action="back">← Kembali</button>' +
      '<div class="detail">' +
        '<div class="detail-cover">' + coverHTML(item) + '</div>' +
        '<div class="detail-info">' +
          '<span class="eyebrow">' + Store.catalog.typeLabel(item.type) + ' · ' + esc(item.category) + '</span>' +
          '<h1>' + esc(item.title) + '</h1>' +
          '<p class="byline">oleh <strong>' + esc(item.author) + '</strong></p>' +
          '<div class="rating-row">' + starsHTML(item.rating) +
            '<span class="rating-num">' + (item.rating || 0).toFixed(1) + '</span>' +
            '<span class="rating-sub">' + (item.voters || 0) + ' penilaian</span></div>' +
          '<p class="synopsis">' + esc(item.synopsis) + '</p>' +
          specs +
          '<div class="actions">' + primary + borrowBtn +
            '<button class="btn ghost' + (saved ? ' on' : '') + '" data-action="fav" data-id="' + item.id + '">' +
              (saved ? 'Tersimpan' : 'Simpan') + '</button>' +
          '</div>' +
          (prog && prog.page > 0 && !prog.finishedAt
            ? '<p class="tag-note" style="margin-top:14px">Terakhir dibaca halaman ' + (prog.page + 1) + ' dari ' + prog.total + '.</p>'
            : '') +
          (prog && prog.finishedAt
            ? '<p class="tag-note" style="margin-top:14px">Sudah selesai dibaca pada ' + fmtDate(prog.finishedAt) + '.</p>'
            : '') +
        '</div>' +
      '</div>' +
      (related.length
        ? '<div class="related"><div class="section-head"><h2>Koleksi serupa</h2>' +
          '<span class="spacer"></span><a class="link-more" href="#/beranda">Semua koleksi</a></div>' +
          '<div class="grid">' + related.map(function (r) { return cardHTML(r); }).join('') + '</div></div>'
        : '') +
      '</div>';

    return { html: html, title: item.title + ' — Pustakaku', mount: function () {} };
  }

  /* ------------------------------------------------------------------ pembaca */

  function viewReader(id) {
    var item = Store.catalog.get(id);
    if (!item) return notFound();
    if (item.type !== 'book') {
      return {
        html: '<div class="wrap"><div class="empty"><span class="emoji">🎧</span>' +
          '<h3>Koleksi ini bukan buku</h3><p>Pembaca teks hanya tersedia untuk koleksi buku. ' +
          'Video dan audio punya halaman tersendiri.</p>' +
          '<a class="btn" href="#/item/' + item.id + '">Kembali ke detail</a></div></div>',
        title: item.title + ' — Pustakaku', mount: function () {}
      };
    }

    var total = item.content.length;
    var loggedIn = Store.auth.isLoggedIn();
    var prog = loggedIn ? Store.reading.progress(id) : null;
    var startPage = prog ? Math.min(prog.page, total - 1) : 0;

    var html = '<div class="reader-shell">' +
      '<div class="reader-bar">' +
        '<button class="icon-btn" data-action="back" aria-label="Kembali">' +
          '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 19l-7-7 7-7"/></svg>' +
        '</button>' +
        '<div class="rt"><strong>' + esc(item.title) + '</strong><span>' + esc(item.author) + '</span></div>' +
        '<div class="font-ctl">' +
          '<button data-font="-1" aria-label="Perkecil teks">A−</button>' +
          '<button data-font="1" aria-label="Perbesar teks">A+</button>' +
        '</div>' +
      '</div>' +
      '<div class="reader-progress"><i id="read-bar"></i></div>' +
    '</div>' +
    '<div class="reader-page">' +
      '<h1>' + esc(item.title) + '</h1>' +
      '<p class="reader-by">' + esc(item.author) + ' · cuplikan ' + total + ' halaman</p>' +
      '<div class="reader-text" id="read-text" style="--fs:' + state.fs + '"></div>' +
      '<div class="reader-nav">' +
        '<button class="btn sm" id="read-prev">Sebelumnya</button>' +
        '<span class="reader-count" id="read-count"></span>' +
        '<button class="btn primary sm" id="read-next">Berikutnya</button>' +
      '</div>' +
      (loggedIn ? '' : '<p class="tag-note" style="margin-top:16px">Masuk untuk menyimpan posisi bacaan dan riwayat.</p>') +
    '</div>';

    return {
      html: html,
      title: item.title + ' — Pustakaku',
      mount: function () { mountReader(item, startPage); }
    };
  }

  function mountReader(item, startPage) {
    var total = item.content.length;
    var current = startPage;
    var textEl = document.getElementById('read-text');
    var bar = document.getElementById('read-bar');
    var counter = document.getElementById('read-count');
    var prevBtn = document.getElementById('read-prev');
    var nextBtn = document.getElementById('read-next');

    function paragraphs(pageText) {
      return pageText.split(/\n\n+/).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    }

    function paint(save) {
      textEl.style.setProperty('--fs', state.fs);
      textEl.innerHTML = paragraphs(item.content[current]);
      counter.textContent = 'Halaman ' + (current + 1) + ' dari ' + total;
      bar.style.width = (((current + 1) / total) * 100) + '%';
      prevBtn.disabled = current === 0;
      nextBtn.textContent = current === total - 1 ? 'Selesai' : 'Berikutnya';
      if (save && Store.auth.isLoggedIn()) {
        try { Store.reading.save(item.id, current, total); } catch (e) { /* sesi habis */ }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    prevBtn.addEventListener('click', function () {
      if (current > 0) { current--; paint(true); }
    });

    nextBtn.addEventListener('click', function () {
      if (current < total - 1) {
        current++;
        paint(true);
        return;
      }
      if (Store.auth.isLoggedIn()) {
        try { Store.reading.save(item.id, current, total); } catch (e) {}
        toast('Selesai membaca. Aktivitasmu masuk ke lini masa.', 'ok');
      } else {
        toast('Masuk dulu supaya aktivitas bacaan tercatat.');
      }
      location.hash = '#/item/' + item.id;
    });

    $$('[data-font]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var delta = Number(btn.dataset.font);
        state.fs = Math.min(1.5, Math.max(0.85, Math.round((state.fs + delta * 0.1) * 100) / 100));
        textEl.style.setProperty('--fs', state.fs);
      });
    });

    paint(true);
  }

  /* ------------------------------------------------------------------ lini masa */

  function commentHTML(c) {
    return '<div class="comment"><span class="avatar ' + (c.tone || 'tone-me') + '" style="width:26px;height:26px;font-size:10px">' +
      esc(initialsOf(c.name)) + '</span><div><b>' + esc(c.name) + '</b><br><span>' + esc(c.text) + '</span></div></div>';
  }

  function postHTML(p) {
    var open = !!openComments[p.id];
    var isBook = p.item.type === 'book';
    var action = p.action + (isBook ? ' buku' : ' koleksi');
    var comments = p.comments.map(commentHTML).join('');
    return '<article class="post" data-post="' + p.id + '">' +
      '<div class="post-head">' +
        '<span class="avatar ' + p.tone + '">' + esc(p.initials) + '</span>' +
        '<div class="post-who"><strong>' + esc(p.name) + (p.own ? ' · kamu' : '') + '</strong>' +
          '<span class="act">' + esc(action) + '</span></div>' +
        '<time class="post-time" title="' + esc(fmtLong(p.ts)) + '">' + esc(relTime(p.ts)) + '</time>' +
      '</div>' +
      '<div class="post-body">' +
        '<a class="post-cover" href="#/item/' + p.item.id + '">' + coverHTML(p.item) + '</a>' +
        '<div class="post-info">' +
          '<h3>' + esc(p.item.title) + '</h3>' +
          '<p class="au">' + esc(p.item.author) + '</p>' +
          '<div class="rt">' + starsHTML(p.item.rating) + '<span>' + (p.item.rating || 0).toFixed(1) + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="post-stats"><span>' + p.likeCount + ' menyukai</span><span>' + p.comments.length + ' komentar</span></div>' +
      '<div class="post-actions">' +
        '<button data-action="like" data-id="' + p.id + '" class="' + (p.liked ? 'liked' : '') + '">' + ICON.like + 'Suka</button>' +
        '<button data-action="comment-toggle" data-id="' + p.id + '">' + ICON.comment + 'Komentari</button>' +
      '</div>' +
      '<div class="comments"' + (open ? '' : ' hidden') + '>' +
        comments +
        '<form class="comment-form" data-id="' + p.id + '">' +
          '<input type="text" name="text" aria-label="Tulis komentar" placeholder="Tulis komentar…" maxlength="240">' +
          '<button class="btn sm primary" type="submit">Kirim</button>' +
        '</form>' +
      '</div>' +
      '</article>';
  }

  function viewFeed() {
    var posts = Store.social.feed();
    var html = '<div class="wrap narrow">' +
      '<div class="page-head"><h1>Lini Masa</h1>' +
      '<p>Aktivitas membaca dan meminjam dari seluruh anggota Pustakaku.</p></div>' +
      (posts.length
        ? '<div id="feed">' + posts.map(postHTML).join('') + '</div>'
        : '<div class="empty"><span class="emoji">📖</span><h3>Lini masa masih kosong</h3>' +
          '<p>Pinjam atau baca satu buku, aktivitasmu akan muncul di sini.</p>' +
          '<a class="btn" href="#/beranda">Jelajahi koleksi</a></div>') +
      '</div>';
    return { html: html, title: 'Lini Masa — Pustakaku', mount: function () {} };
  }

  function refreshPost(postId) {
    var el = document.querySelector('article[data-post="' + postId + '"]');
    if (!el) return;
    var fresh = Store.social.feed().filter(function (p) { return p.id === postId; })[0];
    if (!fresh) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = postHTML(fresh);
    el.replaceWith(tmp.firstElementChild);
  }

  /* ------------------------------------------------------------------ rak pinjam */

  function viewShelf() {
    var loans = Store.loans.active();
    var history = Store.loans.history();

    var loanHTML = loans.map(function (l) {
      var d = daysLeft(l.dueAt);
      return '<div class="loan">' +
        '<a class="loan-cover" href="#/item/' + l.item.id + '">' + coverHTML(l.item) + '</a>' +
        '<div class="loan-info"><h3>' + esc(l.item.title) + '</h3>' +
          '<p>' + esc(l.item.author) + ' · dipinjam ' + fmtDate(l.borrowedAt) + '</p>' +
          '<p style="margin-top:5px"><span class="badge ' + d.kind + '">' + esc(d.text) + '</span></p></div>' +
        '<a class="btn sm primary" href="#/baca/' + l.item.id + '">Baca</a>' +
        '<button class="btn sm" data-action="return" data-id="' + l.item.id + '">Kembalikan</button>' +
        '</div>';
    }).join('');

    var historyHTML = history.length
      ? history.map(function (h) {
        return '<div class="history-row">' +
          '<span class="h-title">' + esc(h.item.title) + '</span>' +
          '<span class="h-date">' + fmtDate(h.borrowedAt) + ' → ' + fmtDate(h.returnedAt) + '</span>' +
          '</div>';
      }).join('')
      : '<p class="tag-note">Belum ada riwayat pinjaman.</p>';

    var html = '<div class="wrap">' +
      '<div class="page-head"><h1>Rak Pinjam</h1><p>' + loans.length + ' buku sedang dipinjam, batas 7 hari per buku.</p></div>' +
      (loans.length
        ? '<div class="loan-list">' + loanHTML + '</div>'
        : '<div class="empty"><span class="emoji">📚</span><h3>Rak pinjam masih kosong</h3>' +
          '<p>Pinjam buku dari katalog, lalu baca langsung dari browser.</p>' +
          '<a class="btn primary" href="#/beranda">Jelajahi koleksi</a></div>') +
      '<div class="section-head" style="margin-top:32px"><h2>Riwayat</h2></div>' +
      '<div>' + historyHTML + '</div>' +
      '</div>';

    return { html: html, title: 'Rak Pinjam — Pustakaku', mount: function () {} };
  }

  /* ------------------------------------------------------------------ profil */

  function viewProfile() {
    var s = Store.profile.summary();
    var html = '<div class="wrap narrow">' +
      '<div class="profile-card">' +
        '<div class="profile-banner"></div>' +
        '<div class="profile-body">' +
          '<div class="profile-top">' +
            '<span class="profile-avatar">' + esc(s.initials) + '</span>' +
            '<div class="profile-id"><h1>' + esc(s.user.name) + '</h1><p>' + esc(s.user.email) + '</p></div>' +
            '<button class="btn sm" data-action="profile-edit">Ubah profil</button>' +
          '</div>' +
          '<div class="stats">' +
            '<div><b>' + s.borrowed + '</b><span>Sedang dipinjam</span></div>' +
            '<div><b>' + s.finished + '</b><span>Selesai dibaca</span></div>' +
            '<div><b>' + s.saved + '</b><span>Disimpan</span></div>' +
            '<div><b>' + s.posts + '</b><span>Aktivitas</span></div>' +
          '</div>' +
          '<div class="tabs" id="profile-tabs">' +
            '<button class="' + (state.profileTab === 'lini' ? 'active' : '') + '" data-action="profile-tab" data-tab="lini">Lini Masa</button>' +
            '<button class="' + (state.profileTab === 'buku' ? 'active' : '') + '" data-action="profile-tab" data-tab="buku">Disimpan</button>' +
          '</div>' +
          '<div class="profile-panel" id="profile-panel"></div>' +
        '</div>' +
      '</div>' +
      '<div class="profile-card edit-card" id="edit-card" hidden>' +
        '<div class="edit-head"><h2>Ubah profil</h2>' +
          '<button class="btn sm ghost" data-action="profile-edit">Tutup</button></div>' +
        '<form id="profile-form" novalidate>' +
          '<div class="aform-grid">' +
            aField('pname', 'Nama lengkap', s.user.name, { required: true }) +
            aField('pemail', 'Email', s.user.email, { required: true, type: 'email' }) +
            aField('ppass', 'Kata sandi baru', '', { type: 'password' }) +
          '</div>' +
          '<p class="afield-hint">Biarkan kosong kalau kata sandi tidak ingin diganti.</p>' +
          '<div class="aform-actions"><button class="btn primary" type="submit">Simpan profil</button></div>' +
        '</form>' +
        '<div class="danger-zone">' +
          '<div><strong>Hapus akun</strong>' +
            '<p>Pinjaman, riwayat baca, dan aktivitas ikut terhapus permanen.</p></div>' +
          '<button class="btn danger" data-action="profile-delete">Hapus akun</button>' +
        '</div>' +
      '</div>' +
      '<p class="tag-note" style="margin-top:18px">Bergabung ' + fmtDate(s.user.joined) + '.</p>' +
      '</div>';

    return {
      html: html, title: 'Profil — Pustakaku',
      mount: function () { paintProfilePanel(); }
    };
  }

  function paintProfilePanel() {
    var host = document.getElementById('profile-panel');
    if (!host) return;
    if (state.profileTab === 'buku') {
      var saved = Store.favorites.list();
      host.innerHTML = saved.length
        ? '<div class="grid">' + saved.map(function (it) { return cardHTML(it); }).join('') + '</div>'
        : '<div class="empty"><span class="emoji">🔖</span><h3>Belum ada koleksi disimpan</h3>' +
          '<p>Tekan “Simpan” pada halaman detail koleksi untuk menyimpannya di sini.</p></div>';
      return;
    }
    var posts = Store.social.ownPosts();
    host.innerHTML = posts.length
      ? posts.map(function (p) {
        return '<div class="history-row"><span class="h-title">' + esc(p.action) + ' — ' + esc(p.item.title) + '</span>' +
          '<span class="h-date">' + esc(relTime(p.ts)) + '</span></div>';
      }).join('')
      : '<div class="empty"><span class="emoji">✨</span><h3>Belum ada aktivitas</h3>' +
        '<p>Mulai pinjam atau baca satu buku untuk mengisi lini masa profilmu.</p>' +
        '<a class="btn primary" href="#/beranda">Cari buku</a></div>';
  }

  /* ------------------------------------------------------------------ masuk / daftar */

  function viewAuth(mode) {
    var isLogin = mode === 'masuk';
    var html = '<div class="auth-shell"><div class="auth-card">' +
      '<span class="auth-mark">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 0 20 17.5z"/></svg>' +
      '</span>' +
      '<h1>' + (isLogin ? 'Masuk ke Pustakaku' : 'Buat akun Pustakaku') + '</h1>' +
      '<p class="auth-sub">' + (isLogin
        ? 'Lanjutkan bacaan, pinjaman, dan aktivitasmu.'
        : 'Satu akun untuk meminjam, membaca, dan berbagi aktivitas.') + '</p>' +
      '<div class="seg">' +
        '<a href="#/masuk" class="' + (isLogin ? 'active' : '') + '">Masuk</a>' +
        '<a href="#/daftar" class="' + (!isLogin ? 'active' : '') + '">Daftar</a>' +
      '</div>' +
      '<div class="form-note" id="auth-note" hidden></div>' +
      '<form id="auth-form" data-mode="' + (isLogin ? 'login' : 'register') + '" novalidate>' +
        (!isLogin ? '<div class="field"><label for="f-name">Nama lengkap</label>' +
          '<input id="f-name" name="name" type="text" autocomplete="name"></div>' : '') +
        '<div class="field"><label for="f-email">Email</label>' +
          '<input id="f-email" name="email" type="email" autocomplete="email"></div>' +
        '<div class="field"><label for="f-pass">Kata sandi</label>' +
          '<input id="f-pass" name="password" type="password" autocomplete="' + (isLogin ? 'current-password' : 'new-password') + '">' +
          (!isLogin ? '<p class="hint">Minimal 6 karakter.</p>' : '') + '</div>' +
        '<button class="btn primary" type="submit">' + (isLogin ? 'Masuk' : 'Buat akun') + '</button>' +
      '</form>' +
      (isLogin
        ? '<p class="auth-hint">Akun admin contoh: <b>' + esc(Store.auth.adminSeed.email) + '</b> · <b>' +
          esc(Store.auth.adminSeed.password) + '</b></p>'
        : '') +
      '</div></div>';

    return {
      html: html,
      title: (isLogin ? 'Masuk' : 'Daftar') + ' — Pustakaku',
      mount: function () {
        var form = document.getElementById('auth-form');
        var note = document.getElementById('auth-note');
        if (mode === 'masuk' && state.registeredEmail) {
          document.getElementById('f-email').value = state.registeredEmail;
          note.textContent = 'Akun berhasil dibuat. Silakan masuk dengan kata sandi kamu.';
          note.className = 'form-note ok';
          note.hidden = false;
          document.getElementById('f-pass').focus();
          state.registeredEmail = null;
        }
        form.addEventListener('submit', async function (e) {
          e.preventDefault();
          var data = {
            name: form.name ? form.name.value : '',
            email: form.email.value,
            password: form.password.value
          };
          var submitBtn = form.querySelector('button[type="submit"]');
          submitBtn.disabled = true;
          try {
            if (form.dataset.mode === 'register') {
              await Store.auth.register(data);
              state.registeredEmail = data.email.trim();
              toast('Akun dibuat. Silakan masuk.', 'ok');
              location.hash = '#/masuk';
            } else {
              var account = await Store.auth.login(data);
              toast('Selamat datang, ' + account.name.split(' ')[0] + '.', 'ok');
              location.hash = account.role === 'admin' ? '#/admin' : '#/beranda';
            }
          } catch (err) {
            note.textContent = err.message || 'Terjadi kesalahan.';
            note.className = 'form-note';
            note.hidden = false;
            submitBtn.disabled = false;
          }
        });
      }
    };
  }

  /* ------------------------------------------------------------------ 404 */

  function notFound() {
    return {
      html: '<div class="wrap"><div class="empty"><span class="emoji">🫥</span>' +
        '<h3>Koleksi tidak ditemukan</h3><p>Tautan mungkin sudah berubah atau koleksinya dihapus.</p>' +
        '<a class="btn primary" href="#/beranda">Kembali ke beranda</a></div></div>',
      title: 'Tidak ditemukan — Pustakaku', mount: function () {}
    };
  }

  /* ------------------------------------------------------------------ panel admin */

  var adminState = { q: '', type: 'all' };

  function adminShell(key, title, subtitle, body, headActions) {
    var user = Store.auth.current();
    var nav = [
      ['dasbor', '#/admin', 'Dasbor', '▦'],
      ['koleksi', '#/admin/koleksi', 'Koleksi', '▤'],
      ['anggota', '#/admin/anggota', 'Anggota', '☺'],
      ['pinjaman', '#/admin/pinjaman', 'Pinjaman', '⇄'],
      ['lini-masa', '#/admin/lini-masa', 'Lini Masa', '◷']
    ];
    return '<div class="admin-shell">' +
      '<aside class="admin-side">' +
        '<a class="admin-brand" href="#/admin">' +
          '<span class="admin-logo">P</span>' +
          '<span class="admin-word">Pustakaku<em>admin</em></span>' +
        '</a>' +
        '<nav class="admin-nav">' + nav.map(function (n) {
          return '<a href="' + n[1] + '" class="' + (n[0] === key ? 'active' : '') + '">' +
            '<i>' + n[3] + '</i>' + n[2] + '</a>';
        }).join('') + '</nav>' +
        '<div class="admin-side-foot">' +
          '<a class="admin-side-link" href="#/beranda">← Lihat situs</a>' +
          '<button class="admin-side-link danger" data-action="logout">Keluar</button>' +
        '</div>' +
      '</aside>' +
      '<div class="admin-main">' +
        '<header class="admin-top">' +
          '<div><h1>' + esc(title) + '</h1><p>' + esc(subtitle) + '</p></div>' +
          '<div class="admin-top-right">' + (headActions || '') +
            '<div class="admin-who">' +
              '<span class="admin-ava">' + esc(initialsOf(user.name)) + '</span>' +
              '<div><strong>' + esc(user.name) + '</strong><span>Admin</span></div>' +
            '</div>' +
          '</div>' +
        '</header>' +
        '<div class="admin-body">' + body + '</div>' +
      '</div>' +
    '</div>';
  }

  function adminDash() {
    var s = Store.admin.stats();
    var loans = Store.admin.loans().slice(0, 5);
    var feed = Store.admin.feed().slice(0, 5);
    var cards = [
      ['Koleksi', s.items, s.books + ' buku · ' + s.videos + ' video · ' + s.audios + ' audio'],
      ['Anggota', s.users, s.admins + ' admin terdaftar'],
      ['Pinjaman aktif', s.activeLoans, 'batas 7 hari per buku'],
      ['Postingan', s.posts, 'tampil di lini masa']
    ];
    var body =
      '<div class="stat-grid">' + cards.map(function (c) {
        return '<div class="stat-card"><span class="stat-label">' + c[0] + '</span>' +
          '<strong class="stat-value">' + c[1] + '</strong>' +
          '<span class="stat-note">' + esc(c[2]) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="admin-cols">' +
        '<section class="panel"><div class="panel-head"><h2>Pinjaman terbaru</h2>' +
          '<a href="#/admin/pinjaman" class="panel-link">Semua</a></div>' +
          (loans.length
            ? '<div class="mini-list">' + loans.map(function (l) {
              var d = daysLeft(l.dueAt);
              return '<div class="mini-row"><div><strong>' + esc(l.item.title) + '</strong>' +
                '<span>' + esc(l.userName) + '</span></div>' +
                '<span class="badge ' + d.kind + '">' + esc(d.text) + '</span></div>';
            }).join('') + '</div>'
            : '<p class="panel-empty">Belum ada pinjaman terbaru.</p>') +
        '</section>' +
        '<section class="panel"><div class="panel-head"><h2>Aktivitas terbaru</h2>' +
          '<a href="#/admin/lini-masa" class="panel-link">Semua</a></div>' +
          (feed.length
            ? '<div class="mini-list">' + feed.map(function (p) {
              return '<div class="mini-row"><div><strong>' + esc(p.name) + '</strong>' +
                '<span>' + esc(p.action) + ' — ' + esc(p.item.title) + '</span></div>' +
                '<span class="mini-time">' + esc(relTime(p.ts)) + '</span></div>';
            }).join('') + '</div>'
            : '<p class="panel-empty">Belum ada aktivitas.</p>') +
        '</section>' +
      '</div>';

    return {
      html: adminShell('dasbor', 'Dasbor', 'Ringkasan koleksi, anggota, dan aktivitas Pustakaku.', body,
        '<a class="abtn primary" href="#/admin/koleksi/baru">+ Tambah koleksi</a>'),
      title: 'Dasbor Admin — Pustakaku',
      mount: function () {}
    };
  }

  function adminRows() {
    var rows = Store.catalog.list({ q: adminState.q, type: adminState.type, sort: 'title' });
    if (!rows.length) return '<tr><td colspan="7" class="tbl-empty">Tidak ada koleksi yang cocok.</td></tr>';
    return rows.map(function (it) {
      return '<tr>' +
        '<td><div class="tbl-cover" style="' + coverStyle(it) + '">' +
          '<span>' + esc(it.title.charAt(0)) + '</span></div></td>' +
        '<td><div class="tbl-title">' + esc(it.title) + '</div>' +
          '<div class="tbl-sub">' + esc(it.author) + '</div></td>' +
        '<td><span class="chip chip-' + it.type + '">' + Store.catalog.typeLabel(it.type) + '</span></td>' +
        '<td class="col-md">' + esc(it.category) + '</td>' +
        '<td class="col-md">' + it.year + '</td>' +
        '<td class="col-md">' + (it.rating || 0).toFixed(1) + '</td>' +
        '<td class="tbl-actions">' +
          '<a class="abtn sm" href="#/admin/koleksi/' + it.id + '">Ubah</a>' +
          '<button class="abtn sm danger" data-action="admin-del-item" data-id="' + it.id + '">Hapus</button>' +
        '</td></tr>';
    }).join('');
  }

  function adminKoleksi() {
    var body =
      '<div class="admin-toolbar">' +
        '<input id="ak-q" class="ainput" type="search" placeholder="Cari judul atau penulis" value="' + esc(adminState.q) + '">' +
        '<select id="ak-type" class="ainput" aria-label="Jenis koleksi">' +
          [['all', 'Semua jenis'], ['book', 'Buku'], ['video', 'Video'], ['audio', 'Audio']].map(function (o) {
            return '<option value="' + o[0] + '"' + (adminState.type === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        '<span class="admin-count" id="ak-count"></span>' +
        '<a class="abtn primary" href="#/admin/koleksi/baru">+ Tambah koleksi</a>' +
      '</div>' +
      '<div class="panel table-wrap">' +
        '<table class="atable"><thead><tr>' +
          '<th></th><th>Judul</th><th>Jenis</th>' +
          '<th class="col-md">Kategori</th><th class="col-md">Tahun</th><th class="col-md">Rating</th><th>Aksi</th>' +
        '</tr></thead><tbody id="ak-rows">' + adminRows() + '</tbody></table>' +
      '</div>';

    return {
      html: adminShell('koleksi', 'Koleksi', 'Tambah, ubah, dan hapus isi katalog.', body),
      title: 'Koleksi — Admin Pustakaku',
      mount: function () {
        var q = document.getElementById('ak-q');
        var type = document.getElementById('ak-type');
        function refresh() {
          document.getElementById('ak-rows').innerHTML = adminRows();
          document.getElementById('ak-count').textContent =
            Store.catalog.list({ q: adminState.q, type: adminState.type }).length + ' koleksi';
        }
        q.addEventListener('input', function () { adminState.q = q.value; refresh(); });
        type.addEventListener('change', function () { adminState.type = type.value; refresh(); });
        refresh();
      }
    };
  }

  function adminItemForm(id) {
    var existing = id ? Store.catalog.get(id) : null;
    if (id && !existing) return notFound();
    var it = existing || {
      type: 'book', title: '', author: '', publisher: '', year: new Date().getFullYear(),
      category: '', rating: 0, synopsis: '', content: [], duration: '', featured: false
    };
    var cats = Store.catalog.facets().categories;

    var body =
      '<form class="panel aform" id="item-form" novalidate data-id="' + (existing ? existing.id : '') + '">' +
        '<div class="aform-grid">' +
          '<div class="afield"><label for="f-type">Jenis koleksi</label>' +
            '<select id="f-type" name="type">' +
              [['book', 'Buku'], ['video', 'Video'], ['audio', 'Audio']].map(function (o) {
                return '<option value="' + o[0] + '"' + (it.type === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
              }).join('') +
            '</select></div>' +
          aField('title', 'Judul', it.title, { required: true }) +
          aField('author', 'Penulis / pencipta', it.author, { required: true }) +
          aField('publisher', 'Penerbit', it.publisher) +
          aField('year', 'Tahun terbit', it.year, { required: true, type: 'number' }) +
          '<div class="afield"><label for="f-category">Kategori</label>' +
            '<input id="f-category" name="category" list="cat-list" value="' + esc(it.category) + '" required>' +
            '<datalist id="cat-list">' + cats.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist>' +
          '</div>' +
          aField('rating', 'Rating (0–5)', it.rating, { type: 'number', step: '0.1' }) +
          '<div class="afield only-media"><label for="f-duration">Durasi</label>' +
            '<input id="f-duration" name="duration" value="' + esc(it.duration || '') + '"></div>' +
        '</div>' +
        '<div class="afield"><label for="f-synopsis">Sinopsis</label>' +
          '<textarea id="f-synopsis" name="synopsis" rows="3">' + esc(it.synopsis) + '</textarea></div>' +
        '<div class="afield only-book"><label for="f-content">Isi cuplikan</label>' +
          '<textarea id="f-content" name="content" rows="10">' + esc((it.content || []).join('\n\n---\n\n')) + '</textarea>' +
          '<p class="afield-hint">Pisahkan halaman dengan satu baris berisi <code>---</code>.</p></div>' +
        '<label class="acheck"><input type="checkbox" name="featured"' + (it.featured ? ' checked' : '') + '>' +
          ' Tampilkan di carousel beranda</label>' +
        '<div class="aform-actions">' +
          '<button class="abtn primary" type="submit">' + (existing ? 'Simpan perubahan' : 'Tambah koleksi') + '</button>' +
          '<a class="abtn" href="#/admin/koleksi">Batal</a>' +
        '</div>' +
      '</form>';

    return {
      html: adminShell('koleksi', existing ? 'Ubah koleksi' : 'Koleksi baru',
        existing ? existing.title : 'Isi data koleksi lalu simpan.', body),
      title: (existing ? 'Ubah' : 'Tambah') + ' koleksi — Admin Pustakaku',
      mount: function () {
        var form = document.getElementById('item-form');
        var typeSel = document.getElementById('f-type');

        function syncType() {
          var isBook = typeSel.value === 'book';
          $$('.only-book', form).forEach(function (el) { el.hidden = !isBook; });
          $$('.only-media', form).forEach(function (el) { el.hidden = isBook; });
        }
        typeSel.addEventListener('change', syncType);
        syncType();

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var data = {
            type: typeSel.value,
            title: form.title.value,
            author: form.author.value,
            publisher: form.publisher.value,
            year: form.year.value,
            category: form.category.value,
            rating: form.rating.value,
            duration: form.duration.value,
            synopsis: form.synopsis.value,
            content: form.content ? form.content.value : '',
            featured: form.featured.checked
          };
          try {
            if (form.dataset.id) {
              Store.catalog.update(form.dataset.id, data);
              toast('Perubahan koleksi disimpan.', 'ok');
            } else {
              Store.catalog.create(data);
              toast('Koleksi baru ditambahkan.', 'ok');
            }
            location.hash = '#/admin/koleksi';
          } catch (err) {
            toast(err.message || 'Gagal menyimpan koleksi.', 'warn');
          }
        });
      }
    };
  }

  function adminAnggota() {
    var users = Store.admin.users();
    var me = Store.auth.current();
    var rows = users.map(function (u) {
      var isMe = u.id === me.id;
      return '<tr>' +
        '<td><div class="tbl-title">' + esc(u.name) +
          (isMe ? ' <span class="chip chip-me">kamu</span>' : '') + '</div>' +
          '<div class="tbl-sub">' + esc(u.email) + '</div></td>' +
        '<td><span class="chip ' + (u.role === 'admin' ? 'chip-admin' : 'chip-me') + '">' +
          (u.role === 'admin' ? 'Admin' : 'Anggota') + '</span></td>' +
        '<td class="col-md">' + fmtDate(u.joined) + '</td>' +
        '<td class="col-md">' + u.loans + '</td>' +
        '<td class="col-md">' + u.finished + '</td>' +
        '<td>' + (u.blocked
          ? '<span class="chip chip-block">Diblokir</span>'
          : '<span class="chip chip-ok">Aktif</span>') + '</td>' +
        '<td class="tbl-actions">' +
          (u.role === 'admin' || isMe ? '<span class="tbl-na">—</span>' :
            '<button class="abtn sm" data-action="admin-block" data-id="' + u.id + '" data-blocked="' + (u.blocked ? 0 : 1) + '">' +
              (u.blocked ? 'Aktifkan' : 'Blokir') + '</button>' +
            '<button class="abtn sm danger" data-action="admin-del-user" data-id="' + u.id + '">Hapus</button>') +
        '</td></tr>';
    }).join('');

    var body = '<div class="admin-toolbar"><span class="admin-count" style="margin:0">' +
      users.length + ' akun terdaftar</span></div>' +
      '<div class="panel table-wrap"><table class="atable"><thead><tr>' +
        '<th>Nama</th><th>Peran</th>' +
        '<th class="col-md">Bergabung</th><th class="col-md">Pinjam</th><th class="col-md">Selesai</th>' +
        '<th>Status</th><th>Aksi</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';

    return {
      html: adminShell('anggota', 'Anggota', 'Kelola akun yang mendaftar di Pustakaku.', body),
      title: 'Anggota — Admin Pustakaku',
      mount: function () {}
    };
  }

  function adminPinjaman() {
    var rows = Store.admin.loans();
    var body = rows.length
      ? '<div class="panel table-wrap"><table class="atable"><thead><tr>' +
          '<th>Anggota</th><th>Koleksi</th>' +
          '<th class="col-md">Dipinjam</th><th class="col-md">Batas</th><th>Status</th><th>Aksi</th>' +
        '</tr></thead><tbody>' + rows.map(function (l) {
          var d = daysLeft(l.dueAt);
          return '<tr>' +
            '<td><div class="tbl-title">' + esc(l.userName) + '</div>' +
              '<div class="tbl-sub">' + esc(l.email) + '</div></td>' +
            '<td>' + esc(l.item.title) + '</td>' +
            '<td class="col-md">' + fmtDate(l.borrowedAt) + '</td>' +
            '<td class="col-md">' + fmtDate(l.dueAt) + '</td>' +
            '<td><span class="badge ' + d.kind + '">' + esc(d.text) + '</span></td>' +
            '<td class="tbl-actions">' +
              '<button class="abtn sm" data-action="admin-return-loan" data-id="' + l.userId + '" data-item="' + l.itemId + '">' +
                'Kembalikan</button>' +
            '</td></tr>';
        }).join('') + '</tbody></table></div>'
      : '<div class="panel panel-empty">Belum ada pinjaman aktif.</div>';

    return {
      html: adminShell('pinjaman', 'Pinjaman', rows.length + ' pinjaman sedang berjalan.', body),
      title: 'Pinjaman — Admin Pustakaku',
      mount: function () {}
    };
  }

  function adminFeed() {
    var posts = Store.admin.feed();
    var body = posts.length
      ? '<div class="admin-feed">' + posts.map(function (p) {
          return '<article class="afeed-item">' +
            '<span class="avatar ' + p.tone + '">' + esc(p.initials) + '</span>' +
            '<div class="afeed-main">' +
              '<div class="afeed-top"><strong>' + esc(p.name) + '</strong>' +
                '<span class="afeed-act">' + esc(p.action) + ' · ' + esc(p.item.title) + '</span>' +
                '<time>' + esc(relTime(p.ts)) + '</time></div>' +
              '<div class="afeed-meta">' + p.likeCount + ' suka · ' + p.comments.length + ' komentar' +
                (p.seed ? ' · <span class="chip chip-seed">contoh</span>' : '') + '</div>' +
            '</div>' +
            '<button class="abtn sm danger" data-action="admin-del-post" data-id="' + p.id + '">Hapus</button>' +
          '</article>';
        }).join('') + '</div>'
      : '<div class="panel panel-empty">Belum ada postingan di lini masa.</div>';

    return {
      html: adminShell('lini-masa', 'Lini Masa', 'Moderasi aktivitas anggota.', body),
      title: 'Lini Masa — Admin Pustakaku',
      mount: function () {}
    };
  }

  function viewAdminRoute(seg) {
    var page = seg[0] || 'dasbor';
    if (page === 'dasbor') return adminDash();
    if (page === 'koleksi' && seg[1] === 'baru') return adminItemForm(null);
    if (page === 'koleksi' && seg[1]) return adminItemForm(seg[1]);
    if (page === 'koleksi') return adminKoleksi();
    if (page === 'anggota') return adminAnggota();
    if (page === 'pinjaman') return adminPinjaman();
    if (page === 'lini-masa') return adminFeed();
    return notFound();
  }

  /* ------------------------------------------------------------------ router */

  function parseHash() {
    var raw = location.hash.replace(/^#/, '') || '/beranda';
    var parts = raw.split('?');
    var seg = parts[0].split('/').filter(Boolean);
    return { seg: seg, params: new URLSearchParams(parts[1] || '') };
  }

  var lastRoute = '';

  function render() {
    clearTimers();
    closePopovers();

    var parsed = parseHash();
    var seg = parsed.seg;
    var name = seg[0] || 'beranda';
    var user = Store.auth.current();
    var loggedIn = !!user;
    var isAdmin = loggedIn && user.role === 'admin';
    var guarded = { 'lini-masa': 1, 'rak': 1, 'profil': 1 };

    if (guarded[name] && !loggedIn) {
      location.hash = '#/masuk';
      return;
    }
    if ((name === 'masuk' || name === 'daftar') && loggedIn) {
      location.hash = isAdmin ? '#/admin' : '#/beranda';
      return;
    }
    if (name === 'admin' && !isAdmin) {
      location.hash = loggedIn ? '#/beranda' : '#/masuk';
      return;
    }

    var out;
    if (name === 'admin') out = viewAdminRoute(seg.slice(1));
    else if (name === 'beranda') out = viewHome();
    else if (name === 'cari') out = viewSearch(parsed.params.get('q') || '');
    else if (name === 'item') out = viewItem(seg[1]);
    else if (name === 'baca') out = viewReader(seg[1]);
    else if (name === 'lini-masa') out = viewFeed();
    else if (name === 'rak') out = viewShelf();
    else if (name === 'profil') out = viewProfile();
    else if (name === 'masuk' || name === 'daftar') out = viewAuth(name);
    else out = notFound();

    viewEl.innerHTML = out.html;
    document.title = out.title || 'Pustakaku';
    if (out.mount) out.mount();

    updateChrome(name);
    document.body.classList.toggle('reading', name === 'baca');
    document.body.classList.toggle('admin-mode', name === 'admin');
    if (lastRoute !== name) window.scrollTo(0, 0);
    lastRoute = name;

    if (name === 'cari') searchInput.value = parsed.params.get('q') || '';
  }

  /* ------------------------------------------------------------------ chrome */

  function updateChrome(routeName) {
    var user = Store.auth.current();

    avatarBtn.classList.toggle('is-admin', !!user && user.role === 'admin');
    avatarBtn.innerHTML = user
      ? esc(initialsOf(user.name))
      : '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.6 20c.9-3.5 3.9-5.4 7.4-5.4s6.5 1.9 7.4 5.4"/></svg>';

    if (user) {
      accountMenu.innerHTML =
        '<div class="pop-hero">' +
          '<span class="avatar-lg">' + esc(initialsOf(user.name)) + '</span>' +
          '<strong>' + esc(user.name) + '</strong>' +
          '<span class="pop-mail">' + esc(user.email) + '</span>' +
        '</div>' +
        (user.role === 'admin'
          ? '<a class="pop-cta pop-cta-admin" href="#/admin" data-action="close-pop">Buka panel admin</a>'
          : '') +
        '<a class="pop-cta" href="#/profil" data-action="close-pop">Lihat profil</a>' +
        '<div class="pop-quick">' +
          '<a href="#/rak" data-action="close-pop"><span class="qico">▤</span>Rak Pinjam</a>' +
          '<a href="#/lini-masa" data-action="close-pop"><span class="qico">◷</span>Lini Masa</a>' +
          '<a href="#/profil" data-action="close-pop"><span class="qico">◎</span>Profil</a>' +
        '</div>' +
        '<button class="pop-logout" data-action="logout">Keluar dari aplikasi</button>';
    } else {
      accountMenu.innerHTML =
        '<div class="pop-hero">' +
          '<span class="avatar-lg">?</span>' +
          '<strong>Belum masuk</strong>' +
          '<span class="pop-mail">Masuk untuk meminjam dan membaca</span>' +
        '</div>' +
        '<a class="pop-cta" href="#/masuk" data-action="close-pop">Masuk</a>' +
        '<a class="pop-cta" href="#/daftar" data-action="close-pop" style="margin-top:0">Buat akun</a>';
    }

    // notifikasi
    var rows = [];
    if (user) {
      Store.loans.dueSoon().forEach(function (l) {
        var item = Store.catalog.get(l.itemId);
        var d = daysLeft(l.dueAt);
        if (!item) return;
        rows.push({
          warn: d.kind !== 'ok',
          icon: d.kind === 'ok' ? '◷' : '!',
          title: item.title,
          text: 'Batas pinjam ' + d.text.toLowerCase()
        });
      });
      var posts = Store.social.feed().filter(function (p) { return p.own; }).slice(0, 3);
      posts.forEach(function (p) {
        rows.push({ warn: false, icon: '✓', title: p.item.title, text: p.action + ' · ' + relTime(p.ts) });
      });
    }
    notifBody.innerHTML = rows.length
      ? rows.map(function (r) {
        return '<div class="notif-row"><span class="notif-ico' + (r.warn ? ' warn' : '') + '">' + r.icon + '</span>' +
          '<div><strong>' + esc(r.title) + '</strong><span>' + esc(r.text) + '</span></div></div>';
      }).join('')
      : '<p class="pop-empty">Belum ada notifikasi.</p>';
    bellDot.hidden = !rows.some(function (r) { return r.warn; });

    // navigasi aktif
    $$('[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.dataset.nav === routeName);
    });

    document.documentElement.dataset.theme = Store.theme.get();
  }

  function closePopovers() {
    accountMenu.hidden = true;
    notifMenu.hidden = true;
  }

  /* ------------------------------------------------------------------ event */

  document.addEventListener('click', async function (e) {
    var trigger = e.target.closest('[data-action]');

    if (!trigger) {
      if (!e.target.closest('.popover') && !e.target.closest('.top-actions')) closePopovers();
      return;
    }

    var action = trigger.dataset.action;
    var id = trigger.dataset.id;

    try {
      switch (action) {
        case 'close-pop':
          closePopovers();
          return;

        case 'theme': {
          var next = Store.theme.get() === 'dark' ? 'light' : 'dark';
          Store.theme.set(next);
          return;
        }

        case 'avatar':
          e.stopPropagation();
          notifMenu.hidden = true;
          accountMenu.hidden = !accountMenu.hidden;
          return;

        case 'bell':
          e.stopPropagation();
          accountMenu.hidden = true;
          notifMenu.hidden = !notifMenu.hidden;
          return;

        case 'logout':
          Store.auth.logout();
          closePopovers();
          toast('Kamu sudah keluar.');
          location.hash = '#/beranda';
          render();
          return;

        case 'back':
          if (history.length > 1) history.back();
          else location.hash = '#/beranda';
          return;

        case 'type':
          state.type = trigger.dataset.type;
          paintResults();
          return;

        case 'slide': {
          var items = Store.catalog.featured();
          state.slide = (state.slide + Number(trigger.dataset.dir) + items.length) % items.length;
          paintHero();
          startHeroTimer();
          return;
        }

        case 'dot':
          state.slide = Number(trigger.dataset.idx);
          paintHero();
          startHeroTimer();
          return;

        case 'reset-filter':
          state.type = 'all'; state.category = ''; state.author = ''; state.year = '';
          $$('[data-filter]').forEach(function (sel) { if (sel.dataset.filter !== 'sort') sel.value = ''; });
          paintResults();
          return;

        case 'borrow':
          if (!Store.auth.isLoggedIn()) { toast('Masuk dulu untuk meminjam buku.'); location.hash = '#/masuk'; return; }
          Store.loans.borrow(id);
          toast('Buku masuk ke rak pinjam, batas 7 hari.', 'ok');
          render();
          return;

        case 'return': {
          if (!Store.auth.isLoggedIn()) { location.hash = '#/masuk'; return; }
          Store.loans.give(id);
          toast('Buku dikembalikan.', 'ok');
          render();
          return;
        }

        case 'fav': {
          if (!Store.auth.isLoggedIn()) { toast('Masuk dulu untuk menyimpan koleksi.'); location.hash = '#/masuk'; return; }
          var nowSaved = Store.favorites.toggle(id);
          toast(nowSaved ? 'Disimpan ke profil.' : 'Dihapus dari simpanan.', 'ok');
          render();
          return;
        }

        case 'like': {
          if (!Store.auth.isLoggedIn()) { location.hash = '#/masuk'; return; }
          Store.social.toggleLike(id);
          refreshPost(id);
          return;
        }

        case 'comment-toggle': {
          openComments[id] = !openComments[id];
          refreshPost(id);
          var box = document.querySelector('article[data-post="' + id + '"] .comment-form input');
          if (box && openComments[id]) box.focus();
          return;
        }

        case 'profile-tab':
          state.profileTab = trigger.dataset.tab;
          $$('#profile-tabs button').forEach(function (b) {
            b.classList.toggle('active', b.dataset.tab === state.profileTab);
          });
          paintProfilePanel();
          return;

        case 'profile-edit': {
          var card = document.getElementById('edit-card');
          if (!card) return;
          card.hidden = !card.hidden;
          if (!card.hidden) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }

        case 'profile-delete': {
          var sureDelete = await confirmDialog({
            title: 'Hapus akun?',
            message: 'Akun, pinjaman, riwayat baca, dan aktivitasmu akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.',
            confirmText: 'Hapus akun',
            danger: true
          });
          if (!sureDelete) return;
          Store.auth.deleteAccount();
          toast('Akun dihapus.', 'ok');
          location.hash = '#/beranda';
          render();
          return;
        }

        case 'admin-del-item': {
          var item = Store.catalog.get(id);
          var sureItem = await confirmDialog({
            title: 'Hapus koleksi?',
            message: '“' + (item ? item.title : 'Koleksi') + '” akan dihapus dari katalog, termasuk dari rak pinjam anggota.',
            confirmText: 'Hapus',
            danger: true
          });
          if (!sureItem) return;
          Store.catalog.remove(id);
          toast('Koleksi dihapus.', 'ok');
          render();
          return;
        }

        case 'admin-del-user': {
          var sureUser = await confirmDialog({
            title: 'Hapus anggota?',
            message: 'Akun beserta seluruh pinjaman dan riwayatnya akan dihapus permanen.',
            confirmText: 'Hapus akun',
            danger: true
          });
          if (!sureUser) return;
          Store.admin.removeUser(id);
          toast('Anggota dihapus.', 'ok');
          render();
          return;
        }

        case 'admin-block': {
          var blocked = trigger.dataset.blocked === '1';
          Store.admin.setBlocked(id, blocked);
          toast(blocked ? 'Anggota diblokir.' : 'Blokir dibuka.', 'ok');
          render();
          return;
        }

        case 'admin-return-loan': {
          Store.admin.returnLoan(id, trigger.dataset.item);
          toast('Pinjaman ditandai kembali.', 'ok');
          render();
          return;
        }

        case 'admin-del-post': {
          var surePost = await confirmDialog({
            title: 'Hapus postingan?',
            message: 'Postingan ini akan hilang dari lini masa semua anggota.',
            confirmText: 'Hapus',
            danger: true
          });
          if (!surePost) return;
          Store.admin.removePost(id);
          toast('Postingan dihapus.', 'ok');
          render();
          return;
        }

        case 'play':
          toast('Berkas media contoh belum disertakan di versi ini.');
          return;
      }
    } catch (err) {
      toast(err.message || 'Terjadi kesalahan.', 'warn');
    }
  });

  document.addEventListener('change', function (e) {
    var sel = e.target.closest('[data-filter]');
    if (!sel) return;
    var key = sel.dataset.filter;
    if (key === 'sort') { state.sort = sel.value; paintResults(); return; }
    state[key] = sel.value;
    paintResults();
  });

  document.getElementById('search-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = searchInput.value.trim();
    if (!q) return;
    location.hash = '#/cari?q=' + encodeURIComponent(q);
    if (parseHash().seg[0] === 'cari') render();
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('.comment-form');
    if (!form) return;
    e.preventDefault();
    var id = form.dataset.id;
    var input = form.querySelector('input[name="text"]');
    try {
      Store.social.comment(id, input.value);
      openComments[id] = true;
      refreshPost(id);
      toast('Komentar dikirim.', 'ok');
      var box = document.querySelector('article[data-post="' + id + '"] .comment-form input');
      if (box) box.focus();
    } catch (err) {
      toast(err.message || 'Komentar gagal dikirim.', 'warn');
    }
  });

  document.addEventListener('submit', async function (e) {
    var pf = e.target.closest('#profile-form');
    if (!pf) return;
    e.preventDefault();
    try {
      await Store.auth.updateProfile({
        name: pf.pname.value,
        email: pf.pemail.value,
        password: pf.ppass.value
      });
      toast('Profil diperbarui.', 'ok');
      render();
    } catch (err) {
      toast(err.message || 'Gagal menyimpan profil.', 'warn');
    }
  });

  window.addEventListener('hashchange', render);

  // buka halaman pertama (akun admin bawaan dibuat sekali di sini)
  (async function boot() {
    try { await Store.auth.ensureAdmin(); } catch (e) { /* diabaikan */ }
    if (!location.hash) location.hash = '#/beranda';
    render();
  })();
})();
