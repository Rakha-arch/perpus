/* data.js — katalog contoh (seed) untuk Pustakaku.
   Semua judul, penulis, dan isi cuplikan ditulis khusus untuk proyek ini,
   jadi bukan salinan karya berhak cipta. Ganti isi array di bawah dengan
   katalog sungguhan kapan pun tanpa menyentuh store.js atau app.js. */

window.SEED = {
  categories: ['Anak', 'Bahasa', 'Bisnis', 'Literasi', 'Sains', 'Sejarah', 'Seni', 'Sastra', 'Sosial'],

  /* Akun admin bawaan. Dibuat otomatis sekali saat aplikasi pertama dibuka.
     Ganti di sini sebelum dipakai, atau ubah kata sandinya lewat panel admin. */
  admin: { name: 'Administrator', email: 'admin@pustakaku.id', password: 'admin123' },

  items: [
    {
      id: 'b01', type: 'book', title: 'Jejak di Balik Hujan', author: 'Nur Aisyah',
      publisher: 'Penerbit Langit Senja', year: 2023, category: 'Sastra', rating: 4.6,
      voters: 128, pages: 2, featured: true,
      synopsis: 'Seorang guru muda kembali ke kampung halaman di tepi sungai setelah sepuluh tahun merantau. Ia menemukan sekolah tempatnya belajar hampir runtuh, dan satu buku catatan lama yang menyimpan janji-janji yang belum pernah ditepati.',
      content: [
        'Hujan turun sejak kereta berhenti di stasiun kecil itu. Atap sengnya berbunyi seperti tepuk tangan yang tidak pernah selesai. Aku berdiri di bawah kanopi, memegang satu koper dan satu payung yang sudah patah salah satu rangkanya.\n\nSepuluh tahun bukan waktu yang panjang untuk sebuah kota, tetapi cukup untuk membuat jalan pulang terasa seperti jalan orang lain. Warung di tikungan sudah berganti nama. Pohon flamboyan di depan sekolah sudah ditebang. Yang tinggal hanya bau tanah basah yang sama, dan itu pun tidak bisa kupastikan apakah benar masih sama.',
        'Di laci meja guru yang sudah lapuk, aku menemukan buku catatan bersampul cokelat. Di halaman pertama ada namaku, ditulis dengan huruf anak kelas empat yang terlalu besar untuk barisnya. Di bawahnya, dengan tinta berbeda, seseorang menulis janji: bahwa kami akan memperbaiki perpustakaan sekolah sebelum kami lulus.\n\nAku duduk di kursi yang berderit, membaca halaman demi halaman, dan mendapati bahwa hujan di luar tidak lagi terdengar seperti tepuk tangan. Ia terdengar seperti seseorang yang mengetuk pintu dengan sabar, menunggu apakah aku akan membukanya kali ini.'
      ]
    },
    {
      id: 'b02', type: 'book', title: 'Rumah yang Tidak Pernah Pulang', author: 'Bima Saputra',
      publisher: 'Rumah Kata', year: 2022, category: 'Sastra', rating: 4.4,
      voters: 96, pages: 2,
      synopsis: 'Tiga bersaudara harus menjual rumah warisan ibunya. Selama satu akhir pekan mereka membereskan isi rumah itu, dan setiap barang mengembalikan satu versi masa lalu yang selama ini mereka sepakati untuk tidak dibicarakan.',
      content: [
        'Kardus pertama berisi piring. Kardus kedua berisi foto. Kardus ketiga, yang paling berat, berisi semua hal yang tidak pernah kami ucapkan satu sama lain.\n\nKakakku membuka tutupnya dengan hati-hati, seperti orang membuka luka yang sudah lama kering. Di dalamnya ada seragam sekolah, rapor, dan sebuah amplop bertuliskan nama ibu kami dengan tulisan tangan ayah yang sudah tidak pernah kami lihat sejak pemakaman.',
        'Kami bekerja sampai malam tanpa banyak bicara. Sesekali salah satu dari kami berhenti, memegang sesuatu terlalu lama, lalu meletakkannya kembali di tempat yang salah. Rumah itu menyusut sedikit demi sedikit, dan semakin kosong ia, semakin jelas bunyi langkah kami di lantai kayunya.\n\nMenjelang subuh, adikku berkata bahwa rumah bukan tempat untuk pulang, melainkan tempat untuk diingat. Aku tidak menjawab. Di luar, gerbang rumah itu masih terbuka, menunggu seseorang yang sudah lama tidak datang.'
      ]
    },
    {
      id: 'b03', type: 'book', title: 'Peta Rempah Nusantara', author: 'Dian Kusuma',
      publisher: 'Arsip Bahari', year: 2021, category: 'Sejarah', rating: 4.7,
      voters: 214, pages: 2,
      synopsis: 'Catatan perjalanan dan kajian ringkas tentang jalur rempah dari Maluku ke pelabuhan-pelabuhan dunia, dilengkapi peta imajiner dan kisah para pelaut yang namanya jarang tercatat di buku sejarah.',
      content: [
        'Sebelum ada peta, ada ingatan. Pelaut-pelaut Nusantara menandai jalur rempah dengan bau, warna air, dan arah angin. Cengkeh tidak tumbuh di sembarang pulau, dan pala hanya berbuah di tanah yang berasap tipis. Pengetahuan itu diwariskan lewat lagu, bukan lewat gambar.\n\nKetika bangsa Eropa datang membawa kompas dan buku catatan, mereka menulis ulang jalur yang sudah ribuan kali dilayari. Peta-peta mereka rapi, berskala, dan memberi nama baru pada tempat yang sudah punya nama jauh sebelum mereka lahir.',
        'Yang sering terlewat dari catatan sejarah adalah kerja orang di dapur pelabuhan: perempuan yang mengeringkan cengkeh di atas tikar, anak-anak yang memilah biji pala, dan tukang timbang yang tahu bedanya satu ons basah dan satu ons kering. Rantai pasok rempah berdiri di atas tangan-tangan itu.\n\nBab ini menutup dengan satu pertanyaan sederhana: jika rempah pernah membuat dunia datang ke Nusantara, mengapa cerita tentang orang yang menanamnya justru paling jarang ditulis?'
      ]
    },
    {
      id: 'b04', type: 'book', title: 'Logika untuk Pemula', author: 'Rahmat Hidayat',
      publisher: 'Sains Populer', year: 2024, category: 'Sains', rating: 4.3,
      voters: 87, pages: 2,
      synopsis: 'Pengantar logika dan penalaran sehari-hari tanpa rumus yang menakutkan: cara mengenali argumen yang sah, kesalahan berpikir yang paling sering muncul, dan cara menguji klaim sebelum mempercayainya.',
      content: [
        'Logika bukan pelajaran tentang menjadi pintar. Ia pelajaran tentang menjadi jujur pada bentuk kalimat sendiri. Sebuah argumen bisa terdengar meyakinkan dan tetap salah, karena yang dinilai bukan isi kalimatnya, melainkan hubungan antara alasan dan kesimpulan.\n\nAmbil contoh sederhana. "Semua yang rajin membaca jadi sukses. Dia tidak sukses. Jadi dia tidak rajin membaca." Kalimat ini terasa rapi, padahal kesimpulannya tidak mengikuti alasan. Kesalahan seperti ini muncul setiap hari di percakapan, iklan, dan judul berita.',
        'Kesalahan berpikir paling umum bukan kebohongan, melainkan lompatan. Kita melompat dari satu contoh ke kesimpulan umum, dari urutan waktu ke sebab-akibat, dari popularitas ke kebenaran.\n\nLatihan yang paling berguna bukan menghafal nama-nama kesalahan itu, melainkan membiasakan satu pertanyaan: bukti apa yang membuat kalimat ini benar, dan apakah bukti itu benar-benar mendukung kesimpulannya?'
      ]
    },
    {
      id: 'b05', type: 'book', title: 'Algoritma dan Struktur Data Nyata', author: 'Sinta Maharani',
      publisher: 'Teknologi Terapan', year: 2024, category: 'Sains', rating: 4.8,
      voters: 341, pages: 2, featured: true,
      synopsis: 'Buku kerja untuk memahami algoritma lewat masalah yang benar-benar muncul saat membangun aplikasi: pencarian, pengurutan, antrean, cache, dan cara memilih struktur data tanpa menebak.',
      content: [
        'Sebagian besar algoritma yang dipakai sehari-hari tidak rumit. Yang membuatnya terasa sulit adalah kita mempelajarinya sebelum tahu masalah apa yang ingin diselesaikan. Bab ini dimulai dari masalah, bukan dari definisi.\n\nMasalah pertama: sebuah aplikasi perpustakaan harus mencari judul dari dua puluh ribu data setiap kali pengguna mengetik. Pendekatan paling naif, memeriksa satu per satu, sudah terlalu lambat sejak huruf ketiga. Yang dibutuhkan bukan komputer lebih cepat, melainkan struktur data yang tepat.',
        'Setiap struktur data adalah janji. Array menjanjikan akses cepat berdasarkan posisi. Hash map menjanjikan pencarian cepat berdasarkan kunci. Antrean menjanjikan urutan yang adil. Melanggar janji itu akan terasa sebagai bug yang sulit dilacak.\n\nKompleksitas waktu bukan hiasan di buku teks. Ia adalah cara menuliskan berapa banyak pekerjaan yang tumbuh ketika data bertambah. Mengetahui bahwa satu pendekatan tumbuh linear dan yang lain kuadratik adalah selisih antara aplikasi yang tetap responsif dan aplikasi yang berhenti bekerja saat datanya ramai.'
      ]
    },
    {
      id: 'b06', type: 'book', title: 'Menulis Produktif Setiap Hari', author: 'Yoga Pratama',
      publisher: 'Rumah Kata', year: 2023, category: 'Bahasa', rating: 4.2,
      voters: 152, pages: 2,
      synopsis: 'Panduan praktis membangun kebiasaan menulis: menentukan waktu, menurunkan hambatan memulai, dan menyunting tanpa membenci tulisan sendiri.',
      content: [
        'Hambatan terbesar menulis bukan ide, melainkan standar yang terlalu tinggi di menit pertama. Kita menulis satu paragraf, membacanya, merasa buruk, lalu berhenti. Yang seharusnya terjadi justru sebaliknya: tulis dulu dengan sengaja buruk, perbaiki kemudian.\n\nKebiasaan menulis lebih mudah dibangun dengan batas waktu daripada batas jumlah kata. Lima belas menit setiap pagi lebih bisa dipertahankan daripada target seribu kata yang membuat hari Senin terasa seperti ujian.',
        'Menyunting adalah pekerjaan berbeda dan sebaiknya dilakukan di hari berbeda. Saat menyunting, jangan membaca untuk menikmati; bacalah untuk mencari kalimat yang bisa dipotong tanpa kehilangan makna. Hampir setiap draf pertama punya seperempat bagian yang sebenarnya hanya pemanasan.\n\nYang membuat penulis bertahan bukan disiplin besi, melainkan sistem yang memaafkan. Kalau satu hari terlewat, jangan menggantinya dengan dua hari maraton. Kembali saja besok, di jam yang sama, dengan alat yang sama.'
      ]
    },
    {
      id: 'b07', type: 'book', title: 'Manajemen Keuangan Keluarga', author: 'Ratna Dewi',
      publisher: 'Cerdas Finansial', year: 2022, category: 'Bisnis', rating: 4.5,
      voters: 189, pages: 2,
      synopsis: 'Cara menyusun anggaran rumah tangga yang realistis, membedakan kebutuhan dan keinginan, serta menyiapkan dana darurat tanpa hidup terasa menyiksa.',
      content: [
        'Anggaran yang gagal biasanya bukan anggaran yang salah hitung, melainkan anggaran yang terlalu ketat. Kalau rencana pengeluaran tidak menyisakan ruang untuk hal yang menyenangkan, yang runtuh bukan rencananya, melainkan kepatuhannya.\n\nLangkah pertama bukan mencatat semua pengeluaran selama sebulan, melainkan memisahkan tiga kelompok: biaya tetap, biaya harian, dan biaya tak terduga. Tiga kelompok ini punya cara pengelolaan yang berbeda dan tidak boleh dicampur dalam satu pos.',
        'Dana darurat sering dijelaskan sebagai angka besar yang membuat orang menyerah sebelum mulai. Padahal fungsinya sederhana: mencegah utang ketika hal buruk terjadi. Mulailah dari satu pengeluaran bulanan, bukan dari enam.\n\nKeputusan keuangan yang baik jarang terasa heroik. Ia terasa membosankan: jumlah yang sama, ditabung di tanggal yang sama, selama bertahun-tahun. Buku ini menutup dengan pengingat bahwa stabilitas adalah hasil dari pengulangan, bukan dari keberuntungan.'
      ]
    },
    {
      id: 'b08', type: 'book', title: 'Sosiologi Kota Kecil', author: 'Hendra Wijaya',
      publisher: 'Lentera Sosial', year: 2020, category: 'Sosial', rating: 4.1,
      voters: 64, pages: 2,
      synopsis: 'Studi tentang kehidupan sosial di kota-kota berpenduduk di bawah seratus ribu: bagaimana ruang publik, pasar, dan sekolah membentuk cara orang saling mengenal.',
      content: [
        'Di kota kecil, jarak sosial tidak diukur dengan kilometer melainkan dengan siapa yang mengenal siapa. Satu warung kopi bisa menjadi ruang rapat, ruang pengadilan, dan ruang berita dalam satu pagi yang sama.\n\nYang menarik bukan kehangatannya, melainkan tekanannya. Kedekatan membuat informasi bergerak cepat, termasuk informasi yang seharusnya tidak bergerak sama sekali. Reputasi terbentuk dari percakapan, bukan dari perbuatan.',
        'Pasar tradisional adalah tempat paling jujur untuk membaca struktur sosial sebuah kota kecil. Di sana terlihat siapa yang punya modal, siapa yang menumpang lapak, dan siapa yang hanya muncul di hari tertentu.\n\nKetika kota tumbuh dan mal dibangun di pinggir jalan utama, yang hilang bukan hanya lapak, melainkan satu tempat di mana orang dari latar berbeda terpaksa bertemu setiap hari. Buku ini menawarkan pembacaan bahwa ruang publik adalah infrastruktur sosial, bukan sekadar fasilitas.'
      ]
    },
    {
      id: 'b09', type: 'book', title: 'Layang-Layang Biru', author: 'Mila Anggraini',
      publisher: 'Buku Anak Ceria', year: 2023, category: 'Anak', rating: 4.9,
      voters: 276, pages: 2, featured: true,
      synopsis: 'Cerita anak tentang Rio yang membuat layang-layang dari kertas bekas dan belajar bahwa benda paling sederhana bisa menyatukan seluruh kampung.',
      content: [
        'Rio menemukan kertas biru di belakang toko ayahnya. Kertas itu lebar, warnanya seperti langit pagi, dan sedikit kusut di ujung. Ia membawanya pulang, memotongnya dengan hati-hati, dan mulai membuat layang-layang.\n\nRangka bambunya diambil dari sapu lama. Benangnya dipinjam dari nenek, dengan janji akan dikembalikan. Rio bekerja sampai sore, dan ketika layang-layang itu akhirnya jadi, ia terlihat lebih bagus daripada yang ia bayangkan.',
        'Angin di lapangan dekat masjid sedang bagus. Layang-layang biru naik tinggi, lalu berputar, lalu turun sedikit, lalu naik lagi. Anak-anak lain datang membawa layang-layang mereka sendiri. Ada yang merah, ada yang kuning, ada yang hanya kertas koran.\n\nSore itu langit kampung penuh warna. Rio tidak menang lomba apa pun, karena memang tidak ada lomba. Ia hanya berdiri di sana, memegang benang, dan merasa hari itu adalah hari paling ramai yang pernah ia punya.'
      ]
    },
    {
      id: 'b10', type: 'book', title: 'Tafsir Kebijaksanaan Timur', author: 'Ahmad Fauzi',
      publisher: 'Lentera Ilmu', year: 2019, category: 'Sosial', rating: 4.0,
      voters: 73, pages: 2,
      synopsis: 'Kumpulan pembacaan atas nasihat-nasihat klasik dari tradisi Timur, disusun tematis: tentang sabar, tentang ilmu, tentang bicara, dan tentang waktu.',
      content: [
        'Nasihat klasik sering terdengar sederhana sampai kita mencoba menjalankannya selama seminggu. "Jangan bicara saat marah" bukan kalimat yang sulit dipahami, melainkan kalimat yang sulit dipatuhi.\n\nBuku ini tidak bermaksud menafsirkan teks secara filologis. Ia hanya mencoba mengembalikan nasihat-nasihat itu ke konteks yang paling dekat: percakapan sehari-hari, pekerjaan, dan keluarga.',
        'Tema waktu muncul paling sering dalam nasihat klasik, dan hampir selalu dengan nada yang sama: waktu tidak bisa disimpan, hanya bisa dihormati. Menunda satu pekerjaan kecil hari ini berarti meminjam waktu besok dengan bunga.\n\nSetiap bab ditutup dengan satu pertanyaan reflektif, bukan kesimpulan. Pilihan itu disengaja: nasihat yang langsung memberi jawaban cenderung berhenti di halaman terakhir, sedangkan pertanyaan cenderung ikut pulang.'
      ]
    },
    {
      id: 'b11', type: 'book', title: 'Fotografi dengan Ponsel', author: 'Rizky Ananda',
      publisher: 'Ruang Visual', year: 2024, category: 'Seni', rating: 4.4,
      voters: 118, pages: 2,
      synopsis: 'Teknik dasar fotografi yang bisa dipakai dengan kamera ponsel: cahaya, komposisi, jarak, dan cara menyunting tanpa membuat foto terlihat berlebihan.',
      content: [
        'Kamera terbaik adalah yang ada di tangan saat cahaya sedang bagus. Karena itu bab pertama buku ini bukan tentang alat, melainkan tentang jam. Pagi satu jam setelah matahari terbit dan sore satu jam sebelum terbenam memberi cahaya yang paling mudah diatur.\n\nKomposisi sederhana bisa dipelajari dari satu kebiasaan: sebelum menekan tombol, mundur satu langkah. Jarak yang sedikit lebih jauh hampir selalu memperbaiki foto yang terasa sesak.',
        'Suntingan yang baik tidak terlihat. Kalau hasil akhirnya membuat orang bertanya "ini pakai filter apa", biasanya penyuntingan sudah terlalu jauh. Cukup perbaiki tiga hal: tingkat kecerahan, kontras, dan keseimbangan warna.\n\nLatihan yang paling cepat menumbuhkan mata adalah memotret satu objek yang sama sepuluh kali dari sudut berbeda. Kebanyakan orang berhenti di foto kedua karena merasa sudah cukup. Foto yang menarik biasanya muncul di percobaan ketujuh.'
      ]
    },
    {
      id: 'b12', type: 'book', title: 'Ekologi Pesisir', author: 'Lestari Ningsih',
      publisher: 'Sains Populer', year: 2021, category: 'Sains', rating: 4.6,
      voters: 141, pages: 2,
      synopsis: 'Pengantar ekosistem pesisir Indonesia: mangrove, padang lamun, terumbu karang, dan mengapa ketiganya saling bergantung.',
      content: [
        'Pesisir bukan garis, melainkan ruang yang bergerak. Batasnya berubah dua kali sehari mengikuti pasang, dan setiap perubahan membawa materi, larva, serta nutrisi dari satu ekosistem ke ekosistem lain.\n\nMangrove menahan sedimen yang akan merusak terumbu. Padang lamun menampung ikan muda yang nanti hidup di karang. Ketiganya bekerja sebagai satu sistem, sehingga merusak satu bagian akan terasa di bagian lain beberapa tahun kemudian.',
        'Kerusakan pesisir jarang terjadi sekaligus. Ia berlangsung bertahap: satu tambak dibuka, lalu satu lagi, sampai penahan gelombang alami hilang dan abrasi mulai memakan pemukiman.\n\nRestorasi yang berhasil biasanya bukan yang paling mahal, melainkan yang paling melibatkan warga sekitar sebagai pemantau. Bibit yang ditanam bersama warga cenderung dirawat; bibit yang ditanam dalam satu upacara seremonial cenderung dilupakan.'
      ]
    },
    {
      id: 'b13', type: 'book', title: 'Bisnis Kuliner Rumahan', author: 'Fajar Ramadhan',
      publisher: 'Cerdas Finansial', year: 2023, category: 'Bisnis', rating: 4.2,
      voters: 97, pages: 2,
      synopsis: 'Langkah membuka usaha makanan dari dapur rumah: menghitung harga jual yang benar, memilih menu yang tahan banting, dan menjaga kualitas saat pesanan naik.',
      content: [
        'Kesalahan paling umum pada usaha makanan rumahan adalah harga jual yang dihitung dari bahan saja. Bahan memang bagian terbesar, tetapi ada gas, kemasan, listrik, waktu kerja, dan yang paling sering lupa: penyusutan bahan yang tidak terjual.\n\nCara sederhana menghitungnya: jumlahkan seluruh biaya satu porsi, kalikan dua, lalu periksa apakah angka itu masih masuk akal dibanding harga pasar di sekitar.',
        'Menu yang baik untuk pemula bukan menu yang paling lengkap, melainkan menu yang paling sedikit. Setiap tambahan menu menambah persiapan, bahan, dan risiko sisa. Tiga menu yang dikerjakan konsisten lebih menguntungkan daripada sepuluh menu yang setengahnya jarang dipesan.\n\nKetika pesanan naik, masalahnya berpindah dari pemasaran ke kapasitas. Di titik itu, yang menentukan bukan resep lagi, melainkan alur kerja: siapa menyiapkan apa, pada jam berapa, dan apa yang dilakukan kalau pesanan datang dua kali lebih banyak dari biasanya.'
      ]
    },
    {
      id: 'b14', type: 'book', title: 'Sejarah Kereta Api Indonesia', author: 'Adi Nugroho',
      publisher: 'Arsip Bahari', year: 2018, category: 'Sejarah', rating: 4.5,
      voters: 163, pages: 2,
      synopsis: 'Perjalanan jalur kereta dari kepentingan angkutan komoditas kolonial sampai menjadi transportasi publik yang membentuk pola kota di Jawa dan Sumatra.',
      content: [
        'Jalur kereta pertama dibangun bukan untuk mengangkut orang, melainkan hasil bumi. Rel ditarik dari perkebunan menuju pelabuhan, dan stasiun muncul di tempat yang secara ekonomi menguntungkan, bukan di tempat yang paling banyak penduduknya.\n\nKarena itu, peta kota-kota di Jawa hari ini masih menyimpan jejak keputusan dagang abad lalu. Kawasan yang dulu menjadi titik kumpul komoditas tumbuh menjadi pusat perdagangan, sementara kawasan lain tetap sepi selama puluhan tahun.',
        'Masa kemerdekaan membawa perubahan arah: kereta berhenti menjadi alat angkut komoditas dan mulai diposisikan sebagai layanan publik. Namun jalur yang diwarisi tetap jalur lama, dengan semua ketidakseimbangannya.\n\nBab terakhir membahas hal yang jarang dibahas dalam sejarah transportasi: para pekerja jalur. Tukang las, penjaga pintu, dan petugas sinyal adalah orang-orang yang menjaga sistem tetap hidup, dan nama mereka hampir tidak pernah masuk arsip resmi.'
      ]
    },
    {
      id: 'b15', type: 'book', title: 'Psikologi Belajar', author: 'Wulan Sari',
      publisher: 'Lentera Ilmu', year: 2022, category: 'Sosial', rating: 4.3,
      voters: 132, pages: 2,
      synopsis: 'Ringkasan temuan penting tentang cara manusia belajar: pengulangan berjarak, uji diri, beban kognitif, dan mengapa membaca ulang terasa efektif padahal tidak.',
      content: [
        'Membaca ulang terasa produktif karena teksnya terasa semakin akrab. Rasa akrab itu mudah dikacaukan dengan pemahaman. Ketika diuji tanpa melihat teks, barulah terlihat bahwa yang terbentuk adalah rasa mengenal, bukan kemampuan mengingat.\n\nTeknik yang paling konsisten terbukti membantu justru terasa tidak nyaman: menutup buku dan mencoba menjelaskan isinya dari ingatan. Ketidaknyamanan itu tanda bahwa proses belajar benar-benar terjadi.',
        'Pengulangan berjarak bekerja karena lupa bukan musuh, melainkan bagian dari mekanisme. Materi yang diambil kembali setelah hampir lupa akan tertanam lebih kuat daripada materi yang diulang terus-menerus dalam satu malam.\n\nBeban kognitif menjelaskan mengapa penjelasan yang terlalu lengkap bisa menghambat. Ketika semua informasi diberikan sekaligus, tidak ada ruang bagi pembelajar untuk menyusun sendiri hubungan antarbagian, dan pemahaman yang tersusun sendiri itulah yang bertahan.'
      ]
    },
    {
      id: 'b16', type: 'book', title: 'Bahasa Indonesia Akademik', author: 'Tri Handoko',
      publisher: 'Penerbit Kampus', year: 2024, category: 'Bahasa', rating: 4.1,
      voters: 88, pages: 2,
      synopsis: 'Panduan menulis karya ilmiah berbahasa Indonesia: kalimat efektif, paragraf berargumen, kutipan, dan kesalahan yang paling sering muncul di skripsi.',
      content: [
        'Kalimat akademik yang baik bukan kalimat yang panjang. Ia kalimat yang hanya punya satu gagasan utama. Sebagian besar paragraf yang sulit dibaca bukan karena isinya rumit, melainkan karena tiga gagasan dijejalkan dalam satu kalimat.\n\nAturan praktisnya: kalau satu kalimat butuh dua kali tarikan napas untuk dibaca, ia perlu dipecah.',
        'Paragraf akademik punya satu tugas: memindahkan pembaca dari satu klaim ke klaim berikutnya dengan alasan yang jelas. Paragraf yang hanya berisi definisi tanpa alasan akan terasa seperti daftar, bukan argumen.\n\nKesalahan yang paling sering muncul bukan pada ejaan, melainkan pada rujukan. Klaim yang seharusnya bersumber ditulis seolah pendapat pribadi, dan pendapat pribadi ditulis seolah temuan. Memisahkan keduanya adalah latihan pertama sebelum menulis bab mana pun.'
      ]
    },
    {
      id: 'b17', type: 'book', title: 'Seni Bertutur di Depan Publik', author: 'Nabila Putri',
      publisher: 'Ruang Visual', year: 2023, category: 'Seni', rating: 4.4,
      voters: 105, pages: 2,
      synopsis: 'Teknik berbicara di depan orang banyak tanpa menghafal naskah: menyusun alur, mengelola jeda, dan mengatasi gugup yang tidak pernah sepenuhnya hilang.',
      content: [
        'Gugup tidak hilang dengan latihan panjang; ia hanya berubah bentuk. Pembicara berpengalaman tetap merasakan detak yang cepat sebelum naik panggung. Yang berubah adalah cara mereka memperlakukannya: sebagai energi, bukan sebagai peringatan.\n\nKesalahan pemula adalah menghafal kata per kata. Begitu satu kata terlupa, seluruh alur ikut runtuh. Yang perlu dihafal hanya kerangkanya: tiga sampai lima titik utama, masing-masing dengan satu contoh.',
        'Jeda adalah alat, bukan kecelakaan. Diam dua detik setelah kalimat penting membuat pendengar sempat menimbang apa yang baru saja mereka dengar. Pembicara yang takut diam biasanya berbicara lebih cepat, dan justru kehilangan pendengarnya.\n\nLatihan paling efektif bukan di depan cermin, melainkan merekam diri sendiri lalu menontonnya tanpa suara. Dari situ terlihat hal yang tidak pernah terasa saat berbicara: tangan yang terlalu banyak bergerak, mata yang terus melihat ke satu arah, dan bahu yang naik turun tanpa perlu.'
      ]
    },
    {
      id: 'b18', type: 'book', title: 'Matematika Sehari-hari', author: 'Bayu Setiawan',
      publisher: 'Sains Populer', year: 2020, category: 'Sains', rating: 4.0,
      voters: 59, pages: 2,
      synopsis: 'Matematika yang benar-benar dipakai orang dewasa: persentase, bunga, diskon, konversi satuan, dan cara memeriksa angka yang disodorkan iklan.',
      content: [
        'Diskon tiga puluh persen lalu tambahan dua puluh persen bukan berarti potongan lima puluh persen. Potongan kedua dihitung dari harga yang sudah dipotong. Selisih kecil ini menjelaskan mengapa harga akhir sering terasa lebih mahal dari perkiraan.\n\nKemampuan seperti ini bukan bakat. Ia hasil dari satu kebiasaan: menuliskan angkanya, bukan menghitungnya di kepala sambil berjalan.',
        'Bunga pinjaman punya dua wajah yang mudah tertukar: bunga per bulan dan bunga per tahun. Angka yang sama bisa terlihat ringan atau berat tergantung satuan yang dipakai, dan kebanyakan penawaran memilih satuan yang paling menyenangkan untuk dibaca.\n\nBab penutup berisi daftar periksa singkat untuk setiap angka yang muncul di iklan: dari apa angka itu dihitung, dalam satuan waktu apa, dan apa yang tidak disebutkan. Tiga pertanyaan ini cukup untuk menyaring sebagian besar klaim yang menyesatkan.'
      ]
    },

    {
      id: 'v01', type: 'video', title: 'Cara Meminjam Buku di Pustakaku', author: 'Tim Pustakaku',
      publisher: 'Pustakaku', year: 2024, category: 'Literasi', rating: 4.7, voters: 54,
      duration: '04:12', featured: true,
      synopsis: 'Panduan singkat menelusuri katalog, membuka detail buku, meminjam, dan mengembalikan koleksi dari rak pinjam.'
    },
    {
      id: 'v02', type: 'video', title: 'Menulis Ringkasan Buku yang Baik', author: 'Kelas Literasi',
      publisher: 'Kelas Literasi', year: 2024, category: 'Bahasa', rating: 4.5, voters: 41,
      duration: '18:30',
      synopsis: 'Membedakan ringkasan, ulasan, dan kutipan, lalu menyusun ringkasan yang tetap setia pada isi buku.'
    },
    {
      id: 'v03', type: 'video', title: 'Tur Ruang Baca Anak', author: 'Tim Pustakaku',
      publisher: 'Pustakaku', year: 2023, category: 'Anak', rating: 4.6, voters: 38,
      duration: '07:05',
      synopsis: 'Melihat koleksi, area baca, dan kegiatan mendongeng di ruang baca anak.'
    },
    {
      id: 'v04', type: 'video', title: 'Merawat Buku agar Awet', author: 'Konservasi Koleksi',
      publisher: 'Pustakaku', year: 2023, category: 'Literasi', rating: 4.4, voters: 26,
      duration: '09:48',
      synopsis: 'Cara menyimpan, membersihkan, dan memperbaiki kerusakan ringan pada buku koleksi.'
    },
    {
      id: 'v05', type: 'video', title: 'Wawancara: Menjadi Pembaca Aktif', author: 'Pojok Baca',
      publisher: 'Pojok Baca', year: 2024, category: 'Sastra', rating: 4.3, voters: 22,
      duration: '22:15',
      synopsis: 'Perbincangan tentang kebiasaan membaca, mencatat, dan memilih buku berikutnya.'
    },

    {
      id: 'a01', type: 'audio', title: 'Pembacaan Puisi: Senja di Pelabuhan', author: 'Sanggar Suara',
      publisher: 'Sanggar Suara', year: 2024, category: 'Sastra', rating: 4.6, voters: 47,
      duration: '06:20',
      synopsis: 'Pembacaan lima puisi tentang laut, pelabuhan, dan kepulangan.'
    },
    {
      id: 'a02', type: 'audio', title: 'Podcast Literasi #12: Kebiasaan Membaca', author: 'Pojok Baca',
      publisher: 'Pojok Baca', year: 2024, category: 'Literasi', rating: 4.5, voters: 63,
      duration: '31:40',
      synopsis: 'Diskusi tentang membangun kebiasaan membaca di tengah pekerjaan penuh.'
    },
    {
      id: 'a03', type: 'audio', title: 'Dongeng Anak: Si Kancil dan Kebun Jagung', author: 'Sanggar Suara',
      publisher: 'Sanggar Suara', year: 2023, category: 'Anak', rating: 4.8, voters: 71,
      duration: '12:05',
      synopsis: 'Dongeng untuk usia 4–8 tahun, dibacakan dengan suara dan musik sederhana.'
    },
    {
      id: 'a04', type: 'audio', title: 'Musik Instrumental untuk Membaca', author: 'Ruang Tenang',
      publisher: 'Ruang Tenang', year: 2023, category: 'Seni', rating: 4.2, voters: 34,
      duration: '24:00',
      synopsis: 'Empat lagu instrumental tanpa lirik untuk menemani waktu membaca.'
    }
  ],

  /* Postingan komunitas contoh — ikut tampil di Lini Masa sebagai aktivitas
     anggota lain. Hapus array ini kalau ingin lini masa benar-benar kosong. */
  community: [
    { id: 'c1', name: 'Imam Perdana', initials: 'IP', tone: 'tone-1', action: 'Meminjam', itemId: 'b03', agoHours: 2, likes: 3,
      comments: [{ name: 'Nadia Rahma', text: 'Bab peta rempahnya bagus banget.' }] },
    { id: 'c2', name: 'Sopida Anna', initials: 'SA', tone: 'tone-2', action: 'Meminjam', itemId: 'b07', agoHours: 5, likes: 1, comments: [] },
    { id: 'c3', name: 'Nadia Rahma', initials: 'NR', tone: 'tone-3', action: 'Menyelesaikan', itemId: 'b09', agoHours: 9, likes: 5,
      comments: [{ name: 'Gilang Pratama', text: 'Anak saya suka ceritanya.' }, { name: 'Imam Perdana', text: 'Bagus buat dibacakan malam hari.' }] },
    { id: 'c4', name: 'Gilang Pratama', initials: 'GP', tone: 'tone-4', action: 'Mengulas', itemId: 'b05', agoHours: 14, likes: 4, comments: [] },
    { id: 'c5', name: 'Intan Permata', initials: 'IP', tone: 'tone-5', action: 'Meminjam', itemId: 'b02', agoHours: 26, likes: 0, comments: [] }
  ]
};
