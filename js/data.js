// ============================================================================
// KONFIGURASI GOOGLE SHEETS (SISTEM SUNTING BLOG OTOMATIS Tanpa Ribet)
// ============================================================================
// Cara Pakai untuk Pengurus UKM:
// 1. Buat tabel di Google Sheets dengan kolom pada Baris 1: 
//    judul | kategori | penulis | tanggal | foto | ringkasan | isi | link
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
        pembina: "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1200&q=80",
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

    // D. FOTO LOGO KABINET PANACEA
    kabinet: "img/logo.jpg",

    // E. FOTO DEFAULT CADANGAN (Jika ada link foto artikel yang rusak/kosong)
    defaultImage: "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80"
};

const UKM_DATA = {
    fotoWebsite: FOTO_WEBSITE,
    organization: {
        name: "UKM IPTEK STIKES Semarang",
        fullName: "Unit Kegiatan Mahasiswa Ilmu Pengetahuan dan Teknologi Sekolah Tinggi Ilmu Kesehatan Semarang",
        founded: "28 April 2019",
        campus: "Sekolah Tinggi Ilmu Kesehatan Semarang",
        status: "UKM IPTEK STIKES Semarang adalah Organisasi minat dan bakat mahasiswa di bidang Ilmu Pengetahuan dan Teknologi yang bersifat kekeluargaan dan profesional, dalam upaya membina dan mengembangkan bakat kemampuan serta kesejahteraan anggota.",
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
        ]
    },

    lambang: [
        "Simbol atom melambangkan ilmu pengetahuan dan teknologi yang akan terus berkembang seiring dengan berjalannya waktu.",
        "Ular dan tongkat (Rod of Asclepius) melambangkan alat kesehatan yang artinya berfokus untuk meningkatkan kompetensi mahasiswa elektromedik.",
        "Warna merah melambangkan sikap semangat dan berani dalam bertindak serta mengambil suatu keputusan.",
        "Warna hitam melambangkan kekuatan dan kekompakan dalam memajukan UKM IPTEK."
    ],

    kabinet: {
        name: "Kabinet Panacea",
        periode: "Periode 2025-2026",
        logo: FOTO_WEBSITE.kabinet || "img/logo.jpg",
        description: "Panacea (dari bahasa Yunani: Panakeia) bermakna penawar atau solusi komprehensif untuk segala tantangan dan permasalahan. Sebagai organisasi kemahasiswaan di bidang Ilmu Pengetahuan dan Teknologi Sekolah Tinggi Ilmu Kesehatan Semarang, Kabinet Panacea berkomitmen menjadi wadah solutif, inovatif, dan harmonis yang mampu menjawab dinamika serta kebutuhan pengembangan kompetensi medis dan elektromedika bagi seluruh anggota.",
        artiLogo: [
            {
                title: "Tulisan & Tipografi \"KABINET PANACEA\"",
                description: "Garis tipografi sans-serif yang bersih, kokoh, dan berkarakter tegas di bawah siluet melambangkan kepemimpinan kabinet yang berpendirian ilmiah, terstruktur, dan berwibawa. Tulisan ini mencerminkan komitmen pengurus yang senantiasa profesional dan solutif dalam menjawab setiap dinamika organisasi serta pengembangan teknologi kesehatan."
            },
            {
                title: "Palet Warna Monokrom & Slate",
                description: "Penggunaan garis line-art monokrom dan nuansa abu-abu elegan (slate) melambangkan profesionalisme, ketajaman rasionalitas ilmiah, kenetralan yang adil, serta kebersihan moral etika medis. Warna ini menegaskan kedewasaan dalam berpikir dan bertindak di lingkungan STIKES Semarang."
            },
            {
                title: "Siluet Dewi Panacea (Sang Penyembuh)",
                description: "Merepresentasikan sosok Dewi Panacea dari mitologi Yunani kuno sebagai simbol universal remedy (penawar segala duka dan tantangan). Garis ilustrasi yang anggun dan tenang mencerminkan ketulusan empati, keanggunan akal budi, serta komitmen mahasiswa kesehatan untuk menjadi solusi nyata yang membawa kesejahteraan."
            },
            {
                title: "Cawan & Tanaman Herbal (Tangan Kanan)",
                description: "Cawan berisi tanaman dan dahan herbal di tangan kanan Dewi Panacea melambangkan keilmuan farmakologi, terapi medis alami, dan keperawatan. Ini mencerminkan riset ilmiah, inovasi berkelanjutan, serta kepedulian terhadap penyembuhan yang menyeluruh dan humanis."
            },
            {
                title: "Tongkat & Ular Asclepius (Tangan Kiri)",
                description: "Tongkat keabadian yang dililit ular (Rod of Asclepius) adalah lambang universal kedokteran dan ilmu kesehatan medis. Bersanding di tangan kiri, atribut ini melambangkan keteguhan memegang standar keilmuan medis, transformasi bio-teknologi/elektromedika, serta kewaspadaan etis dalam menjaga keselamatan manusia."
            }
        ]
    },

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
        { id: "pembina", name: "Pembina & Pelindung Organisasi" },
        { id: "inti", name: "Pengurus Inti Organisasi" },
        { id: "operasional", name: "Divisi Operasional" },
        { id: "kominfo", name: "Divisi Komunikasi & Informasi" },
        { id: "perlengkapan", name: "Divisi Perlengkapan" },
        { id: "humas", name: "Divisi Humas" },
        { id: "anggota", name: "Anggota" }
    ],

    articles: []
};
