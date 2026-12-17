# 🏗️ MatBangun - Web System (React + TypeScript + Vite + Supabase)

**MatBangun** adalah sistem berbasis web responsif untuk pendataan material konstruksi pembangunan rumah dan pengajuan kebutuhan harian tukang/mandor lapangan.

Proyek ini merupakan transformasi penuh dari aplikasi Android (sebelumnya berbasis Kotlin, Jetpack Compose, dan Room Database) menjadi **Website Single Page Application (SPA)** modern yang dapat diakses secara langsung dari browser HP, tablet, maupun laptop/PC tanpa perlu instalasi aplikasi atau APK.

---

## 📱 Tampilan & Fitur Utama

### 1. Sistem Multi-Peran (Role-Based Access Control)
- **Mandor / Lapangan:**
  - Tampilan dioptimalkan untuk perangkat mobile di lokasi proyek.
  - Mencatat pembelian material baru (nama, merk, jumlah, satuan, harga satuan, total otomatis, toko, pembeli, peruntukan kerja).
  - Mengajukan kebutuhan mendesak tukang hari ini (*urgency*: Mendesak, Hari ini, Besok).
  - Mengubah status kebutuhan menjadi **"Sedang Dibeli"** atau langsung **"Beli & Catat"** (otomatis mengisi form pembelian dan mengubah status kebutuhan menjadi Selesai).
  - Akses dibatasi: Mandor tidak dapat menghapus data atau melihat tab analitik finansial pemilik.
- **Admin (Pemilik / Kontraktor):**
  - Autentikasi aman melalui Supabase Auth (email & password). Tidak ada password yang disimpan mentah pada frontend.
  - Akses penuh ringkasan biaya, rata-rata pengeluaran, dan persentase kebutuhan terpenuhi.
  - **Grafik Interaktif Pengeluaran per Kategori** (*Struktur & Cor*, *Dinding & Bata*, *Finishing & Cat*, *Instalasi & Pipa*, *Atap & Plafon*, *Alat Kerja*) dengan visual bar chart responsif.
  - **Fitur Ekspor Laporan WhatsApp:** Menyalin rekapitulasi pengeluaran dan status kebutuhan ke clipboard dengan format teks pesan WhatsApp rapi siap kirim.
  - Hak akses verifikasi status pembayaran dan menghapus transaksi material / kebutuhan.

### 2. Multi-Device & Realtime Synchronization
- Terintegrasi dengan **Supabase Database & Realtime**: Ketika mandor menginput barang dari HP di lapangan, data langsung muncul secara realtime di layar laptop admin tanpa perlu refresh.
- Dilengkapi **Mode Demo / Offline Fallback (LocalStorage)**: Jika Supabase belum dikonfigurasi, sistem tetap dapat diuji secara langsung di browser lokal dengan penyimpanan lokal tanpa error.

---

## 🛠️ Arsitektur & Teknologi

| Komponen | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 + TypeScript | Komponen kuat, modular, dan tipe data aman |
| **Build Tool** | Vite 6 | Build secepat kilat dengan HMR |
| **Styling** | Tailwind CSS + Plus Jakarta Sans | Desain modern berstandar mobile-first |
| **Icons** | Lucide React | Ikon konstruksi, navigasi, dan status yang seragam |
| **Database & Auth** | Supabase (PostgreSQL) | Database online, Auth, Realtime, dan Row Level Security (RLS) |
| **Deployment Target** | Netlify / Vercel / Cloudflare | Siap build produksi (`npm run build` -> `dist`) |

---

## 🗄️ Panduan Pengaturan Supabase

Untuk menghubungkan database online multi-perangkat, ikuti langkah berikut:

### Langkah 1: Buat Proyek di Supabase
1. Buka [https://supabase.com](https://supabase.com) dan login/daftar akun.
2. Klik **New Project**, beri nama (misal: `matbangun-db`), tentukan password database, dan pilih region terdekat (misal: `Singapore`).
3. Tunggu hingga proses setup database selesai (sekitar 1-2 menit).

### Langkah 2: Eksekusi SQL Schema
1. Masuk ke dashboard proyek Supabase Anda.
2. Buka menu **SQL Editor** di sidebar kiri.
3. Buka file [`supabase_schema.sql`](./supabase_schema.sql) dari proyek ini, salin seluruh kodenya, lalu tempel ke SQL Editor Supabase.
4. Klik tombol **Run**. Script ini akan secara otomatis:
   - Membuat tabel `profiles`, `purchased_materials`, dan `daily_material_needs`.
   - Mengaktifkan **Row Level Security (RLS)** dan aturan hak akses (Admin vs Mandor).
   - Mengaktifkan trigger pembuatan profil otomatis saat user mendaftar.
   - Mengaktifkan publikasi **Supabase Realtime** untuk sinkronisasi instan.

### Langkah 3: Ambil Kredensial API
1. Di dashboard Supabase, buka menu **Project Settings** (ikon gear di kiri bawah) -> **API**.
2. Salin nilai:
   - **Project URL** (contoh: `https://xyzcompany.supabase.co`)
   - **anon / public key** (kunci panjang berawalan `eyJhb...`)

### Langkah 4: Atur File `.env`
1. Di folder proyek web ini, buat file baru bernama `.env` (atau salin dari `.env.example`).
2. Masukkan URL dan Key Supabase Anda:
   ```env
   VITE_SUPABASE_URL=https://proyek-anda.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

### Langkah 5: Buat Akun Pengguna di Supabase Auth
1. Masuk ke menu **Authentication** -> **Users** di dashboard Supabase.
2. Klik **Add User** -> **Create User**:
   - Masukkan Email (misal: `admin@proyek.com`) dan Password yang kuat.
   - User ini otomatis masuk ke tabel `profiles`.
3. Buka menu **Table Editor** -> tabel `profiles`:
   - Ubah kolom `role` pada baris email admin dari `mandor` menjadi `admin`.
4. Sekarang Anda dapat login sebagai Admin di website MatBangun!

---

## 💻 Menjalankan di Komputer Lokal

### Prasyarat
- Pastikan telah terinstal **Node.js** (versi 18 ke atas) dan **npm**.

### Perintah Instalasi & Menjalankan
```bash
# 1. Masuk ke direktori proyek (jika belum)
cd matbangun

# 2. Instal seluruh dependensi
npm install

# 3. Jalankan server lokal untuk development
npm run dev
```
Buka browser di alamat yang muncul di terminal (biasanya `http://localhost:3000` atau `http://localhost:5173`).

### Menguji Build Produksi
```bash
# Jalankan pengecekan TypeScript dan build bundler Vite
npm run build

# Menjalankan preview hasil build folder dist
npm run preview
```

---

## 🚀 Panduan Deployment ke Netlify

Website ini sudah dilengkapi konfigurasi [`netlify.toml`](./netlify.toml) sehingga 100% siap di-deploy ke Netlify.

### Opsi A: Deploy Otomatis via GitHub / GitLab
1. Unggah source code proyek ini ke repositori GitHub Anda.
2. Buka [https://app.netlify.com](https://app.netlify.com).
3. Klik **Add new site** -> **Import an existing project** -> pilih GitHub.
4. Pilih repositori proyek MatBangun.
5. Konfigurasi build akan otomatis terdeteksi dari `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
6. Buka bagian **Environment variables**, tambahkan variabel berikut:
   - `VITE_SUPABASE_URL` = (URL Supabase Anda)
   - `VITE_SUPABASE_ANON_KEY` = (Anon Key Supabase Anda)
7. Klik **Deploy site**. Website Anda akan langsung online dalam hitungan detik!

### Opsi B: Deploy Cepat via Drag & Drop (Netlify Drop)
1. Jalankan `npm run build` di komputer lokal Anda.
2. Folder bernama `dist` akan dibuat di root proyek.
3. Buka [https://app.netlify.com/drop](https://app.netlify.com/drop).
4. Tarik (*drag & drop*) folder `dist` tersebut ke area upload Netlify.
5. Website langsung aktif dan dapat diakses dari browser HP maupun laptop!

---

## 📂 Struktur Direktori Proyek

```
matbangun/
├── src/
│   ├── components/
│   │   ├── analytics/        # Grafik pengeluaran dan rekap statistik
│   │   ├── common/           # Header, navigasi responsif, toast, chip kategori
│   │   ├── dashboard/        # Kartu metrik, kartu material, search bar, banner
│   │   ├── modals/           # Modal tambah pembelian, kebutuhan, detail, login admin
│   │   ├── needs/            # Kartu item kebutuhan harian
│   │   └── screens/          # Halaman RoleSelection, Home, DailyNeeds, Analytics
│   ├── context/
│   │   └── AppContext.tsx    # State management, sinkronisasi Supabase, offline fallback
│   ├── lib/
│   │   ├── storage.ts        # Penyimpanan lokal (fallback mode)
│   │   ├── supabase.ts       # Supabase client & koneksi
│   │   └── utils.ts          # Formatter Rupiah, tanggal Indonesia, kuantitas
│   ├── types/
│   │   └── index.ts          # Definisi interface TypeScript
│   ├── App.tsx               # Root component dan screen controller
│   ├── index.css             # Tailwind directives & safe area mobile
│   └── main.tsx              # Entry point aplikasi React
├── public/
│   └── logo.svg              # Logo vektor MatBangun
├── android_app/              # Arsip source code lama Android Jetpack Compose
├── index.html                # Dokumen HTML dengan viewport mobile responsif
├── netlify.toml              # Konfigurasi build & SPA redirect Netlify
├── package.json              # Daftar dependensi & npm scripts
├── postcss.config.js         # Konfigurasi PostCSS
├── supabase_schema.sql       # Script skema SQL, RLS, dan trigger Supabase
├── tailwind.config.js        # Palet warna & tema MatBangun
├── tsconfig.json             # Konfigurasi TypeScript
├── vite.config.ts            # Konfigurasi Vite bundler
├── .env.example              # Contoh variabel environment
└── README.md                 # Dokumentasi ini
```

---

## 💡 Catatan Tambahan
Source code lama berbasis Android Jetpack Compose dan Room Database tetap tersimpan dengan rapi di dalam folder [`android_app/`](./android_app) sebagai referensi arsip historis tanpa mengganggu jalannya aplikasi web.
