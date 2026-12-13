# Pustakaku — perpustakaan digital

Web perpustakaan digital bergaya iPusnas, dibuat dari nol dengan HTML + CSS + JavaScript murni.
Tidak perlu `npm install`, tidak perlu server database: buka `index.html` di browser dan aplikasi
langsung jalan. Semua data (akun, pinjaman, riwayat baca, komentar) disimpan di `localStorage`.

## Cara menjalankan

**Paling cepat:** klik dua kali `index.html` (Chrome/Edge/Firefox).

**Kalau ingin lewat server lokal:**

```
cd D:\belajar\perpus
python -m http.server 8123
```

Lalu buka `http://127.0.0.1:8123`.

## Halaman

| Halaman | Alamat | Isi |
|---|---|---|
| Beranda | `#/beranda` | Carousel pilihan, filter jenis/kategori/pengarang/tahun, urutan, grid koleksi, "Lanjut baca" |
| Pencarian | `#/cari?q=…` | Hasil pencarian judul, pengarang, kategori, sinopsis |
| Detail koleksi | `#/item/<id>` | Sampul, rating, sinopsis, spesifikasi, tombol baca / pinjam / simpan |
| Pembaca | `#/baca/<id>` | Teks per halaman, pengatur ukuran huruf, progres tersimpan otomatis |
| Lini Masa | `#/lini-masa` | Feed aktivitas, suka, komentar |
| Rak Pinjam | `#/rak` | Pinjaman aktif + sisa hari, pengembalian, riwayat |
| Profil | `#/profil` | Statistik, aktivitas, koleksi disimpan, ubah profil, hapus akun |
| Masuk / Daftar | `#/masuk`, `#/daftar` | Autentikasi lokal (kata sandi di-hash PBKDF2) |

Perilaku penting:

- **Daftar → masuk manual.** Setelah akun dibuat, aplikasi kembali ke halaman masuk dengan email
  terisi.
- **Pinjam** menambah buku ke Rak Pinjam (batas 7 hari) dan membuat postingan "Meminjam".
- **Baca** menyimpan posisi halaman; halaman terakhir + tombol "Selesai" menandai buku selesai.
- **Ubah profil**: ganti nama, email, dan kata sandi (kosongkan kata sandi kalau tidak diganti).
- **Hapus akun**: menghapus akun beserta pinjaman, riwayat, dan aktivitasnya.

## Struktur berkas

```
index.html              kerangka situs: header, pencarian, nav, popover akun, tabbar mobile, dialog
assets/css/style.css    token tema (terang + gelap), komponen, responsif
assets/js/data.js       katalog contoh: 18 buku + 5 video + 4 audio + 5 post komunitas
assets/js/store.js      lapisan data: auth, catalog, loans, reading, favorites, social
assets/js/app.js        router hash + satu fungsi render per layar
```

## Tema

Terang dan gelap, tombol di header situs, tersimpan di `pustakaku.theme`.

## Bentuk API store (siap dipindah ke backend)

```js
await Store.auth.register({ name, email, password })
await Store.auth.login({ email, password })
await Store.auth.updateProfile({ name, email, password })
Store.auth.deleteAccount();  Store.auth.logout();  Store.auth.current()

Store.catalog.list({ type, category, author, year, q, sort })
Store.catalog.get(id);  Store.catalog.facets();  Store.catalog.featured()

Store.loans.borrow(id);  Store.loans.give(id);  Store.loans.active();  Store.loans.history()
Store.reading.save(id, page, total);  Store.reading.progress(id);  Store.reading.continueList()
Store.favorites.toggle(id);  Store.favorites.list()
Store.social.feed();  Store.social.toggleLike(postId);  Store.social.comment(postId, text)
```

Kalau nanti dipindah ke backend (Express/FastAPI + MySQL), hanya `store.js` yang perlu ditulis
ulang menjadi pemanggilan `fetch`. Semua view memakai fungsi di atas.

## Catatan jujur

- Katalog contoh (judul, penulis, sinopsis, cuplikan 2 halaman per buku) **ditulis khusus untuk
  proyek ini**, bukan salinan buku berhak cipta.
- Video dan audio hanya metadata: tombol "Putar cuplikan" memberi tahu berkas medianya belum ada.
- Data tersimpan per browser. Membuka di browser lain / incognito akan mulai dari kosong.
  Untuk mengulang dari nol: buka console lalu `Store.resetAll()` dan muat ulang halaman.
