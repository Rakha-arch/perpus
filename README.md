# Pustakaku — perpustakaan digital + panel admin

Web perpustakaan digital bergaya iPusnas, dibuat dari nol dengan HTML + CSS + JavaScript murni.
Tidak perlu `npm install`, tidak perlu server database: buka `index.html` di browser dan aplikasi
langsung jalan. Semua data (akun, katalog, pinjaman, riwayat baca, komentar) disimpan di
`localStorage`.

Ada **dua wajah aplikasi**:

- **Situs anggota** — beranda, katalog, pembaca, lini masa, rak pinjam, profil.
- **Panel admin** — sidebar gelap + aksen amber, berbentuk tabel, untuk mengatur seluruh isi
  aplikasi (katalog, anggota, pinjaman, lini masa).

## Cara menjalankan

**Paling cepat:** klik dua kali `index.html` (Chrome/Edge/Firefox).

**Kalau ingin lewat server lokal:**

```
cd D:\belajar\perpus
python -m http.server 8123
```

Lalu buka `http://127.0.0.1:8123`.

## Akun admin

Dibuat otomatis saat aplikasi pertama kali dibuka:

| Email | Kata sandi |
|---|---|
| `admin@pustakaku.id` | `admin123` |

Ubah di `assets/js/data.js` (bagian `admin:`) sebelum dipakai, atau ganti kata sandinya lewat
halaman profil admin. Login lewat halaman **Masuk** yang sama — kalau akunnya berperan admin,
aplikasi langsung membuka `#/admin`.

Akun anggota biasa tidak bisa membuka `#/admin` (otomatis dilempar ke beranda), dan akun admin
tidak bisa memblokir atau menghapus dirinya sendiri.

## Halaman anggota

| Halaman | Alamat | Isi |
|---|---|---|
| Beranda | `#/beranda` | Carousel pilihan, filter jenis/kategori/pengarang/tahun, urutan, grid koleksi, "Lanjut baca" |
| Pencarian | `#/cari?q=…` | Hasil pencarian judul, pengarang, kategori, sinopsis |
| Detail koleksi | `#/item/<id>` | Sampul, rating, sinopsis, spesifikasi, tombol baca / pinjam / simpan |
| Pembaca | `#/baca/<id>` | Teks per halaman, pengatur ukuran huruf, progres tersimpan otomatis |
| Lini Masa | `#/lini-masa` | Feed aktivitas, suka, komentar |
| Rak Pinjam | `#/rak` | Pinjaman aktif + sisa hari, pengembalian, riwayat |
| Profil | `#/profil` | Statistik, aktivitas, koleksi disimpan, **ubah profil** dan **hapus akun** |
| Masuk / Daftar | `#/masuk`, `#/daftar` | Autentikasi lokal (kata sandi di-hash PBKDF2) |

Perilaku penting:

- **Daftar → masuk manual.** Setelah akun dibuat, aplikasi kembali ke halaman masuk dengan email
  terisi.
- **Pinjam** menambah buku ke Rak Pinjam (batas 7 hari) dan membuat postingan "Meminjam".
- **Baca** menyimpan posisi halaman; halaman terakhir + tombol "Selesai" menandai buku selesai.
- **Ubah profil**: ganti nama, email, dan kata sandi (kosongkan kata sandi kalau tidak diganti).
- **Hapus akun**: menghapus akun beserta pinjaman, riwayat, dan aktivitasnya.

## Panel admin

| Halaman | Alamat | Kemampuan |
|---|---|---|
| Dasbor | `#/admin` | Statistik koleksi/anggota/pinjaman/postingan, pinjaman & aktivitas terbaru |
| Koleksi | `#/admin/koleksi` | Tabel + pencarian + filter jenis; **tambah, ubah, hapus** koleksi |
| Koleksi baru/ubah | `#/admin/koleksi/baru`, `#/admin/koleksi/<id>` | Form lengkap: jenis, judul, penulis, penerbit, tahun, kategori, rating, sinopsis, durasi, isi cuplikan, tanda unggulan |
| Anggota | `#/admin/anggota` | Daftar akun, **blokir/aktifkan**, **hapus** anggota |
| Pinjaman | `#/admin/pinjaman` | Semua pinjaman berjalan, **tandai dikembalikan** |
| Lini Masa | `#/admin/lini-masa` | Moderasi: **hapus** postingan (termasuk data contoh) |

Catatan CRUD:

- Menghapus koleksi juga membersihkan pinjaman, riwayat, simpanan, dan progres baca yang
  merujuk ke koleksi itu.
- Halaman cuplikan dipisah dengan satu baris berisi `---` di kolom "Isi cuplikan".
- Setiap aksi hapus memakai dialog konfirmasi, bukan langsung menghapus.
- Katalog hasil edit admin langsung terlihat di situs anggota (sumber data yang sama).

## Struktur berkas

```
index.html              kerangka situs: header, pencarian, nav, popover akun, tabbar mobile, dialog
assets/css/style.css    token tema (terang + gelap), komponen situs, panel admin, responsif
assets/js/data.js       isi awal: 18 buku + 5 video + 4 audio, akun admin, 5 post contoh
assets/js/store.js      lapisan data: auth, catalog (CRUD), loans, reading, favorites, social, admin
assets/js/app.js        router hash + satu fungsi render per layar (anggota & admin)
```

`data.js` hanya berisi data awal. Setelah aplikasi pertama kali jalan, katalog tinggal di
`localStorage` dan dikelola lewat panel admin — mengubah `data.js` lagi tidak menimpa data yang
sudah ada (kecuali lewat `Store.admin.resetCatalog()` atau reset penuh).

## Tema

Terang dan gelap, tombol di header situs, tersimpan di `pustakaku.theme`. Panel admin punya
aksen amber + sidebar gelap di kedua tema supaya jelas beda dari situs anggota.

## Bentuk API store (siap dipindah ke backend)

```js
await Store.auth.register({ name, email, password })
await Store.auth.login({ email, password })
await Store.auth.updateProfile({ name, email, password })
Store.auth.deleteAccount();  Store.auth.logout();  Store.auth.current()

Store.catalog.list({ type, category, author, year, q, sort })
Store.catalog.get(id);  Store.catalog.facets();  Store.catalog.featured()
Store.catalog.create(data);  Store.catalog.update(id, data);  Store.catalog.remove(id)

Store.loans.borrow(id);  Store.loans.give(id);  Store.loans.active();  Store.loans.history()
Store.reading.save(id, page, total);  Store.reading.progress(id);  Store.reading.continueList()
Store.favorites.toggle(id);  Store.favorites.list()
Store.social.feed();  Store.social.toggleLike(postId);  Store.social.comment(postId, text)

Store.admin.stats();  Store.admin.users();  Store.admin.setBlocked(id, bool)
Store.admin.removeUser(id);  Store.admin.loans();  Store.admin.returnLoan(userId, itemId)
Store.admin.feed();  Store.admin.removePost(postId);  Store.admin.resetCatalog()
```

Kalau nanti dipindah ke backend (Express/FastAPI + MySQL), hanya `store.js` yang perlu ditulis
ulang menjadi pemanggilan `fetch`. Semua view memakai fungsi di atas.

## Catatan jujur

- Katalog contoh (judul, penulis, sinopsis, cuplikan 2 halaman per buku) **ditulis khusus untuk
  proyek ini**, bukan salinan buku berhak cipta.
- Video dan audio hanya metadata: tombol "Putar cuplikan" memberi tahu berkas medianya belum ada.
- Data tersimpan per browser. Membuka di browser lain / incognito akan mulai dari kosong.
  Untuk mengulang dari nol: buka console lalu `Store.resetAll()` dan muat ulang halaman.
