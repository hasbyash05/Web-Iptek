<?php
session_start();

// ============================================================================
// KONFIGURASI LOGIN ADMIN
// ============================================================================
$ADMIN_PASSWORD = 'iptekjaya';
// ============================================================================

// Handle Logout
if (isset($_GET['logout'])) {
    session_destroy();
    header("Location: admin.php");
    exit;
}

// Handle Login
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'login') {
    if ($_POST['password'] === $ADMIN_PASSWORD) {
        $_SESSION['logged_in'] = true;
        header("Location: admin.php");
        exit;
    } else {
        $login_error = "Password salah!";
    }
}

// Handle Save Data (AJAX POST)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'save') {
    header('Content-Type: application/json');
    if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
        echo json_encode(["status" => "error", "message" => "Sesi habis, silakan login ulang."]);
        exit;
    }
    $js_content = $_POST['js_content'] ?? '';
    if (empty($js_content)) {
        echo json_encode(["status" => "error", "message" => "Data kosong!"]);
        exit;
    }
    $file_path = __DIR__ . '/js/data.js';
    $result = file_put_contents($file_path, $js_content);
    if ($result !== false) {
        echo json_encode(["status" => "success", "message" => "Website langsung diperbarui!"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Gagal menyimpan file. Pastikan folder 'js' memiliki izin tulis."]);
    }
    exit;
}

$is_logged_in = isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true;
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard Admin - UKM IPTEK</title>
    
    <!-- FontAwesome & Google Fonts -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    
    <!-- GAYA UTAMA WEBSITE AGAR TAMPILAN SAMA PERSIS -->
    <link rel="stylesheet" href="css/style.css">
    
    <?php if ($is_logged_in): ?>
    <script src="js/data.js?v=<?php echo time(); ?>"></script>
    <script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"></script>
    <?php endif; ?>

    <style>
        /* Menggunakan style website utama dan menambahkan spesifik form admin */
        .admin-container { max-width: 1100px; margin: 0 auto; padding: 2rem 1.5rem; }
        .admin-box { background: var(--bg-card); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); padding: 2.5rem; margin-bottom: 2.5rem; border: 1px solid var(--border-color); }
        
        .tabs-admin { display: flex; gap: 0.5rem; margin-bottom: 2rem; border-bottom: 2px solid var(--border-color); overflow-x: auto; padding-bottom: 0.5rem; }
        .tab-admin { padding: 0.75rem 1rem; cursor: pointer; font-weight: 600; color: var(--text-muted); border-bottom: 3px solid transparent; margin-bottom: -2px; transition: all 0.2s ease; white-space: nowrap; font-size: 0.95rem; font-family: 'Outfit', sans-serif; }
        .tab-admin:hover { color: var(--accent-primary); }
        .tab-admin.active { color: var(--accent-primary); border-bottom-color: var(--accent-primary); }
        
        .form-group { margin-bottom: 1.5rem; text-align: left; }
        .form-group label { display: block; font-weight: 600; margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--text-primary); }
        .form-group input, .form-group textarea, .form-group select { width: 100%; padding: 0.75rem 1rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); font-family: inherit; font-size: 0.95rem; background-color: var(--bg-primary); color: var(--text-primary); transition: border-color 0.2s; }
        .form-group input:focus, .form-group textarea:focus, .form-group select:focus { outline: none; border-color: var(--accent-primary); background-color: var(--bg-card); }
        
        .row-admin { display: flex; gap: 1.5rem; flex-wrap: wrap; }
        .col-admin { flex: 1; min-width: 250px; }
        
        .btn-admin { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.75rem 1.5rem; border: none; border-radius: var(--radius-sm); font-weight: 600; cursor: pointer; transition: 0.2s; font-size: 0.95rem; font-family: 'Outfit', sans-serif; }
        .btn-admin-primary { background-color: var(--accent-primary); color: white; }
        .btn-admin-primary:hover { opacity: 0.9; }
        .btn-admin-danger { background-color: #ef4444; color: white; padding: 0.5rem 1rem; }
        .btn-admin-success { background-color: #10b981; color: white; }
        
        .member-card-admin { border: 1px solid var(--border-color); padding: 1.5rem; border-radius: var(--radius-md); margin-bottom: 1rem; background: var(--bg-primary); transition: 0.2s; }
        .member-card-admin:hover { border-color: var(--accent-primary); }
        
        .section-title-admin { font-family: 'Outfit', sans-serif; font-size: 1.3rem; margin-bottom: 1.2rem; color: var(--text-primary); border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; text-align: left; font-weight: 700; }
        
        .download-box { position: fixed; bottom: 0; left: 0; width: 100%; background: var(--bg-card); border-top: 1px solid var(--border-color); padding: 1.2rem; text-align: center; box-shadow: 0 -4px 15px rgba(0, 0, 0, 0.05); z-index: 100; }
        .padding-bottom-spacer { height: 120px; }
        
        /* Loading Overlay */
        .loading-overlay { position: fixed; top:0; left:0; width:100%; height:100%; background: var(--bg-primary); z-index: 9999; display: flex; flex-direction: column; justify-content: center; align-items: center; visibility: hidden; opacity: 0; transition: opacity 0.2s; }
        .loading-overlay.show { visibility: visible; opacity: 0.95; }
        .spinner { border: 4px solid var(--border-color); border-top: 4px solid var(--accent-primary); border-radius: 50%; width: 50px; height: 50px; animation: spin 1s linear infinite; margin-bottom: 1.5rem; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        
        /* Login Wrapper */
        .login-wrapper { display: flex; align-items: center; justify-content: center; min-height: 80vh; padding: 2rem 1rem; }
        .login-box { max-width: 450px; width: 100%; background: var(--bg-card); padding: 3rem 2.5rem; border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); text-align: center; border: 1px solid var(--border-color); }
    </style>
</head>
<body style="background: var(--bg-primary);">
    
    <!-- HEADER NAVBAR PERSIS SEPERTI INDEX.HTML -->
    <header>
        <nav class="navbar scrolled" style="box-shadow: var(--shadow-sm);">
            <div class="nav-brand" style="cursor: default;">
                <div class="brand-icon">
                    <img src="img/logo.jpg" alt="Logo UKM IPTEK" class="brand-logo-img">
                </div>
                <div class="brand-divider"></div>
                <div class="brand-text">
                    <div class="brand-title">UNIT KEGIATAN MAHASISWA</div>
                    <div class="brand-subtitle">ILMU PENGETAHUAN DAN TEKNOLOGI</div>
                </div>
            </div>

            <ul class="nav-menu" style="display:flex;">
                <li class="nav-item">
                    <a href="index.html" class="nav-link"><i class="fa-solid fa-arrow-left"></i> Lihat Website</a>
                </li>
                <?php if ($is_logged_in): ?>
                <li class="nav-item">
                    <a href="?logout=true" class="nav-link" style="color: #ef4444;"><i class="fa-solid fa-right-from-bracket"></i> Logout</a>
                </li>
                <?php endif; ?>
            </ul>
        </nav>
    </header>

    <main id="main-content" style="padding-top: 5rem;">
        
        <?php if (!$is_logged_in): ?>
        <!-- ================== LOGIN SCREEN ================== -->
        <div class="login-wrapper">
            <div class="login-box">
                <i class="fa-solid fa-shield-halved" style="font-size: 3.5rem; color: var(--accent-primary); margin-bottom: 1.5rem;"></i>
                <h2 style="font-family: 'Outfit', sans-serif; margin-bottom: 0.5rem; font-size: 1.8rem; color: var(--text-primary);">Akses Terbatas</h2>
                <p style="color: var(--text-secondary); margin-bottom: 2rem; line-height: 1.6;">Silakan masukkan kata sandi Anda untuk mulai mengelola konten website.</p>
                
                <?php if (isset($login_error)): ?>
                    <div style="color: #ef4444; font-size: 0.9rem; margin-bottom: 1rem; background: #fef2f2; padding: 0.75rem; border-radius: 4px; border: 1px solid #fecaca;"><i class="fa-solid fa-circle-exclamation"></i> <?php echo htmlspecialchars($login_error); ?></div>
                <?php endif; ?>
                
                <form method="POST" action="">
                    <input type="hidden" name="action" value="login">
                    <div class="form-group">
                        <input type="password" name="password" placeholder="Kata Sandi Admin..." required autofocus style="text-align: center; font-size: 1.1rem; letter-spacing: 2px;">
                    </div>
                    <button type="submit" class="btn-admin btn-admin-primary" style="width: 100%; font-size: 1.1rem; padding: 1rem;"><i class="fa-solid fa-right-to-bracket"></i> Masuk Dashboard</button>
                </form>
            </div>
        </div>
        <!-- ================================================= -->

        <?php else: ?>
        <!-- ================== ADMIN DASHBOARD ================== -->
        <div id="app">
            <!-- Loading Overlay -->
            <div class="loading-overlay" :class="{show: isSaving}">
                <div class="spinner"></div>
                <h3 style="font-family: 'Outfit', sans-serif; color: var(--text-primary); font-size: 1.5rem; margin-bottom: 0.5rem;">Menyimpan ke Server...</h3>
                <p style="color: var(--text-secondary);">Mohon tunggu sebentar, website sedang diperbarui.</p>
            </div>

            <div class="admin-container">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
                    <div>
                        <h1 style="font-family: 'Outfit', sans-serif; font-size: 2.2rem; font-weight: 800; color: var(--text-primary); margin-bottom: 0.25rem;">Live Editor</h1>
                        <p style="color: var(--text-muted); font-size: 1.05rem;">Atur semua konten yang tampil di website secara real-time.</p>
                    </div>
                </div>

                <div class="admin-box">
                    <div class="tabs-admin">
                        <div class="tab-admin" :class="{active: activeTab === 'profil'}" @click="activeTab = 'profil'"><i class="fa-solid fa-circle-info"></i> Tentang</div>
                        <div class="tab-admin" :class="{active: activeTab === 'departemen'}" @click="activeTab = 'departemen'"><i class="fa-solid fa-users-gear"></i> Departemen</div>
                        <div class="tab-admin" :class="{active: activeTab === 'articles'}" @click="activeTab = 'articles'"><i class="fa-solid fa-newspaper"></i> Artikel</div>
                    </div>

                    <!-- TAB: TENTANG (PROFIL) -->
                    <div v-show="activeTab === 'profil'">
                        <h3 class="section-title-admin">Informasi Organisasi</h3>
                        <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1.5rem;">Informasi dasar ini akan tampil di bagian samping (sidebar) halaman Latar Belakang.</p>
                        
                        <div class="row-admin">
                            <div class="col-admin">
                                <div class="form-group">
                                    <label>Nama Singkat Organisasi</label>
                                    <input v-model="data.organization.name" type="text" />
                                </div>
                            </div>
                            <div class="col-admin">
                                <div class="form-group">
                                    <label>Tahun Didirikan</label>
                                    <input v-model="data.organization.founded" type="text" />
                                </div>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>Nama Lengkap Organisasi</label>
                            <input v-model="data.organization.fullName" type="text" />
                        </div>
                        
                        <div class="form-group">
                            <label>Status Organisasi</label>
                            <textarea v-model="data.organization.status" rows="2"></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label>Nama Kampus</label>
                            <input v-model="data.organization.campus" type="text" />
                        </div>

                        <h3 class="section-title-admin" style="margin-top: 3rem;">Latar Belakang Pembentukan</h3>
                        <div class="form-group">
                            <label>Teks Pembukaan Profil (Mendukung paragraf jamak)</label>
                            <textarea v-model="data.organization.pembukaan" rows="8"></textarea>
                        </div>

                        <h3 class="section-title-admin" style="margin-top: 3rem;">Visi Organisasi</h3>
                        <div class="form-group">
                            <label>Teks Visi Utama</label>
                            <textarea v-model="data.visiMisi.visi" rows="3"></textarea>
                        </div>

                        <h3 class="section-title-admin" style="margin-top: 2rem;">Tujuan Organisasi (Misi)</h3>
                        <div v-for="(tujuan, index) in data.visiMisi.tujuan" :key="'tujuan-'+index" style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
                            <textarea v-model="data.visiMisi.tujuan[index]" rows="2" style="flex: 1;"></textarea>
                            <button class="btn-admin btn-admin-danger" @click="data.visiMisi.tujuan.splice(index, 1)"><i class="fa-solid fa-xmark"></i></button>
                        </div>
                        <button class="btn-admin btn-admin-success" @click="data.visiMisi.tujuan.push('')" style="padding: 0.5rem 1rem; font-size: 0.85rem;"><i class="fa-solid fa-plus"></i> Tambah Tujuan</button>
                        
                        <h3 class="section-title-admin" style="margin-top: 3rem;">Arti Lambang / Elemen Logo</h3>
                        <div v-for="(arti, index) in data.lambang" :key="'lambang-'+index" style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
                            <textarea v-model="data.lambang[index]" rows="2" style="flex: 1;"></textarea>
                            <button class="btn-admin btn-admin-danger" @click="data.lambang.splice(index, 1)"><i class="fa-solid fa-xmark"></i></button>
                        </div>
                        <button class="btn-admin btn-admin-success" @click="data.lambang.push('')" style="padding: 0.5rem 1rem; font-size: 0.85rem;"><i class="fa-solid fa-plus"></i> Tambah Poin Arti</button>
                    </div>

                    <!-- TAB: DEPARTEMEN -->
                    <div v-show="activeTab === 'departemen'">
                        <h3 class="section-title-admin">Foto Sampul Divisi (Departemen)</h3>
                        <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1.5rem;">Foto-foto lebar ini akan menghiasi halaman profil masing-masing departemen.</p>
                        
                        <div class="row-admin">
                            <div class="col-admin">
                                <div class="form-group">
                                    <label>Cover Pengurus Inti (Ketua & Wakil)</label>
                                    <input v-model="foto.departemen.ketuaWakil">
                                </div>
                            </div>
                            <div class="col-admin">
                                <div class="form-group">
                                    <label>Cover Sekretaris</label>
                                    <input v-model="foto.departemen.sekretaris">
                                </div>
                            </div>
                            <div class="col-admin">
                                <div class="form-group">
                                    <label>Cover Bendahara</label>
                                    <input v-model="foto.departemen.bendahara">
                                </div>
                            </div>
                        </div>
                        
                        <div class="row-admin">
                            <div class="col-admin">
                                <div class="form-group">
                                    <label>Cover Divisi Operasional</label>
                                    <input v-model="foto.departemen.operasional">
                                </div>
                            </div>
                            <div class="col-admin">
                                <div class="form-group">
                                    <label>Cover Divisi Kominfo</label>
                                    <input v-model="foto.departemen.kominfo">
                                </div>
                            </div>
                        </div>
                        
                        <div class="row-admin">
                            <div class="col-admin">
                                <div class="form-group">
                                    <label>Cover Divisi Perlengkapan</label>
                                    <input v-model="foto.departemen.perlengkapan">
                                </div>
                            </div>
                            <div class="col-admin">
                                <div class="form-group">
                                    <label>Cover Divisi Humas</label>
                                    <input v-model="foto.departemen.humas">
                                </div>
                            </div>
                            <div class="col-admin">
                                <div class="form-group">
                                    <label>Cover Anggota Biasa</label>
                                    <input v-model="foto.departemen.anggota">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB: ARTIKEL -->
                    <div v-show="activeTab === 'articles'">
                        <h3 class="section-title-admin">Pengaturan Sistem Berita / Artikel</h3>
                        <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1.5rem;">Artikel website terhubung langsung dengan Google Sheets. Masukkan link publikasi CSV dari Google Sheets Anda di sini.</p>
                        <div class="form-group">
                            <label>URL Publish to CSV Google Sheets</label>
                            <input v-model="googleUrl" type="text" placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv" />
                        </div>
                    </div>

                </div>

                <div class="padding-bottom-spacer"></div>

                <!-- Floating Save Button -->
                <div class="download-box">
                    <button class="btn-admin btn-admin-primary" style="font-size: 1.15rem; padding: 1rem 2.5rem; box-shadow: 0 4px 15px rgba(37,99,235,0.4); text-transform: uppercase; letter-spacing: 1px;" @click="saveToServer" :disabled="isSaving">
                        <i class="fa-solid fa-cloud-arrow-up"></i> Simpan ke Website Utama
                    </button>
                    <p style="margin-top: 0.75rem; font-size: 0.85rem; color: var(--text-muted);">
                        Perubahan akan langsung tayang secara *real-time* di ukmiptek.org
                    </p>
                </div>
            </div>
        </div>
        <!-- ===================================================== -->

        <script>
            const { createApp, ref } = Vue;

            createApp({
                setup() {
                    const activeTab = ref('profil');
                    const isSaving = ref(false);
                    
                    const googleUrl = ref(typeof GOOGLE_SHEETS_CSV_URL !== 'undefined' ? GOOGLE_SHEETS_CSV_URL : '');
                    const foto = ref(FOTO_WEBSITE);
                    const data = ref(UKM_DATA);

                    const saveToServer = async () => {
                        if (!confirm('Simpan semua perubahan ini secara publik ke website utama?')) return;
                        
                        isSaving.value = true;
                        
                        // Sync FOTO_WEBSITE to match the dynamic edits
                        if(data.value.heroSlides && data.value.heroSlides.length >= 3) {
                            foto.value.heroBanner[0] = data.value.heroSlides[0].image;
                            foto.value.heroBanner[1] = data.value.heroSlides[1].image;
                            foto.value.heroBanner[2] = data.value.heroSlides[2].image;
                        }
                        
                        // Reconstruct the full text of data.js
                        const jsContent = `// ============================================================================
// KONFIGURASI GOOGLE SHEETS (SISTEM SUNTING BLOG OTOMATIS Tanpa Ribet)
// ============================================================================
const GOOGLE_SHEETS_CSV_URL = ${JSON.stringify(googleUrl.value)};

// ============================================================================
// PUSAT PENGATURAN SEMUA FOTO WEBSITE
// ============================================================================
const FOTO_WEBSITE = ${JSON.stringify(foto.value, null, 4)};

// ============================================================================
// DATA UTAMA WEBSITE
// ============================================================================
const UKM_DATA = ${JSON.stringify(data.value, null, 4)};
`;
                        
                        try {
                            const formData = new URLSearchParams();
                            formData.append('action', 'save');
                            formData.append('js_content', jsContent);

                            const response = await fetch('admin.php', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                                body: formData.toString()
                            });
                            
                            const result = await response.json();
                            
                            if (result.status === 'success') {
                                alert('✅ BERHASIL: ' + result.message);
                            } else {
                                alert('❌ GAGAL: ' + result.message);
                            }
                        } catch (error) {
                            alert('⚠️ Terjadi kesalahan jaringan saat menghubungi server. Pastikan internet Anda aktif.');
                            console.error(error);
                        } finally {
                            isSaving.value = false;
                        }
                    };

                    return { 
                        activeTab, 
                        isSaving,
                        googleUrl, 
                        foto, 
                        data, 
                        saveToServer 
                    };
                }
            }).mount('#app');
        </script>
        <?php endif; ?>
    </main>

    <!-- FOOTER NAVBAR PERSIS SEPERTI INDEX.HTML -->
    <footer>
        <div class="footer-container" style="padding: 4rem 1.5rem; background: var(--bg-secondary); border-top: 1px solid var(--border-color);">
            <div style="max-width: 1200px; margin: 0 auto; text-align: center;">
                <div class="footer-brand" style="justify-content: center; margin-bottom: 1rem;">
                    <img src="img/logo.jpg" alt="Logo UKM IPTEK" class="footer-logo-img" style="width: 40px; height: 40px; border-radius: 50%;">
                    <span style="font-family: 'Outfit', sans-serif; font-size: 1.2rem; font-weight: 700; color: var(--text-primary); margin-left: 0.75rem;">UKM IPTEK STIKES SEMARANG</span>
                </div>
                <div class="footer-copyright" style="font-size: 0.9rem; color: var(--text-muted);">
                    &copy; 2025 - 2026 Portal Administrator UKM IPTEK STIKES Semarang. All Rights Reserved.
                </div>
            </div>
        </div>
    </footer>

</body>
</html>
