// ============================================================================
// KONFIGURASI GOOGLE SHEETS (SISTEM SUNTING BLOG OTOMATIS Tanpa Ribet)
// ============================================================================
// Cara Pakai untuk Pengurus UKM:
// 1. Buat tabel di Google Sheets dengan kolom pada Baris 1: 
//    judul | kategori | penulis | tanggal | foto | ringkasan | isi
// 2. Di Google Sheets, klik menu: File -> Bagikan -> Publikasikan ke web (Publish to web)
// 3. Pilih format "Comma-separated values (.csv)" lalu klik tombol Publish.
// 4. Tempel (paste) link berakhiran .csv tersebut ke dalam tanda kutip di bawah ini:
const GOOGLE_SHEETS_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRrxlsLudq5eSVwwflG34JurnvaByxK1HIKhUZ07BdOjoZfNLVQ-_8oqt-XNHtl0IE7K_2tFITlOtUm/pub?output=csv";
// ============================================================================

// ============================================================================
// PUSAT PENGATURAN SEMUA FOTO WEBSITE (GAMPANG & TANPA RIBET)
// ============================================================================
// Cara Ganti Foto:
// 1. CARA LOKAL (Paling disarankan jika punya file fotonya):
//    - Masukkan file foto (JPG/PNG) ke dalam folder 'img/' di project ini.
//    - Lalu tulis alamatnya di bawah ini, contoh: "img/foto-ketua.jpg"
//
// 2. CARA ONLINE / LINK GOOGLE DRIVE / UNSPLASH / IMGUR:
//    - Tempel langsung link foto online di dalam tanda kutip ("...").
//    - Khusus link Google Drive biasa (yang ada tulisan /file/d/.../view),
//      sistem otomatis mengubahnya agar foto langsung muncul tanpa ribet!
// ============================================================================
const FOTO_WEBSITE = {
    // A. FOTO PENGURUS & DIVISI KERJA (Muncul di Halaman Departemen)
    departemen: {
        ketuaWakil: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
        sekretaris: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
        bendahara: "https://images.unsplash.com/photo-1552581234-26160f608093?auto=format&fit=crop&w=1200&q=80",
        operasional: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80",
        kominfo: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&q=80",
        perlengkapan: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
        humas: "https://images.unsplash.com/photo-1531497865144-0464ef8fb9a9?auto=format&fit=crop&w=1200&q=80",
        anggota: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
    },

    // B. FOTO SAMBUTAN (Muncul di Halaman Beranda & Profil)
    sambutan: {
        pembina: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80",
        ketua: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"
    },

    // C. FOTO SLIDER / BANNER UTAMA BERANDA (3 Slide Carousel)
    heroBanner: [
        "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80"
    ],

    // D. FOTO DEFAULT CADANGAN (Jika ada link foto artikel yang rusak/kosong)
    defaultImage: "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80"
};

const UKM_DATA = {
    fotoWebsite: FOTO_WEBSITE,
    organization: {
        name: "UKM IPTEK STIKES Semarang",
        fullName: "Unit Kegiatan Mahasiswa Ilmu Pengetahuan dan Teknologi Sekolah Tinggi Ilmu Kesehatan Semarang",
        period: "Periode 2025 - 2026",
        founded: "28 April 2019",
        campus: "Sekolah Tinggi Ilmu Kesehatan Semarang",
        address: "Jl. Kolonel Warsito Sugiarto KM 2.5 Sadeng, Gunung Pati, Kota Semarang",
        phone: "(024) 70765551",
        email: "iptekatemsemarang@gmail.com",
        instagram: "@iptek_stikessemarang",
        status: "UKM IPTEK STIKES Semarang adalah Organisasi minat dan bakat mahasiswa di bidang Ilmu Pengetahuan dan Teknologi yang bersifat kekeluargaan dan profesional, dalam upaya membina dan mengembangkan bakat kemampuan serta kesejahteraan anggota.",
        slogan: "BERSINERGI, CERDAS, BERKUALITAS",
        sloganMeaning: "Menjadikan pribadi anggota UKM IPTEK STIKES Semarang yang bersinergi dalam bekerjasama dengan menanamkan pola pikir yang cerdas sehingga dapat dibuktikan dengan kualitas yang ada.",
        pembukaan: `Bahwa sesungguhnya pengembangan ilmu pengetahuan dan teknologi merupakan bagian integral dari upaya mencerdaskan kehidupan bangsa sebagaimana diamanatkan dalam Pembukaan Undang-Undang Dasar 1945. Dalam rangka mewujudkan cita-cita tersebut, mahasiswa sebagai generasi penerus bangsa memiliki tanggung jawab untuk turut serta dalam pengembangan dan penerapan ilmu pengetahuan dan teknologi, khususnya dalam bidang kesehatan.

Oleh karena itu, untuk mencapai tujuan tersebut, diperlukan wadah yang dapat memfasilitasi dan mengembangkan minat serta bakat mahasiswa dalam bidang ilmu pengetahuan dan teknologi kesehatan secara terorganisir, sistematis, dan berkelanjutan. Bahwa Unit Kegiatan Mahasiswa Ilmu Pengetahuan dan Teknologi (UKM IPTEK) STIKES Semarang dibentuk sebagai wadah aspirasi, kreativitas, dan inovasi mahasiswa dalam mengembangkan potensi diri dan berkontribusi pada kemajuan teknologi kesehatan di Indonesia.

Maka dengan ini, kami mahasiswa STIKES Semarang menyatakan tekad untuk menghimpun diri dalam suatu organisasi kemahasiswaan yang bernama Unit Kegiatan Mahasiswa Ilmu Pengetahuan dan Teknologi (UKM IPTEK) STIKES Semarang, dengan berpegang teguh pada prinsip: Keilmuan dan kebenaran ilmiah, Kreativitas dan inovasi, Kemanfaatan bagi masyarakat, Profesionalisme dan etika, Kolaborasi dan kerjasama, serta Keberlanjutan dan pengembangan.`
    },

    visiMisi: {
        visi: "UKM IPTEK STIKES Semarang adalah Organisasi minat dan bakat mahasiswa di bidang Ilmu Pengetahuan dan Teknologi yang bersifat kekeluargaan dan profesional, dalam upaya membina dan mengembangkan bakat kemampuan serta kesejahteraan anggota.",
        tujuan: [
            "Memberikan dukungan dan wadah bagi mahasiswa STIKES Semarang untuk mengembangkan proyek inovatif dan proyek penelitian di berbagai Ilmu Pengetahuan dan Teknologi.",
            "Mempersiapkan mahasiswa untuk mewakili di setiap event perlombaan di tingkat regional maupun nasional.",
            "Menjadi UKM yang dapat berkembang dan berkolaborasi untuk menciptakan mahasiswa yang unggul dalam bidang akademik dan non-akademik."
        ],
        prinsip: [
            "Keilmuan dan kebenaran ilmiah",
            "Kreativitas dan inovasi",
            "Kemanfaatan bagi masyarakat",
            "Profesionalisme dan etika",
            "Kolaborasi dan kerjasama",
            "Keberlanjutan dan pengembangan"
        ]
    },

    lambang: [
        "Simbol atom melambangkan ilmu pengetahuan dan teknologi yang akan terus berkembang seiring dengan berjalannya waktu.",
        "Ular dan tongkat (Rod of Asclepius) melambangkan alat kesehatan yang artinya berfokus untuk meningkatkan kompetensi mahasiswa elektromedik.",
        "Warna merah melambangkan sikap semangat dan berani dalam bertindak serta mengambil suatu keputusan.",
        "Warna hitam melambangkan kekuatan dan kekompakan dalam memajukan UKM IPTEK."
    ],

    team: [
        // Pengurus Inti
        { name: "Muhammad Hasby Ash Shidiqy Pua Rangga", role: "Ketua", division: "inti", photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80", gender: "male" },
        { name: "Muhammad Wafiq Gheraeldy", role: "Wakil Ketua", division: "inti", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80", gender: "male" },
        { name: "Laelatul Faridah", role: "Sekretaris", division: "inti", photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80", gender: "female" },
        { name: "Inayah Mahardika", role: "Sekretaris", division: "inti", photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80", gender: "female" },
        { name: "Arifah Naufali", role: "Bendahara", division: "inti", photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80", gender: "female" },
        { name: "Alfia Rizka Putri Permana", role: "Bendahara", division: "inti", photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80", gender: "female" },

        // Divisi Operasional
        { name: "Wenang Amin Mahardika", role: "Koordinator Operasional", division: "operasional", photo: "", gender: "male" },
        { name: "Muhammad Gibran Muhson", role: "Anggota Operasional", division: "operasional", photo: "", gender: "male" },
        { name: "Naurah Faadhilah Meska", role: "Anggota Operasional", division: "operasional", photo: "", gender: "female" },
        { name: "Wildan Samudra Nur Mahdi", role: "Anggota Operasional", division: "operasional", photo: "", gender: "male" },
        { name: "I Gusti Made Wahyu Wardana", role: "Anggota Operasional", division: "operasional", photo: "", gender: "male" },
        { name: "Nova Sheila Rahmawati", role: "Anggota Operasional", division: "operasional", photo: "", gender: "female" },

        // Divisi Komunikasi dan Informasi
        { name: "Muhammad Khirson Afu Asofu", role: "Koordinator Kominfo", division: "kominfo", photo: "", gender: "male" },
        { name: "Aisha Cheryl Amelia", role: "Anggota Kominfo", division: "kominfo", photo: "", gender: "female" },
        { name: "Riyan Abdul Aziz", role: "Anggota Kominfo", division: "kominfo", photo: "", gender: "male" },
        { name: "Dwi Syahputri Ramadhani", role: "Anggota Kominfo", division: "kominfo", photo: "", gender: "female" },
        { name: "Vivid Puspita Yhulyana Sari", role: "Anggota Kominfo", division: "kominfo", photo: "", gender: "female" },

        // Divisi Perlengkapan
        { name: "Derx Oktavianus Siwabessy", role: "Koordinator Perlengkapan", division: "perlengkapan", photo: "", gender: "male" },
        { name: "Kusumo Harjo", role: "Anggota Perlengkapan", division: "perlengkapan", photo: "", gender: "male" },
        { name: "Dika Bambang Hendriana", role: "Anggota Perlengkapan", division: "perlengkapan", photo: "", gender: "male" },
        { name: "Malik Athallah Zain", role: "Anggota Perlengkapan", division: "perlengkapan", photo: "", gender: "male" },
        { name: "Khinza Nur Riyadthus Solikhin", role: "Anggota Perlengkapan", division: "perlengkapan", photo: "", gender: "female" },
        { name: "Cheryl Asfy", role: "Anggota Perlengkapan", division: "perlengkapan", photo: "", gender: "female" },
        { name: "Gathfaan Zafran Putra Dianggra", role: "Anggota Perlengkapan", division: "perlengkapan", photo: "", gender: "male" },
        { name: "Resendriya Labib Arzani", role: "Anggota Perlengkapan", division: "perlengkapan", photo: "", gender: "male" },
        { name: "Dwi Arya Wirana", role: "Anggota Perlengkapan", division: "perlengkapan", photo: "", gender: "male" },
        { name: "Arjun Cipto Nugroho", role: "Anggota Perlengkapan", division: "perlengkapan", photo: "", gender: "male" },

        // Divisi Humas
        { name: "Zahwa Rizqi Nurjanah", role: "Koordinator Humas", division: "humas", photo: "", gender: "female" },
        { name: "Yasinta Anggun Rahmawati", role: "Anggota Humas", division: "humas", photo: "", gender: "female" },
        { name: "Xenia Fatwa Dzi Fadlillah", role: "Anggota Humas", division: "humas", photo: "", gender: "female" },
        { name: "Safril Sarifudin", role: "Anggota Humas", division: "humas", photo: "", gender: "male" },
        { name: "Muhammad Arif Fadlur Rahman", role: "Anggota Humas", division: "humas", photo: "", gender: "male" },

        // Anggota
        { name: "Bima Pratama Putra", role: "Koordinator Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Alwan Aziz Habibi", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Alzena Naura Mezzaluna", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Arkan Faizul Haq", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Ayu Bening Devina Sari", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Bangun Vionata", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Bima Satria Pamungkas", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Elfrida Agnesia Klau", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Elma Landak", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Fathurrohman", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Fairuziva Sofinatha Mahendra", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Galih Ridho S", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Hengki Bagaskara", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Isna Anisauzzalfa", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Leissiano Arya Firmansyah", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Maria Kaprasia Wasi Baun", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Muhammad Zufar Ibrahimovic", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Najwa Saniya Zahra", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Najwa Qotrunnada", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Nazwa Putri Anjani", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Oktavianus Aswin Wandung", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Petrus Hutardo Richard", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Putri Zamharira", role: "Anggota", division: "anggota", photo: "", gender: "female" },
        { name: "Refta Maulana Wahyudi", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Zulfikar Syifa Fuadi", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Rayhan Atha Syarif", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Ericco Hadhimas Calik", role: "Anggota", division: "anggota", photo: "", gender: "male" },
        { name: "Muhammad Yusuf Saputra", role: "Anggota", division: "anggota", photo: "", gender: "male" }
    ],

    adArt: {
        anggaranDasar: [
            {
                bab: "BAB I",
                title: "UMUM",
                pasal: [
                    { number: "Pasal 1", title: "Nama", content: "Organisasi ini bernama Unit Kegiatan Mahasiswa Ilmu Pengetahuan dan Teknologi Sekolah Tinggi Ilmu Kesehatan Semarang disingkat UKM IPTEK STIKES Semarang." },
                    { number: "Pasal 2", title: "Tempat dan Waktu Didirikan", content: "UKM IPTEK STIKES Semarang didirikan di Sekolah Tinggi Ilmu Kesehatan Semarang pada tanggal 28 April 2019." },
                    { number: "Pasal 3", title: "Asas dan Dasar", content: "UKM IPTEK STIKES Semarang berdasarkan Tri Dharma Perguruan Tinggi dan AD/ART." },
                    { number: "Pasal 4", title: "Status", content: "UKM IPTEK STIKES Semarang adalah Organisasi minat dan bakat mahasiswa di bidang Ilmu Pengetahuan dan Teknologi yang bersifat kekeluargaan dan profesional, dalam upaya membina dan mengembangkan bakat kemampuan serta kesejahteraan anggota." },
                    { number: "Pasal 5", title: "Tujuan", content: "(1) Memberikan dukungan dan wadah bagi mahasiswa STIKES Semarang untuk mengembangkan proyek inovatif dan proyek penelitian di berbagai Ilmu Pengetahuan dan Teknologi.<br>(2) Mempersiapkan mahasiswa untuk mewakili di setiap event perlombaan di tingkat regional maupun nasional.<br>(3) Menjadi UKM yang dapat berkembang dan berkolaborasi untuk menciptakan mahasiswa yang unggul dalam bidang akademik dan non-akademik." }
                ]
            },
            {
                bab: "BAB II",
                title: "LAMBANG DAN SLOGAN",
                pasal: [
                    { number: "Pasal 6", title: "Lambang", content: "Makna lambang UKM IPTEK STIKES Semarang:<br>(1) <strong>Atom</strong>: bermakna ilmu pengetahuan dan teknologi akan terus berkembang seiring dengan berjalannya waktu.<br>(2) <strong>Ular dan tongkat</strong>: bermakna alat kesehatan yang artinya berfokus untuk meningkatkan kompetensi mahasiswa elektromedik.<br>(3) <strong>Warna merah</strong>: sikap semangat dan berani dalam bertindak serta mengambil suatu keputusan.<br>(4) <strong>Warna hitam</strong>: kekuatan dan kekompakan dalam memajukan ukm iptek." },
                    { number: "Pasal 7", title: "Slogan", content: "UKM IPTEK STIKES Semarang memiliki slogan yaitu <strong>“BERSINERGI, CERDAS, BERKUALITAS”</strong> yang berarti menjadikan pribadi anggota UKM IPTEK STIKES Semarang yang bersinergi dalam bekerjasama dengan menanamkan pola pikir yang cerdas sehingga dapat dibuktikan dengan kualitas yang ada." }
                ]
            },
            {
                bab: "BAB III",
                title: "KEANGGOTAAN",
                pasal: [
                    { number: "Pasal 8", title: "Keanggotaan", content: "Keanggotaan UKM IPTEK STIKES Semarang terbuka bagi seluruh mahasiswa di Sekolah Tinggi Ilmu Kesehatan Semarang yang sudah mengikuti rangkaian seleksi sesuai dengan ketentuan yang berlaku." },
                    { number: "Pasal 9", title: "Hak dan Kewajiban Anggota", content: "Hak dan Kewajiban Anggota diatur lebih lanjut di dalam Anggaran Rumah Tangga." },
                    { number: "Pasal 10", title: "Kehilangan Status Keanggotaan", content: "(1) Setiap anggota dapat kehilangan status keanggotaannya karena:<br>&nbsp;&nbsp;&nbsp;&nbsp;a. Mengundurkan diri<br>&nbsp;&nbsp;&nbsp;&nbsp;b. Diberhentikan<br>(2) Kehilangan status keanggotaan sebagaimana dimaksud ayat (1) di atas mengakibatkan hilangnya status dari anggota UKM IPTEK STIKES Semarang." }
                ]
            },
            {
                bab: "BAB IV",
                title: "ORGANISASI",
                pasal: [
                    { number: "Pasal 11", title: "Organisasi", content: "Susunan organisasi UKM IPTEK STIKES Semarang berbentuk piramida mulai dari Pelindung, Pembina, Pengawas/Penasehat, Ketua, Wakil Ketua, Sekretaris, Bendahara dan Divisi-divisi (Operasional, Komunikasi dan Informasi, Perlengkapan, dan Humas)." },
                    { number: "Pasal 12", title: "Pelindung", content: "Didalam menjalankan tugas dan kewajibannya, Pengurus Besar UKM IPTEK STIKES Semarang mempunyai pelindung, yaitu Ketua Sekolah Tinggi Ilmu Kesehatan Semarang." },
                    { number: "Pasal 13", title: "Pengurus", content: "(1) Pengurus UKM IPTEK STIKES Semarang dibentuk dan disusun oleh Ketua terpilih yang dibantu oleh tim formatur yang terdiri dari pengurus inti sebelumnya.<br>(2) Masa Bakti Pengurus UKM IPTEK STIKES Semarang adalah 1 (satu) tahun, yaitu terhitung sejak saat ditutupnya Musyawarah Anggota yang memilih dan mengangkat Ketua UKM IPTEK STIKES Semarang serta para formatur.<br>(3) Jabatan Ketua hanya dapat dijabat oleh orang yang telah menjadi pengurus UKM minimal 1 tahun.<br>(4) Pengurus UKM terdiri atas Pengurus Inti dan Bidang-Bidang.<br>(5) Pengurus inti terdiri dari: a. Ketua, b. Wakil Ketua, c. Sekretaris, d. Bendahara.<br>(6) Pengurus Bidang-Bidang terdiri dari: a. Divisi Operasional, b. Divisi Komunikasi dan Informasi, c. Divisi Perlengkapan, d. Divisi Humas.<br>(7) Pengurus UKM IPTEK STIKES Semarang berkewajiban untuk melaksanakan tugas dan kewajibannya sebagaimana ditentukan oleh Anggaran Dasar/Anggaran Rumah Tangga serta setiap keputusan Rapat Kerja Pengurus / Rapat Pleno Pengurus / Rapat Besar." }
                ]
            },
            {
                bab: "BAB V",
                title: "RAPAT",
                pasal: [
                    { number: "Pasal 14", title: "Musyawarah", content: "Di dalam UKM IPTEK STIKES Semarang dikenal dengan adanya Musyawarah Anggota." },
                    { number: "Pasal 15", title: "Rapat", content: "Di dalam UKM IPTEK STIKES Semarang dikenal adanya macam-macam dan tingkatan rapat, yakni:<br>a. Rapat Pengurus Inti<br>b. Rapat Pleno<br>c. Rapat Kerja<br>d. Rapat Anggota" }
                ]
            },
            {
                bab: "BAB VI",
                title: "KEUANGAN DAN KEKAYAAN",
                pasal: [
                    { number: "Pasal 16", title: "Keuangan", content: "Keuangan UKM IPTEK STIKES Semarang diperoleh dari:<br>a. Dana kemahasiswaan dan pos anggaran kemahasiswaan lainnya di Sekolah Tinggi Ilmu Kesehatan Semarang.<br>b. Sumbangan yang tidak mengikat.<br>c. Sumber-sumber lain yang sesuai dengan nilai dan norma yang berlaku." },
                    { number: "Pasal 17", title: "Kekayaan", content: "Kekayaan Organisasi berupa:<br>a. Uang Kas<br>b. Surat-surat berharga<br>c. Atribut Organisasi<br>d. Alat atau barang, baik yang bergerak maupun tidak bergerak" }
                ]
            },
            {
                bab: "BAB VII",
                title: "ANGGARAN RUMAH TANGGA",
                pasal: [
                    { number: "Pasal 18", title: "Anggaran Rumah Tangga", content: "(1) Anggaran Rumah Tangga adalah penjabaran lebih lanjut dan merupakan aturan pelaksanaan dari Anggaran Dasar.<br>(2) Hal-hal yang tidak atau belum cukup diatur di dalam Anggaran Dasar ini dapat diatur di dalam Anggaran Rumah Tangga. Ketentuan Anggaran Rumah Tangga tidak boleh bertentangan dengan ketentuan Anggaran Dasar." }
                ]
            },
            {
                bab: "BAB VIII",
                title: "PERUBAHAN ANGGARAN DASAR",
                pasal: [
                    { number: "Pasal 19", title: "Perubahan Anggaran Dasar", content: "(1) Perubahan terhadap ketentuan Anggaran Dasar hanya dapat disahkan pada saat Rapat Besar.<br>(2) Perubahan yang dimaksud pada ayat (1) dapat disahkan pada saat Rapat Besar apabila usul perubahan tersebut disetujui oleh paling sedikit setengah tambah satu dari jumlah suara yang hadir." }
                ]
            }
        ],

        anggaranRumahTangga: [
            {
                bab: "BAB I",
                title: "UMUM",
                pasal: [
                    { number: "Pasal 1", title: "Dasar", content: "Anggaran Rumah Tangga ini disusun berdasarkan ketentuan Anggaran Dasar dan kebutuhan serta perkembangan organisasi." },
                    { number: "Pasal 2", title: "Bimbingan dan Koordinasi", content: "UKM IPTEK STIKES Semarang membina dan mengoordinasi seluruh kegiatan dengan merencanakan dan menyelenggarakan sesuai dengan Program Kerja yang telah disusun." },
                    { number: "Pasal 3", title: "Hubungan Antar UKM", content: "UKM IPTEK STIKES Semarang menjalin hubungan dengan UKM lainnya di lingkungan Sekolah Tinggi Ilmu Kesehatan Semarang dan UKM IPTEK di luar lingkungan Sekolah Tinggi Ilmu Kesehatan Semarang." }
                ]
            },
            {
                bab: "BAB II",
                title: "KEANGGOTAAN",
                pasal: [
                    { number: "Pasal 4", title: "Keanggotaan", content: "Keanggotaan UKM IPTEK STIKES Semarang terbuka bagi seluruh mahasiswa di Sekolah Tinggi Ilmu Kesehatan Semarang yang sudah mengikuti rangkaian seleksi sesuai dengan ketentuan yang berlaku." },
                    { number: "Pasal 5", title: "Hak dan Kewajiban Anggota", content: "(1) Setiap anggota UKM IPTEK STIKES Semarang mempunyai Hak sebagai berikut:<br>&nbsp;&nbsp;&nbsp;&nbsp;a. Mengikuti setiap kegiatan UKM IPTEK STIKES Semarang, termasuk Musyawarah Anggota, Pertemuan Rutin, dan lain-lain<br>&nbsp;&nbsp;&nbsp;&nbsp;b. Turut serta mengeluarkan hak suara dalam setiap kegiatan<br>&nbsp;&nbsp;&nbsp;&nbsp;c. Memilih dan dipilih<br>&nbsp;&nbsp;&nbsp;&nbsp;d. Meminta penjelasan mengenai kebijakan UKM IPTEK STIKES Semarang<br>&nbsp;&nbsp;&nbsp;&nbsp;e. Memakai lambang UKM IPTEK STIKES Semarang<br>&nbsp;&nbsp;&nbsp;&nbsp;f. Mendapatkan Kartu Tanda Anggota UKM IPTEK STIKES Semarang<br>&nbsp;&nbsp;&nbsp;&nbsp;g. Mendapatkan Surat Keterangan Aktif sebagai Anggota UKM IPTEK STIKES Semarang dalam bentuk Sertifikat.<br>(2) Setiap anggota UKM IPTEK STIKES Semarang berkewajiban untuk:<br>&nbsp;&nbsp;&nbsp;&nbsp;a. Tunduk dan patuh kepada Anggaran Dasar dan Anggaran Rumah Tangga UKM IPTEK STIKES Semarang<br>&nbsp;&nbsp;&nbsp;&nbsp;b. Mendukung dan berpartisipasi dalam setiap kegiatan UKM IPTEK STIKES Semarang, baik kegiatan yang bersifat Internal maupun eksternal." },
                    { number: "Pasal 6", title: "Persyaratan Menjadi Anggota", content: "(1) Merupakan mahasiswa aktif Sekolah Tinggi Ilmu Kesehatan Semarang.<br>(2) Memiliki minat dan atau bakat di bidang Ilmu Pengetahuan dan Teknologi." },
                    { number: "Pasal 7", title: "Tata Cara Menjadi Anggota", content: "Mengikuti serangkaian seleksi saat dibukanya sesi recruitment UKM IPTEK STIKES Semarang setiap yang diselenggarakan setiap satu periode sekali." },
                    { number: "Pasal 8", title: "Kehilangan Status Keanggotaan", content: "(1) Apabila persyaratan keanggotaan sebagaimana di atur dalam Pasal 6 di atas tidak dipenuhi, Musyawarah Anggota UKM IPTEK STIKES Semarang memutuskan hilangnya status keanggotaan.<br>(2) Hilangnya status keanggotaan sebagaimana dimaksud Pasal 8, ayat (1) di atas mengakibatkan anggota dimaksud kehilangan setiap dan seluruh hak serta kewajibannya.<br>(3) Untuk mendapatkan kembali status keanggotaannya, berlakulah setiap dan seluruh ketentuan Anggaran Dasar dan Anggaran Rumah Tangga tentang Persyaratan Menjadi Anggota.<br>(4) Status keanggotaan berakhir dengan Keputusan Musyawarah Anggota yang diberitahukan kepada yang bersangkutan oleh Pengurus UKM IPTEK STIKES Semarang, kecuali kehilangan keanggotaan sebagaimana dimaksud oleh Pasal 10, ayat (1), huruf a dan b Anggaran Dasar.<br>(5) Keputusan mengenai berakhirnya status keanggotaan sebagaimana dimaksud Pasal 8, ayat (1) di atas hanya dapat dijatuhkan apabila kepada anggota dimaksud telah diberikan peringatan tertulis sebelumnya oleh Pengurus UKM IPTEK STIKES Semarang." }
                ]
            },
            {
                bab: "BAB III",
                title: "STRUKTUR KEPENGURUSAN",
                pasal: [
                    { number: "Pasal 9", title: "Struktur Kepengurusan", content: "Susunan lengkap kepengurusan UKM IPTEK STIKES Semarang periode 2025-2026 tercantum pada direktori struktur organisasi dan disahkan oleh Presidium Musyawarah Anggota." }
                ]
            },
            {
                bab: "BAB IV",
                title: "ORGANISASI & PEMBAGIAN TUGAS",
                pasal: [
                    { number: "Pasal 10", title: "Pembagian Tugas dan Kewajiban Pengurus", content: "Dalam rangka melaksanakan tugas dan tanggung jawabnya secara baik dan terkoordinasi, maka diantara Pengurus UKM IPTEK STIKES Semarang secara garis besar diadakan pembagian tugas dan tanggung jawab, sehingga akan dicapai hasil kerja yang maksimal." },
                    { number: "Pasal 11", title: "Tugas dan Kewajiban Ketua", content: "(1) Bertanggung jawab terhadap UKM IPTEK STIKES Semarang.<br>(2) Bertanggung jawab dan mengusahakan agar seluruh keputusan Musyawarah Anggota, Rapat Kerja dan rapat lainnya yang telah disahkan dapat dilaksanakan dan dipenuhi dengan baik.<br>(3) Berkoordinasi dengan pembina, pengawas dan seluruh pengurus UKM IPTEK STIKES Semarang.<br>(4) Menyusun program kerja tahunan bersama pengurus lainnya.<br>(5) Menandatangani surat-surat penting dan dokumen resmi.<br>(6) Memberikan laporan pertanggungjawaban di akhir masa jabatan." },
                    { number: "Pasal 12", title: "Tugas dan Kewajiban Wakil Ketua", content: "(1) Membantu Ketua dalam menjalankan tugasnya.<br>(2) Mewakili Ketua bila berhalangan.<br>(3) Mengoordinasi dan mengarahkan kegiatan Divisi Operasional, Divisi Komunikasi dan Informasi, Divisi Perlengkapan, dan Divisi Humas.<br>(4) Melaksanakan tugas lain yang diberikan oleh Ketua.<br>(5) Melakukan fungsi pengawasan internal organisasi.<br>(6) Membantu ketua dalam menyusun laporan pertanggungjawaban.<br>(7) Dalam melaksanakan tugasnya bertanggung jawab kepada Ketua." },
                    { number: "Pasal 13", title: "Tugas dan Kewajiban Sekretaris", content: "(1) Mengelola administrasi dan kesekretariatan UKM IPTEK STIKES Semarang.<br>(2) Mengoordinasi dan bertanggungjawab atas semua kegiatan administrasi di lingkungan UKM IPTEK STIKES Semarang.<br>(3) Mendukung seluruh kebutuhan fasilitas dan perlengkapan untuk operasional.<br>(4) Melaksanakan tugas lain yang diberikan oleh Ketua.<br>(5) Dalam melaksanakan tugasnya bertanggung jawab kepada Ketua." },
                    { number: "Pasal 14", title: "Tugas dan Kewajiban Bendahara", content: "(1) Melaksanakan kebijakan umum serta kebijakan Ketua dalam urusan keuangan dan anggaran berdasarkan peraturan yang berlaku.<br>(2) Menyusun rencana anggaran pendapatan dan belanja UKM IPTEK STIKES Semarang.<br>(3) Mengoordinasi pelaksanaan anggaran pendapatan dan belanja yang telah disetujui.<br>(4) Bertanggung jawab terhadap pembukuan, verifikasi, dan pengeluaran sesuai dengan peraturan yang berlaku.<br>(5) Bertanggung jawab terhadap penyusunan laporan keuangan secara periodik.<br>(6) Dalam melaksanakan tugasnya bertanggung jawab kepada Ketua." },
                    { number: "Pasal 15", title: "Tugas dan Kewajiban Divisi Operasional", content: "(1) Merencanakan dan melaksanakan kegiatan teknis UKM IPTEK STIKES Semarang.<br>(2) Berkoordinasi dengan ketua dan pembina mengenai penyusunan rencana kegiatan atau program kerja selama 1 periode.<br>(3) Membuat kalender kegiatan selama 1 periode.<br>(4) Melakukan evaluasi dan pelaporan setiap kegiatan.<br>(5) Dalam melaksanakan tugasnya bertanggung jawab kepada Wakil Ketua." },
                    { number: "Pasal 16", title: "Tugas dan Kewajiban Divisi Komunikasi dan Informasi", content: "(1) Mengelola media sosial UKM IPTEK STIKES Semarang.<br>(2) Mengoordinasi semua kegiatan yang berkaitan dengan Bidang Informasi dan Komunikasi.<br>(3) Mempromosikan dan mempublikasikan kegiatan UKM IPTEK STIKES Semarang.<br>(4) Mengembangkan sistem informasi UKM IPTEK STIKES Semarang.<br>(5) Dalam melaksanakan tugasnya bertanggung jawab kepada Wakil Ketua." },
                    { number: "Pasal 17", title: "Tugas dan Kewajiban Divisi Perlengkapan", content: "(1) Mengelola inventaris UKM IPTEK STIKES Semarang.<br>(2) Mengoordinasi semua kegiatan yang berkaitan dengan Bidang Perlengkapan.<br>(3) Menyiapkan kebutuhan logistik kegiatan.<br>(4) Dalam melaksanakan tugasnya bertanggung jawab kepada Wakil Ketua." },
                    { number: "Pasal 18", title: "Tugas dan Kewajiban Divisi Hubungan Masyarakat", content: "(1) Menjalin hubungan dengan pihak eksternal.<br>(2) Mencari dan mengelola kerjasama dengan mitra.<br>(3) Melakukan publikasi kegiatan.<br>(4) Dalam melaksanakan tugasnya bertanggung jawab kepada Wakil Ketua." },
                    { number: "Pasal 19", title: "Musyawarah Anggota (MUSANG)", content: "(1) Musyawarah Anggota atau MUSANG dilaksanakan setiap 1 tahun dua kali pada akhir periode kepengurusan untuk serah terima jabatan dan LPJ tahunan.<br>(2) MUSANG dipimpin oleh Presidium yang dipilih dari dan oleh Peserta MUSANG dengan jumlah ganjil minimal 1 orang dan maksimal 3 orang.<br>(3) Selama Presidium MUSANG sebagaimana dimaksud Pasal 19, ayat (2) di atas belum dipilih, untuk sementara MUSANG dipimpin oleh Presidium Sidang Sementara/SC yang bertugas untuk mengesahkan Tata Tertib, Agenda Sidang, dan pemilihan Presidium Sidang Tetap.<br>(4) MUSANG dianggap kuorum atau sah apabila dihadiri oleh sekurang-kurangnya setengah ditambah satu dari jumlah anggota UKM IPTEK STIKES Semarang.<br>(5) Apabila pada saat berlangsungnya MUSANG ternyata kuorum tidak dipenuhi, MUSANG ditunda selama 5 menit, apabila setelah penundaan ternyata kuorum belum juga dipenuhi, MUSANG dinyatakan sah dan dilanjutkan, serta dapat mengambil keputusan secara sah mengenai hal yang dibicarakan.<br>(6) Setiap putusan yang diambil di dalam MUSANG dilakukan melalui Musyawarah untuk mencapai mufakat. Namun bilamana musyawarah gagal mencapai kata mufakat, putusan diambil melalui pemungutan suara atau voting.<br>(7) Musyawarah Luar Biasa adalah musyawarah yang dilaksanakan apabila dipandang perlu dalam hal untuk membahas serta menyepakati hal-hal yang bersifat mendesak." },
                    { number: "Pasal 20", title: "Rapat-rapat", content: "(1) Rapat Pengurus Inti adalah rapat yang diadakan untuk membahas dan memutuskan segala persoalan yang dihadapi di dalam pelaksanaan tugas dan kewajiban, terutama yang menyangkut masalah kebijakan.<br>(2) Rapat Pleno adalah rapat yang diadakan setiap tiga bulan sekali untuk membahas dan mengevaluasi program kerja serta memutuskan berbagai permasalahan di UKM.<br>(3) Rapat Kerja adalah rapat yang diadakan satu bulan pasca terbentuknya susunan pengurus baru untuk membahas dan mengesahkan program kerja.<br>(4) Rapat Anggota adalah rapat yang diadakan pertengahan periode kepengurusan atau enam bulan pasca terbentuknya susunan pengurus untuk mengevaluasi kinerja pengurus." }
                ]
            },
            {
                bab: "BAB V",
                title: "KEUANGAN",
                pasal: [
                    { number: "Pasal 21", title: "Pembukuan", content: "(1) Pelaksanaan pembukuan dan keuangan dilaksanakan sesuai dengan prinsip pembukuan yang berlaku secara umum di Indonesia.<br>(2) Tahun buku UKM IPTEK STIKES Semarang berlaku satu tahun periode." },
                    { number: "Pasal 22", title: "Pertanggungjawaban Keuangan", content: "Pengurus UKM IPTEK STIKES Semarang menyampaikan pertanggungjawaban keuangan tahunan kepada dan di dalam MUSANG." }
                ]
            },
            {
                bab: "BAB VI",
                title: "LAIN-LAIN",
                pasal: [
                    { number: "Pasal 23", title: "Perubahan Anggaran Rumah Tangga", content: "(1) Perubahan terhadap ketentuan Anggaran Dasar hanya dapat disahkan pada saat Musyawarah Anggota (MUSANG).<br>(2) Perubahan yang dimaksud pada ayat (1) dapat disahkan pada saat MUSANG apabila usul perubahan tersebut disetujui oleh paling sedikit setengah tambah satu dari jumlah suara yang hadir." },
                    { number: "Pasal 24", title: "Peraturan/Keputusan", content: "(1) Segala sesuatu yang tidak diatur dan atau belum cukup diatur oleh Anggaran Rumah Tangga ini, akan diatur oleh Pengurus UKM IPTEK STIKES Semarang di dalam satu atau beberapa Peraturan Organisasi (PO) UKM IPTEK STIKES Semarang.<br>(2) Peraturan dan atau keputusan dimaksud Pasal 24, ayat (1) di atas tidak boleh bertentangan dengan setiap ketentuan dari Anggaran Dasar dan Anggaran Rumah Tangga." }
                ]
            }
        ],

        pengesahan: {
            tempat: "Sekolah Tinggi Ilmu Kesehatan Semarang",
            tanggal: "Kamis, 6 November 2025",
            waktu: "15.00 WIB - selesai",
            presidium: [
                { title: "Presidium 1", name: "Feri Irawan" },
                { title: "Presidium 2", name: "Laelatul Faridah" },
                { title: "Presidium 3", name: "Naurah Faadhilah M." }
            ]
        }
    },

    activities: [
        {
            title: "Proyek Riset & Inovasi Teknologi Kesehatan",
            category: "Riset & Inovasi",
            image: "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=600&q=80",
            description: "Wadah pengembangan prototipe alat kesehatan medis dan sistem pemantauan berbasis IoT bagi mahasiswa elektromedik STIKES Semarang.",
            date: "Program Unggulan Tahunan"
        },
        {
            title: "Pelatihan Kompetensi Elektromedika & Robotika",
            category: "Pelatihan",
            image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
            description: "Workshop rutin untuk meningkatkan pemahaman teknik elektronika medis, mikrokontroler, dan perawatan peralatan medis di rumah sakit.",
            date: "Rutin Bulanan"
        },
        {
            title: "Persiapan Lomba Karya Tulis & Inovasi Nasional",
            category: "Kompetisi",
            image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80",
            description: "Pembimbingan intensif bagi delegasi UKM IPTEK untuk bertanding dalam event kejuaraan teknologi kesehatan di tingkat regional maupun nasional.",
            date: "Sesuai Kalender Event"
        },
        {
            title: "Musyawarah Anggota (MUSANG) 2025",
            category: "Organisasi",
            image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=600&q=80",
            description: "Forum musyawarah tertinggi organisasi untuk pertanggungjawaban kepengurusan, revisi AD/ART, dan pemilihan kepengurusan periode baru.",
            date: "6 November 2025"
        }
    ],

    heroSlides: [
        {
            title: "Inovasi Elektromedika & IoT Medis",
            subtitle: "Wadah Kreativitas & Riset Mahasiswa Kesehatan",
            description: "Mengembangkan teknologi kesehatan mutakhir dan sistem pemantauan medis pintar di STIKES Semarang untuk menyongsong era Society 5.0.",
            badge: "Unggulan Riset 2025-2026",
            image: FOTO_WEBSITE.heroBanner[0],
            ctaText: "Lihat Karya Ilmiah",
            ctaAction: "switchTab('articles')"
        },
        {
            title: "Bersinergi, Cerdas, Berkualitas",
            subtitle: "Membangun Karakter & Kompetensi Ilmiah",
            description: "Menyatukan semangat kekeluargaan dengan ketajaman intelektual dan profesionalisme dalam karya nyata bidang elektronika kedokteran.",
            badge: "Filosofi Organisasi",
            image: FOTO_WEBSITE.heroBanner[1],
            ctaText: "Jelajahi Departemen",
            ctaAction: "switchTab('departemen')"
        },
        {
            title: "Pelatihan & Workshop Elektromedika Rutin",
            subtitle: "Peningkatan Skill & Kesiapan Industri Medis",
            description: "Pembekalan praktikum mikrokontroler, kalibrasi alat medis, serta karya tulis ilmiah bersama praktisi dan dosen ahli.",
            badge: "Program Kerja Rutin",
            image: FOTO_WEBSITE.heroBanner[2],
            ctaText: "Baca Artikel",
            ctaAction: "switchTab('articles')"
        }
    ],

    sambutan: {
        pembina: {
            name: "M.Rofii M.Eng.",
            title: "Pembina UKM IPTEK STIKES Semarang",
            photo: FOTO_WEBSITE.sambutan.pembina,
            quote: "Ilmu pengetahuan tanpa arahan moral adalah buta, dan keterampilan teknik tanpa wawasan ilmiah adalah lumpuh. UKM IPTEK hadir sebagai mercusuar inovasi medis kampus.",
            message: "Assalamu'alaikum Warohmatullahi Wabarokatuh. Puji syukur kita panjatkan kehadirat Allah SWT. Kehadiran Portal Resmi UKM IPTEK STIKES Semarang ini merupakan perwujudan transparansi dan sarana edukasi bagi seluruh mahasiswa, alumni, dan masyarakat luas. Di era transformasi kesehatan digital saat ini, mahasiswa elektromedik dan kesehatan dituntut untuk tidak hanya menguasai teori, tetapi juga mampu menciptakan terobosan alat medis berbasis teknologi tepat guna. Melalui UKM IPTEK, mari kita ciptakan sinergi yang cerdas dan berkualitas demi kemajuan institusi dan bangsa."
        },
        ketua: {
            name: "Muhammad Hasby Ash Shidiqy Pua Rangga",
            title: "Ketua Umum UKM IPTEK Periode 2025-2026",
            photo: FOTO_WEBSITE.sambutan.ketua,
            quote: "Bersinergi dalam langkah, cerdas dalam pemikiran, dan berkualitas dalam karya nyata untuk kemajuan teknologi kesehatan Indonesia.",
            message: "Selamat datang di portal resmi UKM IPTEK STIKES Semarang. Kami berkomitmen menjadikan kepengurusan periode 2025-2026 sebagai inkubator ide, riset, dan kompetisi yang inklusif bagi seluruh anggota. Dengan landasan AD/ART dan semangat Tri Dharma Perguruan Tinggi, setiap divisi di UKM IPTEK siap berkolaborasi menghadirkan program-program kerja yang relevan dengan perkembangan teknologi kedokteran masa kini. Mari bersama-sama menorehkan prestasi dan dedikasi ilmiah!"
        }
    },

    departemen: [
        {
            id: "pembina",
            name: "Pembina & Pelindung Organisasi",
            shortName: "Pembina",
            icon: "user-tie",
            color: "#2563eb",
            colorGradient: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
            coordinator: "Yani Cahyono, S.ST., M.Ling.",
            memberCount: 1,
            description: "Dosen pembimbing dan penasehat organisasi yang memberikan arahan strategis, bimbingan riset ilmiah, serta pendampingan program kerja mahasiswa.",
            programs: [
                "Bimbingan dan Pengawasan Kegiatan Akademik & Organisasi",
                "Pendampingan Riset Ilmiah dan Inovasi Elektromedika",
                "Koordinasi Strategis dengan Institusi STIKES Semarang",
                "Evaluasi dan Pengembangan Kualitas Kaderisasi UKM IPTEK"
            ]
        },
        {
            id: "inti",
            name: "Pengurus Inti Organisasi",
            shortName: "Pengurus Inti",
            icon: "crown",
            color: "#0f172a",
            colorGradient: "linear-gradient(135deg, #1e293b, #0f172a)",
            coordinator: "Muhammad Hasby Ash Shidiqy",
            memberCount: 6,
            description: "Jajaran pimpinan tertinggi organisasi yang bertanggung jawab penuh atas arah kebijakan strategis, kesekretariatan, administrasi, dan pengelolaan keuangan UKM IPTEK STIKES Semarang.",
            programs: [
                "Perumusan Kebijakan & Rencana Strategis UKM IPTEK",
                "Manajemen Administrasi & Kesekretariatan Organisasi",
                "Pengelolaan Anggaran Keuangan & Transparansi Kas",
                "Koordinasi & Pengawasan Seluruh Divisi Kerja"
            ]
        },
        {
            id: "operasional",
            name: "Divisi Operasional",
            shortName: "Operasional",
            icon: "microchip",
            color: "#3b82f6",
            colorGradient: "linear-gradient(135deg, #3b82f6, #2563eb)",
            coordinator: "Wenang Amin Mahardika",
            memberCount: 6,
            description: "Divisi yang berfokus pada pelatihan teknis elektromedika, pengembangan rancang bangun alat medis, workshop mikrokontroler (Arduino/ESP32), serta pembimbingan lomba inovasi teknologi.",
            programs: [
                "Workshop Rutin Instrumentasi & Kalibrasi Medis",
                "Kelompok Studi Riset & Internet of Medical Things (IoMT)",
                "Penyelenggaraan Internal IPTEK Innovation Competition",
                "Pendampingan Delegasi Lomba Karya Tulis & Inovasi Nasional"
            ]
        },
        {
            id: "kominfo",
            name: "Divisi Komunikasi & Informasi",
            shortName: "Kominfo & Publikasi",
            icon: "laptop-code",
            color: "#3b82f6",
            colorGradient: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
            coordinator: "Muhammad Khirson Afu Asofu",
            memberCount: 5,
            description: "Divisi yang bertanggung jawab atas pengelolaan portal web resmi, jurnal dan artikel ilmiah digital, dokumentasi kegiatan, serta desain grafis dan publikasi di media sosial UKM IPTEK.",
            programs: [
                "Pengelolaan & Pengembangan Website Resmi UKM IPTEK",
                "Penerbitan Artikel Ilmiah & Buletin Teknologi Kesehatan",
                "Content Creating & Branding Instagram @iptek_stikessemarang",
                "Pelatihan Desain Grafis, Video Editing, & Literasi Digital"
            ]
        },
        {
            id: "perlengkapan",
            name: "Divisi Perlengkapan",
            shortName: "Perlengkapan",
            icon: "toolbox",
            color: "#2563eb",
            colorGradient: "linear-gradient(135deg, #2563eb, #1e40af)",
            coordinator: "Derx Oktavianus Siwabessy",
            memberCount: 10,
            description: "Divisi vital yang mengelola inventaris alat laboratorium UKM IPTEK, pemeliharaan komponen elektronika medis, penyiapan logistik event, dan kerumahtanggaan sekretariat.",
            programs: [
                "Inventarisasi & Digitalisasi Data Alat Sekretariat UKM",
                "Maintenance Rutin Peralatan Soldering & Sensor Medis",
                "Manajemen Logistik & Penataan Ruang Sekretariat (Rumah Tangga)",
                "Dukungan Penuh Operasional Perangkat Keras Kegiatan MUSANG & Diklat"
            ]
        },
        {
            id: "humas",
            name: "Divisi Humas",
            shortName: "Humas",
            icon: "handshake",
            color: "#1d4ed8",
            colorGradient: "linear-gradient(135deg, #1d4ed8, #1e3a8a)",
            coordinator: "Zahwa Rizqi Nurjanah",
            memberCount: 5,
            description: "Divisi yang menjalin hubungan diplomasi dengan birokrasi kampus, organisasi mahasiswa eksternal, kunjungan industri alat kesehatan, serta penggalangan kemandirian finansial (Danus).",
            programs: [
                "Jalinan Kerja Sama & Studi Banding dengan UKM IPTEK/PP Kampus Lain",
                "Program Kunjungan Industri Elektromedika & Rumah Sakit",
                "Pengelolaan Merchandise Resmi & Kewirausahaan Teknologi (Danus)",
                "Sosialisasi Open Recruitment & Layanan Ruang Aspirasi Mahasiswa"
            ]
        },
        {
            id: "anggota",
            name: "Anggota",
            shortName: "Anggota",
            icon: "users",
            color: "#334155",
            colorGradient: "linear-gradient(135deg, #334155, #1e293b)",
            coordinator: "Bima Pratama Putra",
            memberCount: 28,
            description: "Seluruh personil aktif mahasiswa STIKES Semarang yang berkarya, mengikuti diklat, serta berkontribusi nyata dalam berbagai program kerja dan kepanitiaan event UKM IPTEK.",
            programs: [
                "Partisipasi Aktif dalam Pelatihan Instrumentasi & Riset Elektromedika",
                "Keterlibatan dalam Kepanitiaan Event & Proyek Inovasi UKM IPTEK",
                "Penerapan Etika Profesionalisme & Pengabdian kepada Masyarakat",
                "Pengembangan Potensi Diri & Kolaborasi Antar Anggota"
            ]
        }
    ],

    articles: []
};
