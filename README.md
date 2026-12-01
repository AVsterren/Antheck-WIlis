# Running Coach — Phase 1 Foundation

Fondasi awal aplikasi team coaching menggunakan GitHub Pages (frontend), Google Apps Script (backend/API), Google Sheets (database), dan Google Drive (file storage).

## Isi paket
- `frontend/`: halaman login dan dashboard awal responsif.
- `backend/`: API GAS, setup spreadsheet, autentikasi sesi, audit log.
- Fase ini belum berisi generator program, monitoring latihan, maupun modul CRUD atlet lengkap.

## A. Persiapan Google Sheets
1. Buat Google Spreadsheet kosong.
2. Salin ID spreadsheet dari URL.
3. Buka Extensions → Apps Script.
4. Tambahkan file `.gs` dari folder `backend/` (salin isi masing-masing file). Aktifkan manifest `appsscript.json` jika diperlukan.
5. Di Apps Script → Project Settings → Script Properties, buat:
   - `SPREADSHEET_ID` = ID spreadsheet
   - `ADMIN_PIN` = rahasia admin yang kuat (minimal 10 karakter)
6. Jalankan `setupRunningCoach()` dari editor dan berikan izin yang diminta.
7. Periksa tab `Users`, `Sessions`, `Audit_Logs`, dan `Athletes`.

## B. Deploy backend
1. Deploy → New deployment → Web app.
2. Execute as: Me.
3. Who has access: untuk uji awal, pilih opsi akses yang memungkinkan frontend memanggil web app sesuai kebijakan akun Google.
4. Deploy dan salin URL `/exec`.
5. Uji `GET` URL tersebut; respons seharusnya menyatakan `Running Coach API`.
6. Uji `POST` dari browser. Jika fetch GitHub Pages diblokir oleh CORS/redirect, jangan menonaktifkan validasi keamanan. Pasang gateway API (misalnya Cloudflare Worker) sebagai proxy HTTPS dan arahkan frontend ke gateway itu.

Penting: Web app GAS yang dijalankan sebagai pemilik memiliki akses ke spreadsheet pemilik. Jangan membuka akses edit spreadsheet kepada atlet. Semua akses data harus melalui backend yang memvalidasi sesi dan kepemilikan.

## C. Deploy frontend ke GitHub Pages
1. Buat repository bernama `running-coach`.
2. Upload seluruh isi folder `frontend/` ke root repository (agar `index.html` berada di root).
3. Edit `assets/js/config.js`, isi `API_URL` dengan URL GAS `/exec` atau URL gateway.
4. Aktifkan Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
5. Buka URL GitHub Pages.

## D. Login awal
- Admin identifier: `ADMIN`
- Admin PIN: nilai `ADMIN_PIN` yang disimpan di Script Properties.
- Kode atlet belum diterbitkan pada fase fondasi ini. Pembuatan akun atlet akan menjadi bagian modul Athlete Management.

## E. Catatan keamanan wajib
- Jangan pernah commit `ADMIN_PIN`, token, credential, atau data atlet ke GitHub.
- `ADMIN` hanyalah identifier, bukan password.
- Kode atlet adalah bearer secret; buat kode acak yang sulit ditebak dan sediakan mekanisme rotasi/revoke.
- Token sesi disimpan dalam bentuk hash di tab `Sessions`, dengan masa berlaku 12 jam.
- Jangan simpan token sesi di localStorage pada tahap awal; paket ini menyimpannya di memori halaman sehingga pengguna perlu login ulang saat refresh.
- Backend wajib memvalidasi sesi dan role pada setiap endpoint. Menyembunyikan menu di frontend bukan kontrol keamanan.
- Tambahkan rate limiting / lockout login sebelum digunakan secara publik. Fase ini belum menyediakan sistem anti-brute-force lengkap.
- Uji CORS dan redirect GAS dari browser desktop dan Android sebelum penggunaan nyata.

## F. Model data tahap pertama
`Users` menyimpan identitas akun dan hash kode akses. `Sessions` menyimpan hash token dan masa berlaku. `Athletes` menyimpan profil dasar. `Audit_Logs` mencatat aktivitas penting.

Data program terencana dan laporan aktual akan dipisahkan pada fase database domain berikutnya.

## G. Batasan paket
Ini adalah starter foundation, bukan aplikasi siap produksi. Sebelum memasukkan data atlet sungguhan, selesaikan uji CORS, pembatasan login, pemulihan sesi, backup, dan pengujian otorisasi lintas akun.
