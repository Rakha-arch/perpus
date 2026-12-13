/* store.js — lapisan data Pustakaku.
   Bentuk API-nya dibuat mirip REST (auth.*, catalog.*, loans.*, reading.*, social.*, admin.*)
   supaya kalau nanti dipindah ke backend, hanya file ini yang perlu ditulis ulang.
   Semua data disimpan di localStorage: satu kunci aplikasi + satu kunci sesi.

   Sejak versi 2, katalog tinggal di dalam database (db.items), bukan di data.js lagi —
   data.js hanya dipakai sebagai isi awal saat aplikasi pertama kali dijalankan. */

window.Store = (function () {
  'use strict';

  var DB_KEY = 'pustakaku.db.v1';
  var SESSION_KEY = 'pustakaku.session.v1';
  var THEME_KEY = 'pustakaku.theme';
  var DB_VERSION = 2;

  var SEED = window.SEED || { categories: [], items: [], community: [] };
  var ADMIN_SEED = SEED.admin || { name: 'Administrator', email: 'admin@pustakaku.id', password: 'admin123' };
  var COMMUNITY = SEED.community || [];

  var DAY = 86400000;

  /* ---------- penyimpanan mentah ---------- */

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

  function blankUserData() {
    return {
      loans: [],        // pinjaman aktif  {itemId, borrowedAt, dueAt}
      history: [],      // riwayat        {itemId, borrowedAt, returnedAt}
      posts: [],        // aktivitas sendiri {id, action, itemId, ts}
      likes: [],        // id post yang disukai
      comments: {},     // {postId: [{name, text, ts}]}
      favorites: [],    // itemId yang disimpan
      reads: {}         // {itemId: {page, total, updatedAt, finishedAt}}
    };
  }

  var db = readJSON(DB_KEY, null);
  var migrated = false;

  if (!db || db.version !== DB_VERSION) {
    var old = db && typeof db === 'object' ? db : {};
    db = {
      version: DB_VERSION,
      seq: old.seq || 1,
      seedBase: old.seedBase || Date.now(),
      items: (old.items && old.items.length ? old.items : SEED.items.slice()),
      users: old.users || {},
      data: old.data || {},
      hiddenPosts: old.hiddenPosts || []
    };
    Object.keys(db.users).forEach(function (k) {
      if (!db.users[k].role) db.users[k].role = 'user';
    });
    migrated = true;
    save();
  }

  function save() { writeJSON(DB_KEY, db); }

  /* ---------- kata sandi ---------- */

  var encoder = new TextEncoder();

  function toHex(buffer) {
    var bytes = new Uint8Array(buffer), out = '';
    for (var i = 0; i < bytes.length; i++) out += ('0' + bytes[i].toString(16)).slice(-2);
    return out;
  }
  function randomHex(bytes) {
    var a = new Uint8Array(bytes || 16);
    crypto.getRandomValues(a);
    return toHex(a.buffer);
  }
  function hexToBytes(hex) {
    var out = new Uint8Array(hex.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
    return out;
  }

  async function hashPassword(password, saltHex) {
    if (window.crypto && crypto.subtle) {
      try {
        var key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
        var bits = await crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: 120000, hash: 'SHA-256' }, key, 256);
        return toHex(bits);
      } catch (e) { /* jatuh ke cadangan di bawah */ }
    }
    var h1 = 0x811c9dc5, h2 = 0x1000193;
    var input = saltHex + '|' + password;
    for (var i = 0; i < input.length; i++) {
      h1 = (h1 ^ input.charCodeAt(i)) * 16777619 >>> 0;
      h2 = (h2 + input.charCodeAt(i) * (i + 7)) >>> 0;
    }
    return ('00000000' + h1.toString(16)).slice(-8) + ('00000000' + h2.toString(16)).slice(-8);
  }

  /* ---------- sesi & pengguna ---------- */

  function publicUser(u) {
    if (!u) return null;
    return { id: u.id, name: u.name, email: u.email, joined: u.joined, role: u.role || 'user', blocked: !!u.blocked };
  }

  function current() {
    var id = readJSON(SESSION_KEY, null);
    if (!id || !db.users[id]) return null;
    if (db.users[id].blocked) return null;
    return publicUser(db.users[id]);
  }

  function requireUser() {
    var u = current();
    if (!u) { var err = new Error('Sesi berakhir. Silakan masuk kembali.'); err.code = 'AUTH'; throw err; }
    return u;
  }

  function requireAdmin() {
    var u = requireUser();
    if (u.role !== 'admin') throw new Error('Halaman ini hanya untuk admin.');
    return u;
  }

  function dataOf(userId) {
    if (!db.data[userId]) db.data[userId] = blankUserData();
    return db.data[userId];
  }

  function mine() { return dataOf(requireUser().id); }

  function normalizeEmail(email) { return String(email || '').trim().toLowerCase(); }

  function findByEmail(email) {
    var found = null;
    Object.keys(db.users).forEach(function (k) {
      if (db.users[k].email === email) found = db.users[k];
    });
    return found;
  }

  async function createUser(fields) {
    var salt = randomHex(16);
    var hash = await hashPassword(fields.password, salt);
    var id = 'u' + (db.seq++);
    db.users[id] = {
      id: id, name: fields.name, email: normalizeEmail(fields.email),
      salt: salt, hash: hash, role: fields.role || 'user',
      joined: Date.now(), blocked: false
    };
    db.data[id] = blankUserData();
    save();
    return db.users[id];
  }

  /** Membuat akun admin bawaan sekali saja (kata sandi perlu di-hash async). */
  async function ensureAdmin() {
    var has = Object.keys(db.users).some(function (k) { return db.users[k].role === 'admin'; });
    if (has) return null;
    return createUser({ name: ADMIN_SEED.name, email: ADMIN_SEED.email, password: ADMIN_SEED.password, role: 'admin' });
  }

  var auth = {
    async register(input) {
      var name = String(input.name || '').trim();
      var email = normalizeEmail(input.email);
      var password = String(input.password || '');
      if (name.length < 2) throw new Error('Nama minimal 2 karakter.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Format email belum benar.');
      if (password.length < 6) throw new Error('Kata sandi minimal 6 karakter.');
      if (findByEmail(email)) { var e = new Error('Email sudah terdaftar. Silakan masuk.'); e.code = 'DUP'; throw e; }
      var user = await createUser({ name: name, email: email, password: password, role: 'user' });
      return publicUser(user);
    },

    async login(input) {
      var email = normalizeEmail(input.email);
      var password = String(input.password || '');
      var user = findByEmail(email);
      if (!user) throw new Error('Email atau kata sandi salah.');
      var hash = await hashPassword(password, user.salt);
      if (hash !== user.hash) throw new Error('Email atau kata sandi salah.');
      if (user.blocked) throw new Error('Akun ini diblokir admin.');
      writeJSON(SESSION_KEY, user.id);
      return publicUser(user);
    },

    logout() { localStorage.removeItem(SESSION_KEY); },
    current: current,
    isLoggedIn: function () { return !!current(); },
    isAdmin: function () { var u = current(); return !!u && u.role === 'admin'; },

    async updateProfile(input) {
      var u = requireUser();
      var rec = db.users[u.id];
      var name = String(input.name || '').trim();
      var email = normalizeEmail(input.email);
      if (name.length < 2) throw new Error('Nama minimal 2 karakter.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Format email belum benar.');
      var other = findByEmail(email);
      if (other && other.id !== u.id) throw new Error('Email sudah dipakai akun lain.');
      rec.name = name;
      rec.email = email;
      var pw = String(input.password || '');
      if (pw) {
        if (pw.length < 6) throw new Error('Kata sandi baru minimal 6 karakter.');
        rec.salt = randomHex(16);
        rec.hash = await hashPassword(pw, rec.salt);
      }
      save();
      return publicUser(rec);
    },

    deleteAccount() {
      var u = requireUser();
      if (u.role === 'admin') throw new Error('Akun admin tidak bisa dihapus dari sini.');
      delete db.users[u.id];
      delete db.data[u.id];
      save();
      localStorage.removeItem(SESSION_KEY);
    },

    ensureAdmin: ensureAdmin,
    adminSeed: ADMIN_SEED
  };

  /* ---------- katalog ---------- */

  function labelOfType(type) {
    return type === 'book' ? 'Buku' : type === 'video' ? 'Video' : 'Audio';
  }

  function hashId(id) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return h;
  }

  function findItem(id) {
    for (var i = 0; i < db.items.length; i++) if (db.items[i].id === id) return db.items[i];
    return null;
  }

  function nextItemId(type) {
    var prefix = type === 'book' ? 'b' : type === 'video' ? 'v' : 'a';
    var max = 0;
    db.items.forEach(function (it) {
      if (it.id.charAt(0) === prefix) {
        var n = parseInt(it.id.slice(1), 10);
        if (!isNaN(n) && n > max) max = n;
      }
    });
    return prefix + ('00' + (max + 1)).slice(-2);
  }

  function cleanItem(input, existing) {
    var type = ['book', 'video', 'audio'].indexOf(input.type) > -1 ? input.type : 'book';
    var title = String(input.title || '').trim();
    var author = String(input.author || '').trim();
    if (title.length < 2) throw new Error('Judul minimal 2 karakter.');
    if (author.length < 2) throw new Error('Nama penulis minimal 2 karakter.');
    var year = parseInt(input.year, 10);
    if (isNaN(year) || year < 1800 || year > 2100) throw new Error('Tahun terbit harus antara 1800 dan 2100.');
    var category = String(input.category || '').trim();
    if (!category) throw new Error('Kategori wajib diisi.');
    var rating = Number(input.rating);
    if (isNaN(rating)) rating = 0;
    rating = Math.max(0, Math.min(5, Math.round(rating * 10) / 10));

    var content = [];
    if (type === 'book') {
      var raw = input.content;
      if (Array.isArray(raw)) content = raw.map(function (p) { return String(p).trim(); }).filter(Boolean);
      else {
        content = String(raw || '')
          .split(/\n\s*---\s*\n/)
          .map(function (p) { return p.trim(); })
          .filter(Boolean);
      }
      if (!content.length) throw new Error('Buku perlu minimal satu halaman cuplikan.');
    }

    return {
      id: existing ? existing.id : nextItemId(type),
      type: type,
      title: title,
      author: author,
      publisher: String(input.publisher || '').trim() || 'Pustakaku',
      year: year,
      category: category,
      rating: rating,
      voters: existing ? (existing.voters || 0) : 0,
      pages: type === 'book' ? content.length : 0,
      duration: type === 'book' ? '' : (String(input.duration || '').trim() || '00:00'),
      synopsis: String(input.synopsis || '').trim(),
      content: content,
      featured: !!input.featured,
      createdAt: existing ? (existing.createdAt || Date.now()) : Date.now(),
      updatedAt: Date.now()
    };
  }

  var catalog = {
    list(opts) {
      var o = opts || {};
      var rows = db.items.slice();
      if (o.type && o.type !== 'all') rows = rows.filter(function (it) { return it.type === o.type; });
      if (o.category) rows = rows.filter(function (it) { return it.category === o.category; });
      if (o.author) rows = rows.filter(function (it) { return it.author === o.author; });
      if (o.year) rows = rows.filter(function (it) { return String(it.year) === String(o.year); });
      if (o.q) {
        var q = String(o.q).toLowerCase().trim();
        rows = rows.filter(function (it) {
          return (it.title + ' ' + it.author + ' ' + it.category + ' ' + (it.synopsis || '')).toLowerCase().indexOf(q) > -1;
        });
      }
      var sort = o.sort || 'newest';
      rows.sort(function (a, b) {
        if (sort === 'title') return a.title.localeCompare(b.title, 'id');
        if (sort === 'rating') return (b.rating || 0) - (a.rating || 0);
        return (b.year - a.year) || a.title.localeCompare(b.title, 'id');
      });
      return rows;
    },

    get(id) { return findItem(id); },

    featured() {
      var f = db.items.filter(function (it) { return it.featured; });
      return f.length ? f : catalog.list({ sort: 'rating' }).slice(0, 4);
    },

    facets() {
      var authors = {}, years = {}, cats = {};
      db.items.forEach(function (it) {
        authors[it.author] = 1;
        years[it.year] = 1;
        cats[it.category] = 1;
      });
      return {
        categories: Object.keys(cats).sort(function (a, b) { return a.localeCompare(b, 'id'); }),
        authors: Object.keys(authors).sort(function (a, b) { return a.localeCompare(b, 'id'); }),
        years: Object.keys(years).map(Number).sort(function (a, b) { return b - a; })
      };
    },

    create(input) {
      requireAdmin();
      var item = cleanItem(input, null);
      db.items.unshift(item);
      save();
      return item;
    },

    update(id, input) {
      requireAdmin();
      var existing = findItem(id);
      if (!existing) throw new Error('Koleksi tidak ditemukan.');
      var next = cleanItem(input, existing);
      db.items[db.items.indexOf(existing)] = next;
      save();
      return next;
    },

    remove(id) {
      requireAdmin();
      var existing = findItem(id);
      if (!existing) throw new Error('Koleksi tidak ditemukan.');
      db.items.splice(db.items.indexOf(existing), 1);
      Object.keys(db.data).forEach(function (uid) {
        var d = db.data[uid];
        d.loans = d.loans.filter(function (l) { return l.itemId !== id; });
        d.history = d.history.filter(function (h) { return h.itemId !== id; });
        d.favorites = d.favorites.filter(function (f) { return f !== id; });
        delete d.reads[id];
      });
      save();
      return true;
    },

    typeLabel: labelOfType,
    tone: hashId
  };

  /* ---------- aktivitas (postingan) ---------- */

  function addPost(d, action, itemId) {
    d.posts.unshift({ id: 'p' + Date.now() + Math.floor(Math.random() * 999), action: action, itemId: itemId, ts: Date.now() });
    d.posts = d.posts.slice(0, 40);
  }

  /* ---------- pinjaman ---------- */

  var loans = {
    borrow(itemId) {
      var u = requireUser(), d = dataOf(u.id), item = catalog.get(itemId);
      if (!item) throw new Error('Koleksi tidak ditemukan.');
      if (item.type !== 'book') throw new Error('Hanya buku yang dapat dipinjam.');
      if (d.loans.some(function (l) { return l.itemId === itemId; })) throw new Error('Buku ini sudah ada di rak pinjam.');
      var now = Date.now();
      d.loans.unshift({ itemId: itemId, borrowedAt: now, dueAt: now + 7 * DAY });
      addPost(d, 'Meminjam', itemId);
      save();
      return d.loans[0];
    },

    give(itemId) {
      var u = requireUser(), d = dataOf(u.id);
      var idx = -1;
      d.loans.forEach(function (l, i) { if (l.itemId === itemId) idx = i; });
      if (idx < 0) throw new Error('Pinjaman tidak ditemukan di rak.');
      var loan = d.loans.splice(idx, 1)[0];
      d.history.unshift({ itemId: itemId, borrowedAt: loan.borrowedAt, returnedAt: Date.now() });
      addPost(d, 'Mengembalikan', itemId);
      save();
      return loan;
    },

    active() {
      var d = mine();
      return d.loans.map(function (l) {
        return { itemId: l.itemId, item: catalog.get(l.itemId), borrowedAt: l.borrowedAt, dueAt: l.dueAt };
      }).filter(function (l) { return !!l.item; });
    },

    history() {
      var d = mine();
      return d.history.map(function (h) {
        return { itemId: h.itemId, item: catalog.get(h.itemId), borrowedAt: h.borrowedAt, returnedAt: h.returnedAt };
      }).filter(function (h) { return !!h.item; });
    },

    isBorrowed(itemId) {
      if (!auth.isLoggedIn()) return false;
      return dataOf(current().id).loans.some(function (l) { return l.itemId === itemId; });
    },

    dueSoon() {
      if (!auth.isLoggedIn()) return [];
      var soon = Date.now() + 2 * DAY;
      return dataOf(current().id).loans.filter(function (l) { return l.dueAt <= soon; });
    }
  };

  /* ---------- membaca ---------- */

  var reading = {
    progress(itemId) {
      if (!auth.isLoggedIn()) return null;
      return dataOf(current().id).reads[itemId] || null;
    },

    save(itemId, page, total) {
      var d = mine();
      var prev = d.reads[itemId] || {};
      var finished = page >= total - 1;
      d.reads[itemId] = {
        page: page, total: total, updatedAt: Date.now(),
        finishedAt: finished ? (prev.finishedAt || Date.now()) : (prev.finishedAt || null)
      };
      if (finished && !prev.finishedAt) addPost(d, 'Menyelesaikan', itemId);
      else if (prev.page == null) addPost(d, 'Mulai membaca', itemId);
      save();
      return d.reads[itemId];
    },

    continueList() {
      if (!auth.isLoggedIn()) return [];
      var d = dataOf(current().id);
      return Object.keys(d.reads).map(function (id) {
        var r = d.reads[id], item = catalog.get(id);
        if (!item) return null;
        return { item: item, page: r.page, total: r.total, updatedAt: r.updatedAt, finishedAt: r.finishedAt };
      }).filter(Boolean).filter(function (r) { return !r.finishedAt; })
        .sort(function (a, b) { return b.updatedAt - a.updatedAt; });
    },

    finishedCount() {
      if (!auth.isLoggedIn()) return 0;
      var d = dataOf(current().id), n = 0;
      Object.keys(d.reads).forEach(function (k) { if (d.reads[k].finishedAt) n++; });
      return n;
    }
  };

  /* ---------- simpanan (favorit) ---------- */

  var favorites = {
    toggle(itemId) {
      var d = mine(), i = d.favorites.indexOf(itemId);
      if (i > -1) d.favorites.splice(i, 1); else d.favorites.unshift(itemId);
      save();
      return i === -1;
    },
    has(itemId) {
      if (!auth.isLoggedIn()) return false;
      return dataOf(current().id).favorites.indexOf(itemId) > -1;
    },
    list() {
      var d = mine();
      return d.favorites.map(catalog.get).filter(Boolean);
    }
  };

  /* ---------- lini masa ---------- */

  function seedTime(agoHours) { return db.seedBase - agoHours * 3600000; }

  function initialsOf(name) {
    var parts = String(name || '?').trim().split(/\s+/);
    return ((parts[0] || '?')[0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  }

  function buildFeed() {
    var viewer = current();
    var likes = viewer ? dataOf(viewer.id).likes : [];
    var myComments = viewer ? dataOf(viewer.id).comments : {};
    var rows = [];

    COMMUNITY.forEach(function (c) {
      var item = catalog.get(c.itemId);
      if (!item) return;
      if (db.hiddenPosts.indexOf(c.id) > -1) return;
      rows.push({
        id: c.id, name: c.name, initials: c.initials, tone: c.tone, own: false, seed: true,
        action: c.action, item: item, ts: seedTime(c.agoHours),
        likeCount: (c.likes || 0) + (likes.indexOf(c.id) > -1 ? 1 : 0),
        liked: likes.indexOf(c.id) > -1,
        comments: (c.comments || []).concat(myComments[c.id] || [])
      });
    });

    Object.keys(db.users).forEach(function (uid) {
      var user = db.users[uid];
      var d = dataOf(uid);
      d.posts.forEach(function (p) {
        var item = catalog.get(p.itemId);
        if (!item) return;
        if (db.hiddenPosts.indexOf(p.id) > -1) return;
        rows.push({
          id: p.id, name: user.name, initials: initialsOf(user.name),
          tone: viewer && viewer.id === uid ? 'tone-me' : 'tone-' + ((hashId(uid) % 5) + 1),
          own: !!viewer && viewer.id === uid, authorId: uid,
          action: p.action, item: item, ts: p.ts,
          likeCount: likes.indexOf(p.id) > -1 ? 1 : 0,
          liked: likes.indexOf(p.id) > -1,
          comments: (myComments[p.id] || [])
        });
      });
    });

    return rows.sort(function (a, b) { return b.ts - a.ts; });
  }

  var social = {
    feed() { requireUser(); return buildFeed(); },

    toggleLike(postId) {
      var d = mine(), i = d.likes.indexOf(postId);
      if (i > -1) d.likes.splice(i, 1); else d.likes.unshift(postId);
      save();
      return i === -1;
    },

    comment(postId, text) {
      var u = requireUser(), d = dataOf(u.id);
      var body = String(text || '').trim();
      if (body.length < 2) throw new Error('Komentar terlalu pendek.');
      if (!d.comments[postId]) d.comments[postId] = [];
      d.comments[postId].push({ name: u.name, text: body, ts: Date.now() });
      save();
      return d.comments[postId][d.comments[postId].length - 1];
    },

    ownPosts() {
      var d = mine();
      return d.posts.map(function (p) { return { id: p.id, action: p.action, item: catalog.get(p.itemId), ts: p.ts }; })
        .filter(function (p) { return !!p.item; });
    }
  };

  /* ---------- ringkasan profil ---------- */

  var profile = {
    summary() {
      var u = requireUser(), d = dataOf(u.id);
      return {
        user: u,
        initials: initialsOf(u.name),
        borrowed: d.loans.length,
        finished: reading.finishedCount(),
        saved: d.favorites.length,
        posts: d.posts.length
      };
    }
  };

  /* ---------- panel admin ---------- */

  var admin = {
    stats() {
      requireAdmin();
      var books = 0, videos = 0, audios = 0;
      db.items.forEach(function (it) {
        if (it.type === 'book') books++;
        else if (it.type === 'video') videos++;
        else audios++;
      });
      var activeLoans = 0, users = 0, admins = 0;
      Object.keys(db.users).forEach(function (k) {
        users++;
        if (db.users[k].role === 'admin') admins++;
        activeLoans += dataOf(k).loans.length;
      });
      return {
        items: db.items.length, books: books, videos: videos, audios: audios,
        users: users, admins: admins, activeLoans: activeLoans,
        posts: buildFeed().length
      };
    },

    users() {
      requireAdmin();
      return Object.keys(db.users).map(function (k) {
        var u = db.users[k], d = dataOf(k);
        return {
          id: u.id, name: u.name, email: u.email, role: u.role || 'user',
          joined: u.joined, blocked: !!u.blocked,
          loans: d.loans.length,
          finished: Object.keys(d.reads).filter(function (r) { return d.reads[r].finishedAt; }).length,
          posts: d.posts.length
        };
      }).sort(function (a, b) { return a.joined - b.joined; });
    },

    setBlocked(userId, blocked) {
      var me = requireAdmin();
      if (userId === me.id) throw new Error('Tidak bisa memblokir akun sendiri.');
      var u = db.users[userId];
      if (!u) throw new Error('Anggota tidak ditemukan.');
      if (u.role === 'admin') throw new Error('Akun admin tidak bisa diblokir.');
      u.blocked = !!blocked;
      save();
      return publicUser(u);
    },

    removeUser(userId) {
      var me = requireAdmin();
      if (userId === me.id) throw new Error('Tidak bisa menghapus akun sendiri.');
      var u = db.users[userId];
      if (!u) throw new Error('Anggota tidak ditemukan.');
      if (u.role === 'admin') throw new Error('Akun admin tidak bisa dihapus.');
      delete db.users[userId];
      delete db.data[userId];
      save();
      return true;
    },

    loans() {
      requireAdmin();
      var rows = [];
      Object.keys(db.users).forEach(function (uid) {
        var u = db.users[uid], d = dataOf(uid);
        d.loans.forEach(function (l) {
          var item = catalog.get(l.itemId);
          if (!item) return;
          rows.push({
            userId: uid, userName: u.name, email: u.email,
            itemId: l.itemId, item: item,
            borrowedAt: l.borrowedAt, dueAt: l.dueAt
          });
        });
      });
      return rows.sort(function (a, b) { return a.dueAt - b.dueAt; });
    },

    returnLoan(userId, itemId) {
      requireAdmin();
      var d = dataOf(userId);
      var idx = -1;
      d.loans.forEach(function (l, i) { if (l.itemId === itemId) idx = i; });
      if (idx < 0) throw new Error('Pinjaman tidak ditemukan.');
      var loan = d.loans.splice(idx, 1)[0];
      d.history.unshift({ itemId: itemId, borrowedAt: loan.borrowedAt, returnedAt: Date.now() });
      addPost(d, 'Mengembalikan', itemId);
      save();
      return true;
    },

    feed() {
      requireAdmin();
      return buildFeed();
    },

    removePost(postId) {
      requireAdmin();
      var removed = false;
      Object.keys(db.data).forEach(function (uid) {
        var d = db.data[uid];
        var before = d.posts.length;
        d.posts = d.posts.filter(function (p) { return p.id !== postId; });
        if (d.posts.length !== before) removed = true;
      });
      if (!removed && db.hiddenPosts.indexOf(postId) === -1) db.hiddenPosts.push(postId);
      save();
      return true;
    },

    resetCatalog() {
      requireAdmin();
      db.items = SEED.items.slice();
      save();
      return db.items.length;
    }
  };

  /* ---------- tema ---------- */

  var theme = {
    get() { try { return localStorage.getItem(THEME_KEY) || 'light'; } catch (e) { return 'light'; } },
    set(value) {
      try { localStorage.setItem(THEME_KEY, value); } catch (e) {}
      document.documentElement.dataset.theme = value;
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', value === 'dark' ? '#0d1220' : '#ffffff');
    }
  };

  function resetAll() {
    localStorage.removeItem(DB_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  return {
    auth: auth,
    catalog: catalog,
    loans: loans,
    reading: reading,
    favorites: favorites,
    social: social,
    profile: profile,
    admin: admin,
    theme: theme,
    initialsOf: initialsOf,
    resetAll: resetAll,
    wasMigrated: function () { return migrated; }
  };
})();
