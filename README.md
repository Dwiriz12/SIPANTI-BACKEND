# SIPANTI Backend

Backend dari SIPANTI (Sistem Informasi Pengelolaan Panti Asuhan Amal Mulia Qurani), aplikasi untuk mengelola data anak asuh. Dibuat dengan NestJS dan TypeScript, menyediakan endpoint untuk melihat, menambah, mengubah, dan menghapus data anak asuh. Project ini melanjutkan aplikasi frontend SIPANTI yang sebelumnya masih memakai mock API.

## Week 9 - NestJS Dasar + Struktur MVC

Pada week 9 dibuat fondasi backend untuk data utama Anak Asuh dengan pola MVC di NestJS. Data yang dikelola mencakup identitas anak, data pendidikan, data kesehatan, dan data wali. Bagian-bagian yang dibuat:

- Entity mendefinisikan bentuk data anak asuh, seperti nama, jenis kelamin, tempat dan tanggal lahir, status, pendidikan, golongan darah, alamat asal, wali, dan dokumen. Beberapa field memakai union type, misalnya jenis kelamin dan golongan darah.
- Module mengelompokkan controller dan service dalam AnakAsuhModule, lalu didaftarkan di AppModule.
- Controller menangani request GET, POST, PATCH, dan DELETE. Semua pekerjaan diteruskan ke service lewat dependency injection, bukan membuat instance sendiri.
- Service menyimpan data sementara di array memori dan berisi logika CRUD. ID dibuat otomatis dengan format AA-YYYY-NNN, misalnya AA-2026-001.
- DTO memisahkan bentuk data untuk create dan update. DTO update dibuat dari DTO create dengan PartialType, sehingga semua field jadi opsional.
- Validasi memakai class-validator dan ValidationPipe global. Aturannya antara lain IsString, MinLength, IsIn, IsDateString, IsInt, Min, Max, Matches, IsOptional, dan IsArray.
- Error ditangani dengan NotFoundException saat data tidak ditemukan dan ConflictException saat data dengan nama dan tanggal lahir yang sama sudah ada.
- CORS diaktifkan agar frontend bisa mengakses backend.
- Usia dihitung otomatis dari tanggal lahir saat data dikembalikan, dan dokumen serta riwayat kegiatan dikembalikan sebagai array kosong jika belum diisi.

Endpoint yang tersedia:

- GET /anak-asuh untuk menampilkan semua data
- GET /anak-asuh/:id untuk menampilkan satu data
- POST /anak-asuh untuk menambah data
- PATCH /anak-asuh/:id untuk mengubah sebagian data
- DELETE /anak-asuh/:id untuk menghapus data

## Week 10 - REST API + PostgreSQL + Prisma

Pada week 10 penyimpanan data dipindahkan dari array memori ke database PostgreSQL menggunakan Prisma ORM, sehingga data tersimpan permanen.

- Database PostgreSQL bernama sipanti.
- Model AnakAsuh didefinisikan di prisma/schema.prisma dengan field sesuai data anak asuh.
- Migrasi dijalankan dengan npx prisma migrate dev sehingga tabel anak_asuh terbentuk.
- Sebanyak 15 data awal diisi melalui prisma/seed.mjs.
- PrismaService dibuat sebagai provider dan didaftarkan lewat PrismaModule.
- Service anak asuh memakai Prisma Client untuk create, read, update, dan delete.
- Controller tidak diubah, masih memanggil service yang sama.
- Data tetap tersimpan setelah server di-restart.
- Endpoint tambahan GET /anak-asuh/statistik menampilkan jumlah total, aktif, dan alumni.
- Screenshot tahapan serta tampilan desktop dan mobile ada di docs/ss/week 10.

## Week 11 - JWT Auth + Keamanan Dasar

Pada week 11 ditambahkan autentikasi dengan JWT dan beberapa lapisan keamanan dasar. Sebelumnya semua endpoint terbuka, sekarang data anak asuh hanya bisa diakses setelah login.

Bagian yang menangani JWT Auth:

- Tabel users dibuat melalui migrasi Prisma. Kolomnya id, nama, email yang unik, dan password_hash. Password asli tidak pernah disimpan.
- Register ada di AuthService.register. Password di-hash memakai bcrypt.hash dengan cost 10 sebelum disimpan. Respons register memakai select sehingga password_hash tidak ikut dikembalikan. Kalau email sudah terdaftar, server membalas 409.
- Login ada di AuthService.login. Password yang dikirim dicocokkan dengan hash di database memakai bcrypt.compare. Kalau cocok, server menerbitkan token dengan jwt.signAsync berisi sub dan email, ditandatangani memakai JWT_SECRET dari environment variable. Token berlaku 15 menit. Kalau email tidak ditemukan atau password salah, pesan errornya sengaja dibuat sama supaya tidak bisa dipakai menebak email mana yang terdaftar.
- JwtAuthGuard di src/auth/jwt-auth.guard.ts mengambil token dari header Authorization dengan format Bearer. Token diverifikasi memakai jwt.verifyAsync, yang sekaligus memeriksa tanda tangan dan masa berlaku. Kalau header tidak ada, formatnya salah, atau token tidak valid, guard melempar 401 Unauthorized.
- Guard dipasang di AnakAsuhController memakai UseGuards, sehingga seluruh endpoint anak asuh otomatis privat.
- Di frontend, token disimpan di localStorage lewat layanan auth, lalu dilampirkan pada setiap permintaan oleh anakAsuhApi. Halaman dashboard, data anak, tambah, dan edit dibungkus ProtectedRoute supaya tidak bisa dibuka tanpa login.

Bagian yang menangani keamanan dasar:

- Security header dipasang dengan helmet di src/main.ts. Header yang muncul antara lain Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options nosniff, X-Frame-Options, dan Referrer-Policy.
- Rate limiting memakai ThrottlerModule yang didaftarkan sebagai APP_GUARD di AppModule, dengan batas 10 permintaan per menit. Endpoint login diberi batas lebih ketat lewat decorator Throttle, yaitu 5 percobaan per menit. Percobaan melebihi batas dibalas 429 Too Many Requests. Ini melengkapi bcrypt, karena bcrypt memperlambat tiap percobaan sedangkan rate limiting membatasi jumlahnya.
- Validasi input memakai DTO dan ValidationPipe global dengan whitelist, sehingga properti asing dibuang dan tipe data dikonversi.

Mitigasi ancaman:

- SQL Injection. Semua akses database memakai Prisma Client, misalnya prisma.user.findUnique dan prisma.anakAsuh.create. Prisma mengirim nilai sebagai parameter terpisah, bukan menyambungnya ke string query, sehingga input seperti tanda kutip tidak bisa mengubah perintah SQL. Tidak ada query mentah yang disusun dari input pengguna.
- XSS. Di sisi backend, helmet mengaktifkan Content-Security-Policy yang membatasi sumber skrip, ditambah X-Content-Type-Options nosniff supaya browser tidak menebak tipe konten. Di sisi frontend, React menampilkan data sebagai teks lewat JSX sehingga karakter HTML di-escape otomatis, dan tidak ada pemakaian dangerouslySetInnerHTML.
- CSRF. Token dikirim lewat header Authorization, bukan cookie. Browser tidak melampirkan header ini secara otomatis pada permintaan dari situs lain, sehingga permintaan palsu dari domain asing tidak membawa kredensial. CORS juga dibatasi pada origin frontend.

Endpoint autentikasi yang tersedia:

- POST /auth/register untuk membuat akun pengurus
- POST /auth/login untuk masuk dan mendapatkan accessToken

Screenshot pengujian ada di docs/ss/week 11, meliputi respons register, isi tabel users yang menunjukkan password sudah ter-hash, respons login yang berisi accessToken, header Authorization Bearer pada tab Network, respons 401 tanpa token dan dengan token salah, security header, serta respons 429.

## Menjalankan

Prasyarat: Node.js 24 atau lebih baru.

npm install
npm run start:dev

Server berjalan di http://localhost:3000.

## Pengujian

Endpoint diuji memakai REST Client di VS Code melalui file anak-asuh.http, mulai dari GET, POST, PATCH, DELETE, sampai pengujian error 404 dan 409. Screenshot hasil pengujian ada di docs/ss/week 9/.

Pengujian week 10 meliputi GET semua, GET satu, POST, PATCH, DELETE, GET data yang tidak ada, dan GET statistik. Screenshot pengujian week 10 ada di docs/ss/week 10/.

Pengujian week 11 meliputi register berhasil, register email duplikat, register password terlalu pendek, login berhasil, login password salah, akses endpoint privat tanpa token, dengan token salah, dan dengan token benar, sampai percobaan login berulang yang menghasilkan 429. Pengujian memakai file auth.http di REST Client dan browser untuk melihat header Authorization pada tab Network. Screenshot pengujian week 11 ada di docs/ss/week 11/.
