# OFFICIAL PORTAL & WEB APPLICATION
## Unit Kegiatan Mahasiswa Ilmu Pengetahuan dan Teknologi (UKM IPTEK)
### Sekolah Tinggi Ilmu Kesehatan (STIKES) Semarang — Periode 2025–2026

<p align="center">
  <a href="https://ukmiptek.org">
    <img src="https://img.shields.io/badge/Official_Website-ukmiptek.org-0F172A?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Official Website">
  </a>
  <img src="https://img.shields.io/badge/Architecture-Single_Page_App_(SPA)-2563EB?style=for-the-badge" alt="Architecture">
  <img src="https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20Vanilla_JS-059669?style=for-the-badge" alt="Tech Stack">
  <img src="https://img.shields.io/badge/Theme-Light%20%2F%20Dark_Mode-475569?style=for-the-badge" alt="Theme">
</p>

---

## 1. Executive Summary

Repository ini memuat kode sumber resmi untuk Portal Informasi Digital dan Web Aplikasi **UKM IPTEK STIKES Semarang**. Website ini dirancang sebagai sarana publikasi informasi kelembagaan, transparansi struktur kepengurusan, digitalisasi Anggaran Dasar dan Anggaran Rumah Tangga (AD/ART), serta media edukasi ilmiah berbasis teknologi kesehatan khususnya bidang Elektromedika.

> **Slogan Resmi:** *"BERSINERGI, CERDAS, BERKUALITAS"*  
> **Status Organisasi:** Organisasi minat dan bakat mahasiswa di bidang Ilmu Pengetahuan dan Teknologi yang bersifat kekeluargaan dan profesional, dalam upaya membina dan mengembangkan bakat kemampuan serta kesejahteraan anggota.

---

## 2. Arsitektur & Spesifikasi Teknis

Aplikasi ini dibangun menggunakan pendekatan **Zero-Dependency Native Architecture** (murni HTML5, CSS3, dan Vanilla JavaScript ES6+) tanpa kebergantungan pada *framework* eksternal maupun *runtime dependencies*. Arsitektur ini dipilih untuk menjamin performa eksekusi berkecepatan tinggi, kompatibilitas penuh dengan server *hosting* standar (LAMP/LiteSpeed), serta kemudahan perawatan sistem jangka panjang.

```
+-----------------------------------------------------------------------------+
|                                 WEB BROWSER                                 |
|  +-----------------------+     +--------------------+     +--------------+  |
|  |   SPA Hash Router     | <-- |   App Logic Layer  | <-- |  Data Store  |  |
|  |     (index.html)      |     |     (js/app.js)    |     | (js/data.js) |  |
|  +-----------------------+     +--------------------+     +--------------+  |
|              |                           |                                  |
|              +-------------+-------------+                                  |
|                            v                                                |
|            +-------------------------------+                                |
|            | Design Tokens & Theme Engine  |                                |
|            |        (css/style.css)        |                                |
|            +-------------------------------+                                |
+-----------------------------------------------------------------------------+
```

### Sorotan Arsitektur:
1. **Client-Side SPA Routing**: Navigasi antar-bagian (Beranda, Profil, Departemen, Artikel, Kontak) dikelola secara instan melalui manipulasi *DOM* dan sinkronisasi *URL Hash*, menghasilkan pengalaman transisi tanpa *page reload*.
2. **Dynamic State Rendering**: Seluruh data entitas (profil pengurus, artikel ilmiah, AD/ART, dan daftar gambar) dipisahkan secara modular pada `js/data.js` sebagai *Single Source of Truth*.
3. **Adaptive Image Resolution Pipeline**: Sistem penanganan aset media secara otomatis mengenali dan mengonversi format *link* Google Drive menjadi tautan *direct-stream*, disertai mekanisme *fallback* otomatis apabila tautan gambar eksternal tidak dapat diakses.

---

## 3. Fitur Utama & Modul Fungsional

| Modul | Spesifikasi Fungsional |
| :--- | :--- |
| **Pusat Informasi Kelembagaan** | Menyajikan Profil Lengkap, Latar Belakang Pembentukan, Status Organisasi, Tujuan, dan Arti Lambang resmi organisasi. |
| **Direktori Fungsionaris** | Menampilkan struktur kepengurusan secara berjenjang mulai dari Pembina, Pengurus Inti, hingga 5 Departemen Operasional. |
| **Editorial & Artikel Ilmiah** | Dilengkapi *Interactive Article Reader Modal* yang memungkinkan pengguna membaca publikasi ilmiah dengan antarmuka yang bersih dan fokus. |
| **Sistem Tema Dinamis** | Fitur peralihan *Light Theme* dan *Dark Theme* yang tersinkronisasi otomatis dengan preferensi browser/perangkat pengguna serta tersimpan persisten pada `localStorage`. |
| **Optimasi SEO & Metadata** | Mengintegrasikan *Open Graph*, *Canonical URL*, *XML Sitemap*, *Robots.txt*, serta spesifikasi *Schema.org JSON-LD Structured Data*. |

---

## 4. Struktur Direktori Proyek

```text
web/
├── index.html                  # Halaman utama aplikasi (SPA Layout & SEO Injection)
├── favicon.ico                 # Ikon situs web statis (32x32 / ICO standar browser)
├── favicon-48.png              # Ikon resolusi 48x48px sesuai standar Google Search
├── favicon-192.png             # Ikon resolusi 192x192px (High-res & PWA Apple Touch)
├── sitemap.xml                 # Peta struktur URL untuk Google Search Console
├── robots.txt                  # Instruksi perayapan crawler mesin pencari
├── googleff3343923ee5fbfb.html # File verifikasi kepemilikan domain Google Search Console
├── css/
│   └── style.css               # Sistem desain berbasis variabel CSS & tema warna
├── js/
│   ├── data.js                 # Global State Store (Konfigurasi foto, tim, artikel, AD/ART)
│   └── app.js                  # Engine kontrol antarmuka, routing, dan renderer
└── img/
    └── logo.jpg                # Logo resmi UKM IPTEK STIKES Semarang
```

---

## 5. Panduan Pengembangan & Pengelolaan Konten

### A. Menjalankan di Lingkungan Pengembangan (Development)
Karena aplikasi dibangun menggunakan standar web asli, Anda dapat menjalankannya dengan dua metode:

1. **Direct File Execution**: Buka langsung file `index.html` menggunakan peramban web modern.
2. **Local Static Server** (Direkomendasikan):
   ```bash
   npx serve .
   ```

### B. Manajemen Konten Dinamis (`js/data.js`)
Seluruh pembaruan informasi website tidak memerlukan perubahan pada file struktur HTML maupun logika aplikasi. Cukup sunting berkas `js/data.js`:

- **Konfigurasi Aset Foto (`FOTO_WEBSITE`)**:
  ```javascript
  const FOTO_WEBSITE = {
      heroImage: "img/foto-utama.jpg", // Mendukung path lokal, URL langsung, atau link Google Drive
      // ...
  };
  ```
- **Pembaruan Pengurus (`UKM_DATA.team`)**:
  Tambahkan atau perbarui entri anggota pada *array* `team` sesuai divisi yang relevan (`inti`, `operasional`, `kominfo`, `perlengkapan`, `humas`).

---

## 6. Prosedur Deployment Produksi (cPanel / Shared Hosting)

Aplikasi ini siap dipublikasikan secara langsung pada lingkungan server web standar (Apache / LiteSpeed / Nginx):

1. Pastikan seluruh perubahan pada repositori telah terverifikasi.
2. Arsipkan isi direktori proyek (`index.html`, folder `css/`, `js/`, `img/`, serta file XML/TXT) ke dalam format `.zip`.
3. Masuk ke **cPanel File Manager** dan navigasikan ke direktori **`public_html`** (atau direktori domain utama).
4. Unggah dan ekstrak arsip `.zip` tersebut.
5. Website siap diakses secara publik melalui domain resmi **`https://ukmiptek.org`**.

---

## 7. Informasi Kontak & Sekretariat

- **Alamat Kampus:** Jl. Kolonel Warsito Sugiarto KM 2.5 Sadeng, Gunung Pati, Kota Semarang, Jawa Tengah
- **Telepon Resmi:** (024) 70765551
- **Email Resmi:** [iptekatemsemarang@gmail.com](mailto:iptekatemsemarang@gmail.com)
- **Instagram:** [@iptek_stikessemarang](https://www.instagram.com/iptek_stikessemarang)

---

<p align="center">
  <small>&copy; 2025–2026 <strong>UKM IPTEK STIKES Semarang</strong>. All Rights Reserved.<br>
  Disusun berdasarkan Anggaran Dasar dan Anggaran Rumah Tangga (AD/ART) Periode 2025–2026.</small>
</p>
