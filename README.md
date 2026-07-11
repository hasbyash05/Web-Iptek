# Website Resmi UKM IPTEK STIKES Semarang

[![Website](https://img.shields.io/badge/Website-ukmiptek.org-blue?style=for-the-badge)](https://ukmiptek.org/)
[![Status](https://img.shields.io/badge/Status-Active-success?style=for-the-badge)]()
[![Tech Stack](https://img.shields.io/badge/Stack-HTML5%20%7C%20CSS3%20%7C%20Vanilla%20JS-black?style=for-the-badge)]()

Website resmi **Unit Kegiatan Mahasiswa Ilmu Pengetahuan dan Teknologi (UKM IPTEK) Sekolah Tinggi Ilmu Kesehatan Semarang** Periode 2025–2026.

> **"BERSINERGI, CERDAS, BERKUALITAS"**

---

## 📌 Tentang Organisasi

**UKM IPTEK STIKES Semarang** adalah Organisasi minat dan bakat mahasiswa di bidang Ilmu Pengetahuan dan Teknologi yang bersifat kekeluargaan dan profesional, dalam upaya membina dan mengembangkan bakat kemampuan serta kesejahteraan anggota.

Website ini berfungsi sebagai media informasi publik, profil organisasi, struktur kepengurusan, arsip digital AD/ART, publikasi artikel ilmiah/kegiatan, serta layanan aspirasi mahasiswa.

---

## ✨ Fitur Utama

- **⚡ Single Page Application (SPA)**: Navigasi cepat tanpa reload halaman menggunakan sistem tab berbasis hash routing.
- **🌗 Light / Dark Theme**: Mendukung mode terang dan gelap secara dinamis dengan penyimpanan preferensi di `localStorage`.
- **🏛️ Profil & AD/ART Digital**: Memuat latar belakang pembentukan, status organisasi, tujuan, dan arti lambang resmi organisasi.
- **👥 Struktur Departemen & Fungsionaris**: Menampilkan jajaran Pembina, Pengurus Inti, serta seluruh departemen operasional beserta foto pengurus.
- **📰 Artikel & Karya Ilmiah**: Reader artikel interaktif langsung di dalam website berdesain *clean editorial*.
- **🔍 SEO & Google Search Ready**: Dilengkapi *Open Graph*, *Canonical URL*, *Sitemap XML*, *Robots.txt*, dan *Schema.org Structured Data* agar terindeks optimal di Google.

---

## 🛠️ Teknologi yang Digunakan

Website ini dibangun tanpa *heavy build tools* agar sangat mudah dikelola dan langsung kompatibel dengan semua jenis hosting (termasuk cPanel/shared hosting standar):

- **Core**: HTML5 Semantik & Vanilla JavaScript (`ES6+`)
- **Styling**: Vanilla CSS3 (sistem *token/CSS variables*, *responsive layout*)
- **Typography**: [Google Fonts](https://fonts.google.com/) (*Inter* & *Outfit*)
- **Icons**: [FontAwesome 6.5.1](https://fontawesome.com/)

---

## 📂 Struktur Folder & File

```text
web/
├── index.html          # Halaman utama SPA (seluruh section website)
├── sitemap.xml         # Peta situs untuk Google Search Console
├── robots.txt          # Aturan perayapan mesin pencari (SEO)
├── css/
│   └── style.css       # Seluruh styling dan tema warna Light & Dark
├── js/
│   ├── data.js         # Pusat data dinamis (Profil, Struktur Tim, Artikel, Foto)
│   └── app.js          # Logika interaktif (Routing Tab, Tema, Renderer Konten)
├── img/                # Aset gambar lokal & logo UKM
├── PANDUAN_DEPLOY_CPANEL.md  # Panduan cara deploy ke cPanel
└── PANDUAN_GANTI_FOTO.md     # Panduan mengganti foto/konten website
```

---

## 🚀 Cara Menjalankan di Komputer Lokal

Karena menggunakan teknologi web standar (tanpa perlu *compile* atau *build step*):

1. **Buka langsung file HTML**:
   Klik ganda file `index.html` di browser favorit Anda (Chrome, Edge, Firefox).
2. **Atau menggunakan Local Web Server (opsional)**:
   Jika Anda menggunakan Node.js:
   ```bash
   npx serve .
   ```
   Lalu buka `http://localhost:3000` di browser.

---

## 📝 Cara Memperbarui Konten & Data

Seluruh konten dinamis website diatur secara terpusat di file **`js/data.js`**:

- **Mengganti Foto Website**: Edit properti `FOTO_WEBSITE` di bagian atas file `js/data.js`. Anda dapat menggunakan path gambar lokal (`img/...`), link eksternal, atau link Google Drive.
- **Mengedit Struktur Pengurus/Anggota**: Edit array `team` pada objek `UKM_DATA` di dalam file `js/data.js`.
- **Menambah/Mengedit Artikel**: Edit array `articles` pada file `js/data.js`.

---

## 🌐 Deploy ke Hosting (cPanel)

1. Pastikan seluruh perubahan sudah disimpan.
2. Pilih seluruh file di dalam folder website ini (`index.html`, `css/`, `js/`, `img/`, `sitemap.xml`, dll).
3. Kompres file menjadi `web.zip`.
4. Upload file zip ke cPanel → **File Manager** → folder **`public_html`**.
5. Klik kanan file zip dan pilih **Extract** (timpa file lama).

---

## 📄 Lisensi & Hak Cipta

&copy; **2025–2026 UKM IPTEK STIKES Semarang**. All Rights Reserved.  
Disusun berdasarkan Anggaran Dasar dan Anggaran Rumah Tangga (AD/ART) Periode 2025–2026.
