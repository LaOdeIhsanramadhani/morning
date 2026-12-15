A LITTLE MORNING FOR SINTA
==========================

ISI FILE
- index.html             Website utama
- firebase-config.js     Konfigurasi Firebase (isi sendiri)
- database.rules.json    Contoh aturan Realtime Database

CARA MENJALANKAN LOKAL
1. Simpan folder ini di komputer.
2. Isi firebase-config.js dari Firebase Console.
3. Karena memakai JavaScript module, jalankan melalui local server (contoh VS Code extension Live Server).
   Jangan membuka index.html dengan double-click file://.
4. Buka alamat localhost yang diberikan Live Server.

SAMBUNGKAN FIREBASE REALTIME DATABASE
1. Buka https://console.firebase.google.com/
2. Buat project, lalu tambahkan aplikasi Web (ikon </>).
3. Salin konfigurasi web ke firebase-config.js.
4. Buat Realtime Database dan pilih lokasi yang sesuai.
5. Salin database.rules.json ke tab Realtime Database > Rules, lalu Publish.
6. Pastikan databaseURL di firebase-config.js sama persis dengan URL database di Firebase Console.

PENTING TENTANG PRIVASI
- Rules contoh ini menolak pembacaan publik; pengunjung hanya bisa membuat entri baru.
- Ini cocok untuk menyimpan kiriman, tetapi halaman admin belum dibuat di versi awal ini.
- Untuk membaca kiriman, buat autentikasi admin (Firebase Authentication) dan tambahkan aturan read khusus UID admin. Jangan mengaktifkan .read publik.
- Rules ini contoh awal, bukan sistem anti-spam lengkap. Sebelum dipublikasikan, tambahkan validasi field dan pembatasan spam sesuai kebutuhan.
- Jangan pernah menaruh service-account key atau rahasia admin di JavaScript frontend.

MUSIC
- Jika punya file audio yang boleh digunakan, taruh di assets/sunflower.mp3.
- Tombol musik baru memutar setelah diklik; musik tidak autoplay.
- File audio tidak disertakan.

CATATAN
- Tanpa konfigurasi Firebase yang valid, data check-in dan wish disimpan sementara di localStorage browser itu saja.
- Agar kiriman dari perangkat Sinta tersimpan di database online, Firebase harus dikonfigurasi.
- Untuk deploy GitHub Pages, upload semua file dalam folder ini ke repository dan aktifkan Settings > Pages.
