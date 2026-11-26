# Panduan Deployment — Lapangan Bulutangkis Japan Web App

## Daftar File Proyek

```
apps-script/
├── Code.gs              ← Entry point, routing, konstanta global
├── Auth.gs              ← Login, session, hash password
├── Settings.gs          ← Pengaturan aplikasi (WhatsApp, hari operasional)
├── Schedule.gs          ← Logika jadwal & slot
├── Bookings.gs          ← CRUD booking (pelanggan & admin)
├── MonthlyBookings.gs   ← Booking bulanan (recurring)
├── Closures.gs          ← Penutupan lapangan / sesi
├── Setup.gs             ← Inisialisasi Spreadsheet
├── index.html           ← Halaman publik (dashboard)
├── admin.html           ← Halaman admin
├── styles.html          ← CSS bersama (di-include ke HTML)
├── public-script.html   ← JavaScript halaman publik
└── admin-script.html    ← JavaScript halaman admin
```

---

## Langkah 1 — Buat Google Spreadsheet

1. Buka [Google Sheets](https://sheets.google.com) → Buat spreadsheet baru.
2. Salin **Spreadsheet ID** dari URL:  
   `https://docs.google.com/spreadsheets/d/**{ID_INI}**/edit`
3. Simpan ID tersebut — akan dibutuhkan pada Langkah 3.

---

## Langkah 2 — Buat Proyek Google Apps Script

1. Buka [Google Apps Script](https://script.google.com) → **Proyek Baru**.
2. Beri nama proyek: `Lapangan Bulutangkis Japan`.
3. Upload/salin semua file `.gs` dan `.html` dari folder `apps-script/` ke editor Apps Script:
   - Klik tombol **+** di panel kiri → pilih **Script** (untuk `.gs`) atau **HTML** (untuk `.html`).
   - Gunakan nama file yang **sama persis** (tanpa ekstensi saat memberi nama di editor).

> **Urutan file .gs tidak penting** — Apps Script memuat semua file global.

---

## Langkah 3 — Konfigurasi Spreadsheet ID

Buka file **Code.gs** dan ganti baris:

```javascript
const SPREADSHEET_ID = 'GANTI_DENGAN_ID_SPREADSHEET_ANDA';
```

dengan ID spreadsheet Anda.

---

## Langkah 4 — Inisialisasi Spreadsheet

1. Di editor Apps Script, pilih fungsi **`setupSpreadsheet`** dari dropdown.
2. Klik **▶ Jalankan**.
3. Izinkan akses ke Google Sheets saat diminta (pop-up otorisasi).
4. Periksa log — harus muncul: `✅ Spreadsheet setup selesai.`

Fungsi ini akan membuat tab:
- `Bookings`, `MonthlyBookings`, `Admins`, `Settings`, `Closures`, `ActivityLog`

---

## Langkah 5 — Buat Akun Admin Pertama

1. Buka **Setup.gs**, cari fungsi `setupFirstAdmin`.
2. **Ubah** username dan password sesuai kebutuhan:
   ```javascript
   function setupFirstAdmin() {
     const result = setupInitialAdmin('admin', 'Admin1234!');
     Logger.log(JSON.stringify(result));
   }
   ```
3. Pilih fungsi **`setupFirstAdmin`** dari dropdown → Klik **▶ Jalankan**.
4. Periksa log — harus muncul: `{"ok":true}`.

> ⚠️ **Penting:** Setelah berhasil, ubah `setupFirstAdmin` atau hapus isi fungsinya agar tidak bisa dijalankan ulang secara tidak sengaja.

---

## Langkah 6 — Atur Nomor WhatsApp Admin

Ada dua cara:

**Cara A — Melalui Spreadsheet langsung:**
1. Buka tab `Settings` di spreadsheet.
2. Cari baris dengan key `admin_whatsapp`.
3. Isi value dengan nomor dalam format internasional tanpa `+`, contoh: `6281234567890`.

**Cara B — Melalui halaman Admin setelah deploy:**  
Masuk ke Admin → menu Pengaturan → isi nomor WhatsApp Admin.

---

## Langkah 7 — Deploy sebagai Web App

1. Di editor Apps Script, klik **Deploy** → **New Deployment**.
2. Klik ikon ⚙️ di bagian "Select type" → pilih **Web App**.
3. Konfigurasi:
   - **Description:** `Lapangan Bulutangkis Japan v1`
   - **Execute as:** `Me` (akun Google pemilik)
   - **Who has access:** `Anyone` (agar publik dapat mengakses dashboard)
4. Klik **Deploy** → Salin URL Web App yang diberikan.
5. URL tersebut adalah alamat website Anda.

> 📌 URL contoh: `https://script.google.com/macros/s/AKfycb.../exec`  
> URL Admin: tambahkan `?page=admin` di akhir URL.

---

## Langkah 8 — Uji Coba

| Yang diuji | Cara menguji |
|---|---|
| Dashboard publik | Buka URL Web App |
| Navigasi tanggal | Klik tombol ◀ ▶, Hari Ini, date picker |
| Form booking | Pilih slot AVAILABLE → isi form → kirim |
| WhatsApp redirect | Pastikan nomor WA Admin sudah diatur |
| Login Admin | Buka `?page=admin`, masukkan username/password |
| Setujui/Tolak | Di Admin → Pengajuan Booking |
| Booking manual | Admin → Kelola Jadwal → Booking Manual |
| Booking bulanan | Admin → Booking Bulanan |
| Tutup slot | Admin → Kelola Jadwal → Tutup Slot |

---

## Pembaruan Kode

Setelah mengubah kode:
1. Klik **Deploy** → **Manage Deployments**.
2. Klik ikon edit (✏️) pada deployment yang ada.
3. Pilih **New Version** → **Deploy**.

---

## Troubleshooting

| Masalah | Solusi |
|---|---|
| Spreadsheet tidak ditemukan | Periksa `SPREADSHEET_ID` di Code.gs |
| Otorisasi gagal | Jalankan ulang `setupSpreadsheet` dan izinkan akses |
| Login admin gagal | Pastikan `setupFirstAdmin` berhasil dijalankan |
| WhatsApp tidak terbuka | Pastikan `admin_whatsapp` sudah diisi di Settings |
| `Script function not found` | Pastikan semua file `.gs` sudah diunggah |
| Slot tidak muncul | Periksa format tanggal di Spreadsheet (harus YYYY-MM-DD) |

---

## Catatan Keamanan

- Jangan bagikan **Spreadsheet ID** secara publik.
- Password Admin disimpan dalam bentuk **SHA-256 hash + salt** (tidak plain text).
- Semua endpoint Admin memvalidasi token sesi di server.
- Nomor WhatsApp pelanggan **tidak pernah** dikirim ke frontend publik.
- Sesi Admin berlaku **8 jam** dan otomatis kedaluwarsa.

---

## Zona Waktu

Spreadsheet dan Apps Script harus menggunakan zona waktu **Asia/Jakarta (WIB, UTC+7)**.

Periksa di: **File → Settings** di spreadsheet → pastikan timezone = `Asia/Jakarta`.

Di Apps Script: **Project Settings** → Time zone = `(GMT+07:00) Jakarta`.

