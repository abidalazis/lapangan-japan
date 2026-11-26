# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## Website Dashboard & Booking — Lapangan Bulutangkis Japan

**Status:** MVP — siap menjadi acuan implementasi  
**Platform:** Google Apps Script Web App  
**Database:** Satu Google Spreadsheet dengan beberapa tab  
**Target perangkat:** HP (mobile-first), tablet, dan laptop  
**Bahasa antarmuka:** Bahasa Indonesia  
**Versi:** 1.0

---

## 1. Ringkasan Produk

Lapangan Bulutangkis Japan membutuhkan website untuk menampilkan jadwal dua lapangan badminton dan mengelola pemesanan secara terpusat. Website memiliki dashboard publik yang langsung menampilkan jadwal, serta halaman Admin yang hanya dapat digunakan setelah login.

Pelanggan dapat melihat jadwal, memilih satu slot (tanggal, lapangan, dan sesi), mengisi formulir, lalu diarahkan ke WhatsApp Admin dengan pesan booking yang sudah terisi. Pengajuan dicatat sebagai **PENDING** dan langsung mengunci slot sampai Admin menyetujui atau menolaknya.

Admin juga dapat memasukkan booking manual dan booking bulanan. Keduanya langsung berstatus **BOOKED**. Booking bulanan dibuat satu kali untuk satu hari rutin, satu lapangan, satu sesi, dan satu bulan; sistem kemudian menghasilkan seluruh tanggal yang sesuai.

MVP harus mengutamakan alur yang sederhana, cepat, mudah dipahami, dan nyaman digunakan dari HP maupun tablet. Google Sheets menjadi penyimpanan data, sedangkan Google Apps Script menangani logika aplikasi dan menyediakan web app.

## 2. Tujuan Produk

1. Menampilkan ketersediaan dua lapangan dalam satu dashboard yang mudah dibaca.
2. Mengurangi bentrok dan double booking.
3. Memudahkan pelanggan mengajukan booking mandiri tanpa membuat akun.
4. Mempertahankan kendali persetujuan dan pengaturan jadwal di tangan Owner/Admin.
5. Memudahkan Admin mengelola booking reguler, booking bulanan, dan penutupan lapangan.
6. Menggantikan pencatatan jadwal manual yang tersebar dengan satu sumber data.

### 2.1 Indikator keberhasilan MVP

- Pengunjung dapat mengetahui status slot tanpa login.
- Pengunjung dapat mengajukan satu slot melalui alur yang singkat.
- Slot yang sudah PENDING atau BOOKED tidak dapat dipesan lagi.
- Admin dapat menyetujui, menolak, membuat, mengubah, memindahkan, dan menghapus booking.
- Booking bulanan menghasilkan seluruh tanggal yang sesuai secara otomatis.
- Website dapat digunakan dengan nyaman di layar HP dan tablet.
- Semua perubahan jadwal tersimpan konsisten di Google Sheets.

## 3. Pengguna dan Hak Akses

### 3.1 Pengunjung / Pelanggan

- Tidak perlu membuat akun atau login.
- Dapat melihat dashboard dan jadwal tanggal lain, termasuk bulan berikutnya.
- Dapat mengajukan booking hanya untuk tanggal yang masih berada di bulan kalender berjalan.
- Hanya dapat mengajukan satu lapangan dan satu sesi dalam satu pengajuan.
- Tidak dapat mengubah, menghapus, atau menyetujui booking.
- Setelah mengirim formulir, diarahkan ke WhatsApp Admin.

### 3.2 Owner / Admin

- Menggunakan satu akun bersama (username dan password yang sama) pada MVP.
- Memiliki akses ke halaman Admin setelah login.
- Memiliki kewenangan yang sama pada MVP.
- Dapat mengelola pengajuan, jadwal, booking bulanan, penutupan jadwal, dan pengaturan WhatsApp.

Akun individual dan pembagian hak akses Owner/Admin dapat dipertimbangkan pada fase berikutnya.

## 4. Ruang Lingkup MVP

### 4.1 Termasuk MVP

- Dashboard publik.
- Dua lapangan: Lapangan 1 dan Lapangan 2.
- Tiga sesi tetap: Pagi, Siang, dan Malam.
- Navigasi tanggal: sebelumnya, berikutnya, pilih tanggal, dan kembali ke Hari Ini.
- Status slot: AVAILABLE, PENDING, BOOKED, dan CLOSED.
- Nama publik pemesan pada slot BOOKED.
- Formulir booking publik tanpa login.
- Pengalihan ke WhatsApp Admin dengan pesan terformat.
- Login Admin dengan satu akun bersama.
- Dashboard Admin.
- Daftar pengajuan booking dan tindakan Setujui/Tolak.
- Input booking manual.
- Booking bulanan berdasarkan satu hari rutin, satu lapangan, satu sesi, dan satu bulan.
- Edit, hapus, dan pindahkan booking.
- Pengaturan nomor WhatsApp Admin melalui halaman Admin.
- Pengaturan hari operasional dan penutupan lapangan/sesi untuk event.
- Google Sheets sebagai database.
- Validasi bentrok di sisi server.

### 4.2 Tidak termasuk MVP

- Pembayaran online, QRIS, payment gateway, dan pencatatan status pembayaran.
- Akun atau login pelanggan.
- Konfirmasi WhatsApp otomatis setelah Admin menyetujui/menolak.
- WhatsApp API atau integrasi bot.
- Pembatalan mandiri pelanggan.
- Pengubahan atau pembatalan satu tanggal dari booking bulanan.
- Booking pelanggan untuk bulan berikutnya.
- Booking beberapa slot sekaligus dalam satu formulir.
- Pengaturan jam mulai, jam selesai, dan durasi sesi.
- Pengelolaan beberapa akun Admin dan role permission terpisah.
- Laporan keuangan dan analitik lanjutan.
- Aplikasi Android/iOS native.

## 5. Struktur Dashboard Publik

### 5.1 Halaman awal

Saat website dibuka, halaman pertama adalah dashboard jadwal publik, bukan halaman login.

Informasi utama:
- Nama brand: **Lapangan Bulutangkis Japan**.
- Tanggal yang sedang dilihat.
- Tombol tanggal sebelumnya dan berikutnya.
- Tombol **Hari Ini**.
- Pemilih tanggal (date picker).
- Tabel atau kartu jadwal untuk dua lapangan dan tiga sesi.
- Tombol atau tindakan Booking pada slot yang dapat dipesan.

### 5.2 Struktur jadwal

Setiap tanggal mempunyai enam slot:

| Sesi | Lapangan 1 | Lapangan 2 |
|---|---|---|
| Pagi | 1 slot | 1 slot |
| Siang | 1 slot | 1 slot |
| Malam | 1 slot | 1 slot |

Tidak ada jam mulai, jam selesai, atau durasi sesi pada MVP. Nama sesi saja yang digunakan.

### 5.3 Status dan tampilan

| Status | Makna | Perilaku pelanggan |
|---|---|---|
| AVAILABLE / Kosong | Slot belum dipesan dan tidak ditutup | Dapat mengajukan booking jika tanggal berada di bulan berjalan |
| PENDING / Menunggu | Pengajuan pelanggan menunggu keputusan Admin | Tidak dapat dipilih |
| BOOKED / Terisi | Booking sudah dikonfirmasi atau dibuat Admin | Tidak dapat dipilih |
| CLOSED / Ditutup | Slot atau lapangan ditutup untuk operasional/event | Tidak dapat dipilih |

Warna status harus konsisten dan selalu disertai teks agar tidak bergantung pada warna saja.

### 5.4 Nama pemesan

- Untuk status BOOKED, tampilkan nama publik pemesan, misalnya **PB. Budi** atau nama yang ditentukan Admin.
- Jangan tampilkan nomor WhatsApp atau informasi kontak pribadi pada dashboard publik.
- Untuk status PENDING, cukup tampilkan label **Menunggu**, tanpa nama dan nomor kontak pelanggan.
- Untuk booking bulanan, nama publik pemesan tampil pada setiap tanggal yang dihasilkan.

### 5.5 Navigasi tanggal dan batas booking

- Saat pertama dibuka, dashboard menampilkan tanggal hari ini.
- Pengunjung dapat berpindah ke tanggal sebelumnya/berikutnya dan memilih tanggal lain.
- Pengunjung boleh melihat jadwal bulan depan, termasuk slot yang telah dikunci oleh booking bulanan.
- Pelanggan hanya dapat mengajukan booking untuk tanggal di bulan kalender saat ini.
- Tanggal yang sudah lewat tidak dapat dipesan.
- Tombol Booking dinonaktifkan atau tidak ditampilkan untuk tanggal di luar bulan berjalan.
- Admin dapat membuat booking bulanan untuk bulan berikutnya dan jadwalnya harus langsung terlihat pada dashboard publik.

## 6. Alur Booking Pelanggan

### 6.1 Alur utama

1. Pelanggan membuka website dan melihat dashboard.
2. Pelanggan memilih tanggal yang masih berada di bulan berjalan.
3. Pelanggan memilih satu slot AVAILABLE.
4. Website menampilkan formulir dengan tanggal, lapangan, dan sesi sudah terisi otomatis.
5. Pelanggan mengisi:
   - Nama pemesan.
   - Nomor WhatsApp.
   - Catatan tambahan (opsional).
6. Pelanggan menekan tombol **Kirim Booking via WhatsApp**.
7. Server memvalidasi ulang slot dan membuat pengajuan berstatus PENDING.
8. Slot langsung terkunci dan dashboard menampilkan status PENDING.
9. Browser membuka WhatsApp Admin dengan pesan booking yang sudah terformat.
10. Admin memeriksa pesan dan pengajuan pada halaman Admin.
11. Admin menyetujui atau menolak pengajuan.
12. Admin menghubungi pelanggan secara manual melalui WhatsApp untuk menyampaikan hasilnya.

### 6.2 Format pesan WhatsApp

Pesan yang disiapkan otomatis:

```text
Halo Admin Lapangan Bulutangkis Japan, saya ingin mengajukan booking.

Nama: [Nama Pemesan]
No. WhatsApp: [Nomor WhatsApp]
Tanggal: [Tanggal Booking]
Lapangan: [Lapangan 1 / Lapangan 2]
Sesi: [Pagi / Siang / Malam]
Catatan: [Catatan atau "-"]

Mohon konfirmasi booking saya. Terima kasih.
```

Nomor WhatsApp tujuan dapat diubah dari halaman Pengaturan Admin. Pesan dibuka melalui tautan WhatsApp (click-to-chat) dengan teks yang sudah di-encode dengan benar.

**Catatan penting:** membuka WhatsApp tidak menjamin pelanggan benar-benar menekan tombol Kirim. Karena itu, website harus menjelaskan bahwa pengajuan tercatat sebagai PENDING dan pelanggan perlu mengirim pesan WhatsApp untuk menghubungi Admin. Admin tetap memverifikasi pengajuan sebelum menyetujui.

### 6.3 Aturan PENDING

- Pengajuan yang berhasil dibuat langsung menjadi PENDING.
- PENDING langsung mengunci slot.
- Tidak ada batas waktu kedaluwarsa otomatis pada MVP.
- Slot tetap terkunci sampai Admin menyetujui atau menolak.
- Admin dapat menolak pengajuan jika pelanggan tidak mengirim pesan WhatsApp atau pengajuan tidak valid.
- Pengunjung lain tidak dapat mengajukan slot yang sama.
- Status PENDING tidak boleh dianggap sebagai booking terkonfirmasi.

### 6.4 Persetujuan dan penolakan

- **Setujui:** status berubah menjadi BOOKED; nama publik pemesan tampil pada dashboard.
- **Tolak:** pengajuan ditandai REJECTED dan slot kembali AVAILABLE, kecuali ada booking lain atau penutupan yang berlaku.
- Admin menghubungi pelanggan secara manual melalui WhatsApp.
- MVP tidak mengirim pesan WhatsApp otomatis setelah keputusan Admin.

## 7. Booking oleh Admin

### 7.1 Booking manual

Admin dapat memasukkan booking yang diterima melalui WhatsApp, telepon, atau secara langsung.

Data minimal:
- Nama pemesan / nama publik.
- Nomor WhatsApp (opsional untuk booking yang tidak memerlukan kontak).
- Tanggal.
- Lapangan.
- Sesi.
- Catatan (opsional).

Setelah disimpan, booking langsung berstatus BOOKED.

### 7.2 Edit, hapus, dan pindahkan booking

Admin dapat:
- Mengubah nama pemesan.
- Mengubah nomor WhatsApp dan catatan.
- Mengubah tanggal, lapangan, dan sesi.
- Memindahkan booking ke slot lain.
- Menghapus booking.

Semua perubahan harus memvalidasi ketersediaan slot tujuan. Jika slot tujuan PENDING, BOOKED, atau CLOSED, perubahan ditolak dengan pesan yang mudah dipahami.

Untuk booking bulanan, perubahan satu tanggal tidak otomatis mengubah seluruh jadwal rutin lainnya. Pada MVP, pengelolaan satu kejadian dari booking bulanan dapat dibatasi; Admin dapat menghapus booking bulanan dan membuat ulang sesuai kebutuhan.

## 8. Booking Bulanan (Recurring Booking)

### 8.1 Definisi

Booking bulanan adalah satu data induk pemesanan untuk satu kombinasi:
- Satu pelanggan.
- Satu lapangan.
- Satu hari rutin dalam seminggu.
- Satu sesi.
- Satu bulan dan tahun.

Contoh: Budi menyewa Lapangan 1 setiap Senin sesi Malam selama Desember 2026.

Admin cukup membuat satu booking bulanan. Sistem menghasilkan satu booking BOOKED untuk setiap tanggal Senin yang jatuh pada Desember 2026.

Jika pelanggan menginginkan Senin dan Rabu, Admin membuat dua booking bulanan terpisah.

### 8.2 Formulir booking bulanan

- Nama pelanggan.
- Nama publik pemesan (contoh: PB. Budi).
- Lapangan (1 atau 2).
- Hari rutin (Senin–Minggu, satu pilihan).
- Sesi (Pagi, Siang, Malam).
- Bulan.
- Tahun.
- Catatan (opsional).

### 8.3 Aturan pembuatan

1. Admin memilih bulan dan tahun.
2. Sistem menghitung semua tanggal yang sesuai dengan hari rutin dalam bulan tersebut.
3. Sistem memeriksa seluruh slot hasil sebelum menyimpan.
4. Jika seluruh slot tersedia, sistem membuat jadwal BOOKED untuk semua tanggal.
5. Jika ada bentrok, sistem menampilkan tanggal dan slot yang bentrok.
6. Untuk MVP, proses simpan harus bersifat all-or-nothing: jangan membuat sebagian jadwal jika sebagian lainnya bentrok.
7. Booking bulanan langsung berstatus BOOKED.
8. Jadwal bulan berikutnya yang dibuat Admin langsung terlihat oleh pengunjung, tetapi pelanggan belum dapat mengajukan booking untuk bulan tersebut.

### 8.4 Aturan tetap selama periode

- Booking bulanan berlaku untuk semua tanggal hasil dalam bulan yang dipilih.
- Jika pelanggan tidak hadir pada salah satu tanggal, jadwal tetap BOOKED.
- Belum ada pembatalan satu tanggal, penggantian hari, atau permintaan perubahan oleh pelanggan.
- Perpanjangan bulan berikutnya dilakukan dengan membuat booking bulanan untuk bulan berikutnya.
- Sistem tidak boleh membuat jadwal yang menimpa booking atau penutupan yang sudah ada.

## 9. Penutupan Lapangan dan Hari Operasional

Admin dapat mengatur operasional untuk menangani hari libur atau event.

### 9.1 Pengaturan operasional

- Admin dapat mengatur hari operasional.
- Admin dapat menutup tanggal tertentu karena event atau kebutuhan operasional.
- Admin dapat menutup satu lapangan atau kedua lapangan.
- Admin dapat menutup seluruh sesi atau sesi tertentu.
- Admin dapat mengisi alasan penutupan, misalnya **Event Internal**.
- Slot CLOSED tidak dapat diajukan pelanggan.
- Dashboard menampilkan status Ditutup dan alasan yang aman untuk ditampilkan kepada publik.

### 9.2 Penanganan pengajuan yang sudah ada

- Admin sebaiknya menolak pengajuan PENDING yang terdampak terlebih dahulu.
- Admin menghubungi pelanggan secara manual melalui WhatsApp untuk menjelaskan adanya event.
- Sistem tidak membatalkan booking secara otomatis.
- Jika masih terdapat booking BOOKED pada slot yang hendak ditutup, sistem memberi peringatan yang jelas dan meminta Admin menyelesaikan penanganan booking tersebut terlebih dahulu. Jangan menghapus atau membatalkan booking secara diam-diam.

## 10. Halaman Admin

Halaman Admin hanya dapat diakses setelah login. Dashboard publik tetap menjadi halaman pertama website.

### 10.1 Navigasi utama

Gunakan empat menu utama yang sederhana:

1. **Dashboard Admin**
2. **Pengajuan Booking**
3. **Kelola Jadwal**
4. **Booking Bulanan**

Pengaturan nomor WhatsApp dan operasional dapat diletakkan pada menu Pengaturan yang mudah ditemukan, tanpa memenuhi navigasi utama.

### 10.2 Dashboard Admin

Tampilkan ringkasan:
- Jumlah slot AVAILABLE untuk tanggal yang dipilih.
- Jumlah PENDING.
- Jumlah BOOKED.
- Jumlah CLOSED.
- Daftar pengajuan PENDING terbaru.
- Tombol cepat menuju Pengajuan Booking dan Kelola Jadwal.

### 10.3 Pengajuan Booking

Tampilkan daftar dengan:
- Nama pemesan.
- Tanggal.
- Lapangan.
- Sesi.
- Nomor WhatsApp.
- Catatan.
- Waktu pengajuan.
- Status.

Tindakan:
- Setujui.
- Tolak.

Gunakan konfirmasi sebelum tindakan penting dan tampilkan notifikasi hasil yang jelas. Pengajuan PENDING yang lama tetap terlihat sampai Admin memutuskan.

### 10.4 Kelola Jadwal

- Lihat jadwal berdasarkan tanggal.
- Tambah booking manual.
- Edit booking.
- Pindahkan booking.
- Hapus booking.
- Tutup atau buka kembali slot sesuai aturan validasi.
- Tampilkan sumber booking (pelanggan, manual, bulanan) agar Admin mudah mengenalinya.

### 10.5 Booking Bulanan

- Buat booking bulanan.
- Pilih satu hari rutin, satu lapangan, satu sesi, satu bulan, dan satu tahun.
- Lihat daftar booking bulanan yang telah dibuat.
- Tampilkan tanggal-tanggal hasil.
- Validasi bentrok sebelum menyimpan.

### 10.6 Pengaturan

Minimal:
- Nomor WhatsApp Admin.
- Hari operasional.
- Pengaturan dasar identitas website jika diperlukan.

Nomor WhatsApp harus disimpan di Google Sheets dan dapat diubah dari halaman Admin tanpa mengedit kode.

## 11. Desain UI/UX

### 11.1 Arah visual

Gaya **Sporty Modern**:
- Hijau khas lapangan badminton sebagai warna utama.
- Putih sebagai latar untuk menjaga keterbacaan.
- Aksen kuning lime secukupnya untuk penekanan.
- Teks gelap dengan kontras yang baik.
- Tampilan bersih, modern, dan tidak ramai.

### 11.2 Prinsip mobile-first

- Rancang terlebih dahulu untuk layar HP.
- Dashboard jadwal harus mudah dipindai tanpa perlu memperbesar layar.
- Pada HP, gunakan kartu atau tabel responsif yang tidak memaksa pengguna melakukan scroll horizontal berlebihan.
- Pada tablet dan laptop, manfaatkan ruang lebih lebar untuk menampilkan dua lapangan berdampingan.
- Tombol utama memiliki area sentuh yang nyaman.
- Formulir singkat, label jelas, dan nilai pilihan mudah dipilih.
- Gunakan bottom navigation atau menu ringkas yang sesuai untuk layar kecil.
- Hindari modal bertingkat dan langkah yang tidak perlu.

### 11.3 Prinsip alur

- Dashboard publik langsung terbuka saat website diakses.
- Booking dimulai dari slot yang dipilih; tanggal, lapangan, dan sesi terisi otomatis.
- Selalu tampilkan status proses setelah pelanggan mengirim pengajuan.
- Admin dapat mencapai tindakan utama dalam sedikit langkah.
- Berikan pesan kesalahan yang spesifik, bukan pesan teknis.
- Sediakan konfirmasi untuk tindakan destruktif seperti menolak atau menghapus booking.

## 12. Teknologi dan Arsitektur

### 12.1 Stack

- **Frontend:** HTML, CSS, JavaScript.
- **Backend:** Google Apps Script.
- **Database:** Satu file Google Spreadsheet dengan beberapa tab.
- **Deployment:** Google Apps Script Web App.

### 12.2 Prinsip implementasi

- Pisahkan UI publik, UI Admin, logika bisnis, dan akses data.
- Semua validasi penting dilakukan kembali di server Apps Script.
- Jangan mengandalkan validasi frontend untuk mencegah bentrok.
- Gunakan `LockService` pada operasi yang mengubah slot (buat booking, approve, reject, edit, pindah, tutup/buka slot, dan membuat booking bulanan) untuk mengurangi risiko dua permintaan bersamaan mengambil slot yang sama.
- Lakukan pemeriksaan ketersediaan ulang di dalam lock sebelum menulis data.
- Gunakan ID unik untuk setiap booking dan booking bulanan.
- Simpan tanggal dengan format konsisten, misalnya ISO `YYYY-MM-DD`, dan tetapkan zona waktu spreadsheet serta Apps Script ke `Asia/Jakarta`.
- Gunakan operasi batch untuk membuat banyak jadwal bulanan.
- Hindari menghapus baris sebagai cara utama mengubah status; gunakan status dan timestamp agar data tetap dapat ditelusuri.
- Tampilkan pesan kegagalan yang dapat dimengerti pengguna.

### 12.3 Keamanan

- Dashboard publik hanya menerima data yang memang aman untuk ditampilkan.
- Jangan pernah mengirim nomor WhatsApp pelanggan atau data sensitif ke frontend publik.
- Semua endpoint Admin wajib memeriksa autentikasi dan otorisasi di server.
- Jangan mengandalkan menyembunyikan tombol Admin sebagai pengamanan.
- Jangan menyimpan password dalam bentuk teks biasa. Gunakan penyimpanan hash dengan salt atau mekanisme autentikasi yang aman dan sesuai kemampuan Apps Script.
- Lindungi token sesi, validasi masa berlaku sesi, dan lakukan logout.
- Validasi serta normalisasi semua input dari browser.
- Batasi akses baca/tulis Google Sheets pada akun pemilik deployment.
- Jangan menaruh secret, password, atau token privat di JavaScript frontend.
- Catat waktu pembuatan dan perubahan data.

Catatan deployment: akses publik website dan akses Admin harus dipisahkan secara logis. Konfigurasi deployment Apps Script perlu diuji agar pengunjung dapat memakai fitur publik tanpa memperoleh akses langsung ke spreadsheet atau fungsi Admin.

## 13. Struktur Google Sheets yang Disarankan

Gunakan satu Google Spreadsheet dengan tab berikut.

### 13.1 `Bookings`

Menyimpan semua kejadian slot, baik pengajuan pelanggan, booking manual, maupun hasil booking bulanan.

Kolom yang disarankan:
- `booking_id`
- `source` (CUSTOMER / MANUAL / MONTHLY)
- `monthly_booking_id` (kosong jika bukan booking bulanan)
- `customer_name`
- `public_name`
- `phone`
- `booking_date` (YYYY-MM-DD)
- `court` (COURT_1 / COURT_2)
- `session` (MORNING / AFTERNOON / NIGHT)
- `status` (PENDING / BOOKED / REJECTED / CANCELLED)
- `notes`
- `created_at`
- `updated_at`
- `decided_at`
- `decided_by`

Kombinasi aktif `booking_date + court + session` harus unik untuk status yang mengunci slot (PENDING dan BOOKED). Status CLOSED dikelola melalui data penutupan tersendiri atau mekanisme yang konsisten.

### 13.2 `MonthlyBookings`

Menyimpan data induk booking bulanan:
- `monthly_booking_id`
- `customer_name`
- `public_name`
- `phone`
- `court`
- `weekday`
- `session`
- `month`
- `year`
- `notes`
- `status`
- `created_at`
- `updated_at`

Setiap jadwal tanggal yang dihasilkan juga dicatat di `Bookings` dengan referensi `monthly_booking_id`.

### 13.3 `Admins`

Menyimpan konfigurasi akun Admin bersama:
- `username`
- `password_hash`
- `password_salt`
- `updated_at`

Jangan simpan password mentah.

### 13.4 `Settings`

Menyimpan konfigurasi:
- `business_name`
- `admin_whatsapp`
- `timezone`
- `operating_days`
- pengaturan dasar lain yang diperlukan.

### 13.5 `Closures`

Menyimpan penutupan:
- `closure_id`
- `closure_date`
- `court` (COURT_1 / COURT_2 / ALL)
- `session` (MORNING / AFTERNOON / NIGHT / ALL)
- `reason`
- `status` (ACTIVE / INACTIVE)
- `created_at`
- `created_by`

### 13.6 `ActivityLog` (disarankan)

- `log_id`
- `actor`
- `action`
- `target_id`
- `description`
- `created_at`

Untuk MVP, log dapat dibuat sederhana, tetapi berguna untuk mengetahui perubahan jadwal.

## 14. Aturan Bisnis dan Validasi

1. Satu tanggal memiliki enam kombinasi slot: dua lapangan dikali tiga sesi.
2. Satu slot hanya dapat memiliki satu booking aktif.
3. PENDING dan BOOKED sama-sama mengunci slot.
4. REJECTED dan CANCELLED tidak mengunci slot.
5. CLOSED tidak dapat dipesan.
6. Pelanggan hanya dapat mengajukan tanggal di bulan kalender saat ini dan tanggal tersebut belum lewat.
7. Pengunjung tetap boleh melihat tanggal di bulan berikutnya.
8. Admin dapat membuat booking bulanan untuk bulan yang akan datang.
9. Booking bulanan menghasilkan tanggal sesuai satu hari rutin dalam bulan dan tahun yang dipilih.
10. Booking bulanan harus lolos pemeriksaan seluruh tanggal sebelum satu pun data disimpan.
11. Booking pelanggan dibuat PENDING.
12. Booking manual dan booking bulanan yang dibuat Admin langsung BOOKED.
13. Persetujuan pengajuan pelanggan mengubah PENDING menjadi BOOKED.
14. Penolakan mengubah PENDING menjadi REJECTED dan membuka slot jika tidak ada pengunci lain.
15. Edit/pindah booking harus memeriksa slot tujuan.
16. Tidak boleh ada operasi yang menimpa booking aktif.
17. Perubahan slot harus dilakukan secara aman terhadap permintaan bersamaan.
18. Nama pemesan publik boleh ditampilkan; nomor WhatsApp tidak boleh ditampilkan kepada publik.
19. Tidak ada pembayaran atau status pembayaran dalam MVP.
20. Tidak ada kedaluwarsa otomatis untuk PENDING.

## 15. Penanganan Error dan Kondisi Khusus

Antarmuka harus menangani kondisi berikut dengan pesan yang jelas:

- Slot baru saja dipesan pengguna lain sebelum formulir dikirim.
- Slot berubah menjadi PENDING/BOOKED saat pelanggan sedang mengisi formulir.
- Nomor WhatsApp Admin belum diatur.
- Browser gagal membuka WhatsApp.
- Pengguna membatalkan proses sebelum mengirim pesan WhatsApp.
- Admin mencoba menyetujui pengajuan yang sudah diproses.
- Admin mencoba memindahkan booking ke slot yang tidak tersedia.
- Booking bulanan memiliki satu atau lebih tanggal bentrok.
- Admin mencoba menutup slot yang masih memiliki booking aktif.
- Koneksi atau layanan Google Apps Script mengalami gangguan.

Jika WhatsApp gagal dibuka setelah pengajuan tercatat, tampilkan nomor WhatsApp Admin atau tombol untuk mencoba membuka WhatsApp lagi. Jangan membuat pengajuan duplikat ketika pelanggan mencoba ulang.

## 16. Kriteria Penerimaan MVP (Acceptance Criteria)

### Dashboard publik
- [ ] Website langsung membuka dashboard jadwal.
- [ ] Nama Lapangan Bulutangkis Japan tampil.
- [ ] Dua lapangan dan tiga sesi ditampilkan.
- [ ] Dashboard default menampilkan tanggal hari ini.
- [ ] Navigasi tanggal sebelumnya/berikutnya, Hari Ini, dan date picker bekerja.
- [ ] Pengunjung dapat melihat bulan berikutnya.
- [ ] Status AVAILABLE, PENDING, BOOKED, dan CLOSED tampil konsisten.
- [ ] Nama publik pemesan tampil pada BOOKED.
- [ ] Nomor WhatsApp pelanggan tidak pernah tampil di dashboard publik.

### Booking pelanggan
- [ ] Pelanggan tidak perlu login.
- [ ] Pelanggan hanya dapat memilih satu slot per pengajuan.
- [ ] Tanggal, lapangan, dan sesi terisi otomatis dari slot yang dipilih.
- [ ] Nama, nomor WhatsApp, dan catatan opsional dapat diisi.
- [ ] Booking hanya dapat diajukan untuk tanggal yang belum lewat pada bulan berjalan.
- [ ] Submit membuat PENDING dan mengunci slot.
- [ ] Setelah submit, WhatsApp terbuka dengan pesan terformat ke nomor Admin.
- [ ] Slot yang PENDING/BOOKED/CLOSED tidak dapat diajukan lagi.
- [ ] Pengajuan tidak kedaluwarsa otomatis.

### Admin
- [ ] Admin dapat login dan logout.
- [ ] Pengajuan PENDING dapat dilihat.
- [ ] Admin dapat menyetujui dan menolak.
- [ ] Persetujuan mengubah status menjadi BOOKED.
- [ ] Penolakan membuka slot kembali jika tidak ada pengunci lain.
- [ ] Admin dapat membuat booking manual dengan status BOOKED.
- [ ] Admin dapat edit, hapus, dan memindahkan booking dengan validasi.
- [ ] Admin dapat mengubah nomor WhatsApp tujuan.
- [ ] Admin dapat mengatur hari operasional dan penutupan tanggal/lapangan/sesi.

### Booking bulanan
- [ ] Admin dapat membuat satu booking untuk satu hari rutin, lapangan, sesi, bulan, dan tahun.
- [ ] Sistem menghasilkan seluruh tanggal yang sesuai.
- [ ] Semua tanggal hasil langsung berstatus BOOKED.
- [ ] Bentrok pada salah satu tanggal membuat seluruh proses gagal tanpa menyimpan sebagian jadwal.
- [ ] Booking bulanan bulan berikutnya terlihat pada dashboard.
- [ ] Booking bulanan tidak dapat diambil oleh booking pelanggan per sesi.

### Responsif dan keandalan
- [ ] Tampilan berfungsi pada HP, tablet, dan laptop.
- [ ] Tidak ada kebutuhan scroll horizontal yang mengganggu pada HP.
- [ ] Tombol dan kontrol nyaman disentuh.
- [ ] Pemeriksaan bentrok dilakukan di server.
- [ ] Operasi perubahan slot menggunakan penguncian proses yang sesuai.
- [ ] Data tersimpan konsisten di Google Sheets.

## 17. Prioritas Implementasi

Disarankan membangun secara bertahap agar setiap bagian dapat diuji.

### Tahap 1 — Fondasi dan Dashboard
- Setup Apps Script dan Google Sheets.
- Setup struktur data dan konfigurasi.
- Dashboard publik responsif.
- Navigasi tanggal.
- Tampilan dua lapangan dan tiga sesi.
- Tampilan status dan nama pemesan.

### Tahap 2 — Booking Pelanggan
- Formulir booking.
- Validasi server.
- Pembuatan PENDING dan penguncian slot.
- Click-to-chat WhatsApp.
- Pencegahan pengajuan ganda.

### Tahap 3 — Admin
- Login Admin.
- Dashboard Admin.
- Daftar pengajuan.
- Setujui/Tolak.
- Booking manual.
- Edit, hapus, dan pindahkan booking.

### Tahap 4 — Booking Bulanan dan Penutupan
- Booking bulanan otomatis.
- Pemeriksaan bentrok seluruh tanggal.
- Pengaturan hari operasional.
- Penutupan tanggal/lapangan/sesi untuk event.
- Pengaturan nomor WhatsApp.

### Tahap 5 — Pengujian dan Deployment
- Uji semua alur pelanggan dan Admin.
- Uji akses publik dan keamanan Admin.
- Uji dua permintaan booking bersamaan.
- Uji booking bulanan lintas bulan.
- Uji tampilan HP, tablet, dan laptop.
- Deploy sebagai Google Apps Script Web App.

## 18. Risiko dan Catatan Teknis

- Google Apps Script dan Google Sheets cocok untuk MVP dengan volume penggunaan kecil hingga menengah, tetapi memiliki kuota eksekusi dan batas layanan. Implementasi perlu efisien dan memantau kuota.
- Google Sheets bukan database transaksional penuh. `LockService`, pemeriksaan ulang, ID unik, dan penulisan batch sangat penting untuk mengurangi bentrok.
- Pengalihan ke WhatsApp tidak membuktikan pesan telah dikirim. Status PENDING harus tetap diverifikasi Admin.
- Jika aplikasi dipublikasikan untuk akses publik, jangan mengekspos spreadsheet atau endpoint Admin.
- Zona waktu harus konsisten `Asia/Jakarta` untuk mencegah tanggal bergeser.
- Perlu uji deployment Apps Script dalam kondisi akses publik dan autentikasi Admin yang dipilih sebelum digunakan secara operasional.

## 19. Pengembangan Fase Berikutnya (Di Luar MVP)

Fitur yang dapat dipertimbangkan setelah MVP berjalan:
- Pembatalan satu tanggal dari booking bulanan.
- Permintaan perubahan jadwal booking bulanan oleh pelanggan dengan persetujuan Admin.
- Pesan WhatsApp konfirmasi otomatis melalui template atau integrasi resmi.
- Akun pelanggan.
- Akun Admin terpisah dan role Owner/Admin.
- Pengaturan jam mulai, selesai, dan durasi sesi.
- Pembayaran dan pencatatan DP/pelunasan.
- Booking pelanggan untuk bulan berikutnya.
- Booking beberapa slot dalam satu transaksi.
- Laporan dan rekap booking.
- Riwayat perubahan yang lebih lengkap.

---

## 20. Instruksi untuk Implementasi di Google Antigravity

Gunakan dokumen ini sebagai sumber kebutuhan utama. Sebelum menulis kode:

1. Tinjau seluruh PRD dan identifikasi alur serta aturan bisnis.
2. Buat rancangan struktur proyek Google Apps Script, frontend, dan Google Sheets.
3. Buat diagram alur data dan daftar fungsi server yang diperlukan.
4. Pastikan skema data mendukung booking satu sesi, booking bulanan, dan penutupan slot.
5. Implementasikan validasi ketersediaan di server dan perlindungan terhadap permintaan bersamaan.
6. Bangun UI mobile-first dengan gaya Sporty Modern.
7. Implementasikan secara bertahap sesuai urutan prioritas pada bagian 17.
8. Uji seluruh acceptance criteria sebelum menyatakan MVP selesai.
9. Jangan menambahkan fitur di luar ruang lingkup MVP tanpa alasan dan persetujuan.
10. Jika ada detail teknis yang belum ditentukan, pilih solusi paling sederhana, aman, mudah dirawat, dan konsisten dengan PRD.

**Definisi selesai:** MVP dianggap selesai ketika seluruh alur dashboard publik, pengajuan booking via WhatsApp, persetujuan Admin, booking manual, booking bulanan, penutupan slot, dan validasi bentrok berjalan dengan benar di Google Apps Script Web App serta nyaman digunakan dari HP dan tablet.

---

> **💡 Pro Tip:** Are you ready to create a slide deck from this PRD? Don't start from scratch. Use **Gamma** to convert this PRD into a presentation automatically.
Use the [Gamma AI Presentation Generator](https://try.gamma.app/PRD)
_(Sponsored)_
✅ Professional slides, auto-formatted  
✅ Dozens of polished, customizable templates  
✅ Export and share easily (PDF/PowerPoint)  
✅ No credit card required  

👉 **[Create with Gamma AI – For Free](https://try.gamma.app/PRD)**
"""