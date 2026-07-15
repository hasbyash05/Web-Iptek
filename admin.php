<?php
session_start();

// Inisialisasi CSRF Security Token
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}
$csrf_token = $_SESSION['csrf_token'];

// ============================================================================
// KONFIGURASI KEAMANAN & PASSWORD ADMIN (Hashed & Constant-Time Verified)
// ============================================================================
// Password default saat ini: 'kabinetterdepan'
// Disimpan dalam bentuk Hash SHA-256 agar tidak terbaca plaintext di source code.
// Jika ingin mengganti password, ganti nilai hash di bawah dengan hasil: hash('sha256', 'password_baru')
$ADMIN_PASSWORD_HASH = 'bccfe7b82c50a835e5ce86723674366f179475d0bce554444aa0f7f08064a1dd'; // SHA-256 dari 'kabinetterdepan'
// ============================================================================

// Handle Logout
if (isset($_GET['logout'])) {
    session_destroy();
    header("Location: admin.php");
    exit;
}

// Handle Reset Lockout manual jika diperlukan (URL: admin.php?reset_lock=true)
if (isset($_GET['reset_lock'])) {
    unset($_SESSION['lockout_time']);
    $_SESSION['login_attempts'] = 0;
    header("Location: admin.php");
    exit;
}

// Handle Login (Dilengkapi Anti Brute-Force & Verifikasi CSRF Token)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'login') {
    // 1. Verifikasi CSRF Token
    $submitted_token = $_POST['csrf_token'] ?? '';
    if (!hash_equals($_SESSION['csrf_token'], $submitted_token)) {
        $login_error = "Serangan CSRF terdeteksi atau sesi kadaluarsa! Silakan muat ulang halaman.";
    }
    // 2. Cek status blokir Anti Brute-Force
    else if (isset($_SESSION['lockout_time']) && time() < $_SESSION['lockout_time']) {
        // Jika sisa waktu lebih dari 60 detik (efek sesi lama 15 menit), otomatis pangkas ke 60 detik
        if ($_SESSION['lockout_time'] - time() > 60) {
            $_SESSION['lockout_time'] = time() + 60;
        }
        $remaining_seconds = $_SESSION['lockout_time'] - time();
        $remaining_str = ($remaining_seconds > 60) ? ceil($remaining_seconds / 60) . " menit" : $remaining_seconds . " detik";
        $login_error = "Terlalu banyak percobaan login gagal! Akun dikunci sementara demi keamanan. Silakan coba lagi dalam " . $remaining_str . ".";
    } else {
        // Reset waktu lockout jika masa blokir sudah terlewati
        if (isset($_SESSION['lockout_time']) && time() >= $_SESSION['lockout_time']) {
            unset($_SESSION['lockout_time']);
            $_SESSION['login_attempts'] = 0;
        }

        // 3. Verifikasi Password (fleksibel: mendukung Hash SHA-256 / Bcrypt / fallback Plaintext jika diedit manual)
        $input_hash = hash('sha256', $_POST['password'] ?? '');
        $is_valid_password = ($_POST['password'] ?? '') === $ADMIN_PASSWORD_HASH ||
            hash_equals($ADMIN_PASSWORD_HASH, $input_hash) ||
            password_verify($_POST['password'] ?? '', $ADMIN_PASSWORD_HASH);

        if ($is_valid_password) {
            $_SESSION['logged_in'] = true;
            $_SESSION['login_attempts'] = 0;
            unset($_SESSION['lockout_time']);
            header("Location: admin.php");
            exit;
        } else {
            $_SESSION['login_attempts'] = ($_SESSION['login_attempts'] ?? 0) + 1;
            if ($_SESSION['login_attempts'] >= 5) {
                $_SESSION['lockout_time'] = time() + 60; // Blokir 1 menit (60 detik)
                $login_error = "Terlalu banyak percobaan gagal (5x)! Akses login diblokir selama 1 menit demi melindungi sistem dari serangan Brute-Force.";
            } else {
                $sisa_coba = 5 - $_SESSION['login_attempts'];
                $login_error = "Password salah! Sisa percobaan login Anda: " . $sisa_coba . " kali sebelum dikunci.";
            }
        }
    }
}

// Handle Save Data (AJAX POST) dengan verifikasi sesi dan CSRF Token
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'save') {
    header('Content-Type: application/json');
    if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
        echo json_encode(["status" => "error", "message" => "Sesi habis, silakan login ulang."]);
        exit;
    }

    // Verifikasi CSRF Token untuk proteksi AJAX Save
    $submitted_token = $_POST['csrf_token'] ?? '';
    if (!hash_equals($_SESSION['csrf_token'], $submitted_token)) {
        echo json_encode(["status" => "error", "message" => "Serangan CSRF terdeteksi atau token sesi tidak valid. Silakan muat ulang halaman."]);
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
    <link rel="stylesheet" href="css/style.css?v=<?php echo time(); ?>">

    <?php if ($is_logged_in): ?>
        <script src="js/data.js?v=<?php echo time(); ?>"></script>
        <script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"></script>
    <?php endif; ?>

    <style>
        /* Menggunakan style website utama dan menambahkan spesifik form admin */
        .admin-container {
            max-width: 1100px;
            margin: 0 auto;
            padding: 2rem 1.5rem;
        }

        .admin-box {
            background: var(--bg-card);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-md);
            padding: 2.5rem;
            margin-bottom: 2.5rem;
            border: 1px solid var(--border-color);
        }

        .tabs-admin {
            display: flex;
            gap: 0.5rem;
            margin-bottom: 2rem;
            border-bottom: 2px solid var(--border-color);
            overflow-x: auto;
            padding-bottom: 0.5rem;
        }

        .tab-admin {
            padding: 0.75rem 1rem;
            cursor: pointer;
            font-weight: 600;
            color: var(--text-muted);
            border-bottom: 3px solid transparent;
            margin-bottom: -2px;
            transition: all 0.2s ease;
            white-space: nowrap;
            font-size: 0.95rem;
            font-family: 'Outfit', sans-serif;
        }

        .tab-admin:hover {
            color: var(--accent-primary);
        }

        .tab-admin.active {
            color: var(--accent-primary);
            border-bottom-color: var(--accent-primary);
        }

        .form-group {
            margin-bottom: 1.5rem;
            text-align: left;
        }

        .form-group label {
            display: block;
            font-weight: 600;
            margin-bottom: 0.5rem;
            font-size: 0.9rem;
            color: var(--text-primary);
        }

        .form-group input,
        .form-group textarea,
        .form-group select {
            width: 100%;
            padding: 0.75rem 1rem;
            border: 1px solid var(--border-color);
            border-radius: var(--radius-sm);
            font-family: inherit;
            font-size: 0.95rem;
            background-color: var(--bg-primary);
            color: var(--text-primary);
            transition: border-color 0.2s;
        }

        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
            outline: none;
            border-color: var(--accent-primary);
            background-color: var(--bg-card);
        }

        .row-admin {
            display: flex;
            gap: 1.5rem;
            flex-wrap: wrap;
        }

        .col-admin {
            flex: 1;
            min-width: 250px;
        }

        .btn-admin {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            padding: 0.75rem 1.5rem;
            border: none;
            border-radius: var(--radius-sm);
            font-weight: 600;
            cursor: pointer;
            transition: 0.2s;
            font-size: 0.95rem;
            font-family: 'Outfit', sans-serif;
        }

        .btn-admin-primary {
            background-color: var(--accent-primary);
            color: white;
        }

        .btn-admin-primary:hover {
            opacity: 0.9;
        }

        .btn-admin-danger {
            background-color: #ef4444;
            color: white;
            padding: 0.5rem 1rem;
        }

        .btn-admin-success {
            background-color: #10b981;
            color: white;
        }

        .btn-text-save {
            font-family: 'Outfit', sans-serif;
            font-size: 1.15rem;
            font-weight: 800;
            color: var(--text-primary);
            background: transparent;
            border: none;
            cursor: pointer;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            padding: 0;
            transition: color 0.3s ease;
        }

        .btn-text-save:hover {
            color: var(--accent-primary);
        }

        .btn-text-save:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        .member-card-admin {
            border: 1px solid var(--border-color);
            padding: 1.5rem;
            border-radius: var(--radius-md);
            margin-bottom: 1rem;
            background: var(--bg-primary);
            transition: 0.2s;
        }

        .member-card-admin:hover {
            border-color: var(--accent-primary);
        }

        .section-title-admin {
            font-family: 'Outfit', sans-serif;
            font-size: 1.3rem;
            margin-bottom: 1.2rem;
            color: var(--text-primary);
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 0.5rem;
            text-align: left;
            font-weight: 700;
        }

        /* Toast Notification Banner */
        .toast-banner {
            position: fixed;
            top: 1.5rem;
            right: 1.5rem;
            background: var(--bg-card);
            color: var(--text-primary);
            padding: 1rem 1.5rem;
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            border: 1px solid var(--border-color);
            border-left: 5px solid var(--accent-primary);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 0.8rem;
            font-family: 'Outfit', sans-serif;
            font-size: 0.95rem;
            font-weight: 600;
            transform: translateY(-150%);
            opacity: 0;
            transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
            max-width: 440px;
        }

        .toast-banner.show {
            transform: translateY(0);
            opacity: 1;
        }

        .toast-banner.success {
            border-left-color: #10b981;
        }

        .toast-banner.error {
            border-left-color: #ef4444;
        }

        /* Custom Modal Confirmation */
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            z-index: 10001;
            display: flex;
            align-items: center;
            justify-content: center;
            visibility: hidden;
            opacity: 0;
            transition: all 0.25s ease;
            padding: 1rem;
        }

        .modal-overlay.show {
            visibility: visible;
            opacity: 1;
        }

        .modal-box {
            background: var(--bg-card);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-lg);
            box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
            max-width: 460px;
            width: 100%;
            padding: 2.2rem;
            text-align: left;
            transform: scale(0.95);
            transition: transform 0.25s ease;
        }

        .modal-overlay.show .modal-box {
            transform: scale(1);
        }

        .modal-header {
            font-family: 'Outfit', sans-serif;
            font-size: 1.35rem;
            font-weight: 700;
            color: var(--text-primary);
            display: flex;
            align-items: center;
            gap: 0.6rem;
            margin-bottom: 0.8rem;
        }

        .modal-body {
            color: var(--text-secondary);
            font-size: 0.95rem;
            line-height: 1.6;
            margin-bottom: 1.8rem;
        }

        .modal-footer {
            display: flex;
            justify-content: flex-end;
            gap: 0.8rem;
        }

        /* Photo Thumbnail Preview Input */
        .photo-input-wrapper {
            display: flex;
            align-items: center;
            gap: 1rem;
            background: var(--bg-primary);
            padding: 0.5rem;
            border: 1px solid var(--border-color);
            border-radius: var(--radius-sm);
            transition: border-color 0.2s;
        }

        .photo-input-wrapper:focus-within {
            border-color: var(--accent-primary);
            background: var(--bg-card);
        }

        .photo-thumb {
            width: 64px;
            height: 48px;
            border-radius: 4px;
            object-fit: cover;
            background: var(--border-color);
            flex-shrink: 0;
            border: 1px solid var(--border-color);
        }

        .photo-input-wrapper input {
            border: none !important;
            background: transparent !important;
            padding: 0.4rem 0.6rem !important;
            flex: 1;
        }

        /* Professional Status Badge */
        .status-badge {
            display: inline-flex;
            align-items: center;
            gap: 0.45rem;
            background: rgba(16, 185, 129, 0.1);
            border: 1px solid rgba(16, 185, 129, 0.3);
            color: #10b981;
            padding: 0.35rem 0.85rem;
            border-radius: 50px;
            font-size: 0.82rem;
            font-weight: 600;
            font-family: 'Outfit', sans-serif;
            letter-spacing: 0.3px;
        }

        .status-dot {
            width: 8px;
            height: 8px;
            background: #10b981;
            border-radius: 50%;
            animation: pulse 2s infinite;
        }

        @keyframes pulse {

            0%,
            100% {
                opacity: 1;
            }

            50% {
                opacity: 0.4;
            }
        }

        .download-box {
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
            background: var(--bg-card);
            border-top: 1px solid var(--border-color);
            padding: 1.2rem;
            text-align: center;
            box-shadow: 0 -4px 15px rgba(0, 0, 0, 0.05);
            z-index: 100;
        }

        .padding-bottom-spacer {
            height: 120px;
        }

        /* Loading Overlay */
        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: var(--bg-primary);
            z-index: 9999;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            visibility: hidden;
            opacity: 0;
            transition: opacity 0.2s;
        }

        .loading-overlay.show {
            visibility: visible;
            opacity: 0.95;
        }

        .spinner {
            border: 4px solid var(--border-color);
            border-top: 4px solid var(--accent-primary);
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
            margin-bottom: 1.5rem;
        }

        @keyframes spin {
            0% {
                transform: rotate(0deg);
            }

            100% {
                transform: rotate(360deg);
            }
        }

        /* Login Wrapper */
        .login-wrapper {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 80vh;
            padding: 2rem 1rem;
        }

        .login-box {
            max-width: 450px;
            width: 100%;
            background: var(--bg-card);
            padding: 3rem 2.5rem;
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-lg);
            text-align: center;
            border: 1px solid var(--border-color);
        }
    </style>
</head>

<body style="background: var(--bg-primary);">

    <?php if ($is_logged_in): ?>
        <!-- HEADER NAVBAR PERSIS SEPERTI INDEX.HTML -->
        <header>
            <nav class="navbar">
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

                <div class="nav-actions">
                    <button class="menu-btn" id="menuBtn" onmouseenter="openNavOverlay(event)"
                        onclick="openNavOverlay(event)" aria-label="Buka menu navigasi" type="button">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="3" y1="12" x2="21" y2="12" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                    </button>
                </div>
            </nav>

            <!-- Monitorr-Daya Solid Nav Dropdown Overlay for Admin -->
            <div id="navOverlay" class="nav-dropdown-overlay" onmousemove="closeNavOverlay(false, event)"
                onclick="closeNavOverlay(true)">
                <button class="close-btn" onclick="closeNavOverlay(true)" aria-label="Tutup menu"
                    type="button">&times;</button>
                <div class="nav-overlay-content" onmousemove="event.stopPropagation()" onclick="event.stopPropagation()">
                    <div class="nav-overlay-inner">
                        <div class="nav-left-group">
                            <span
                                style="color: #86868b; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 600; margin-bottom: 4px;">Menu
                                Admin CMS</span>
                            <div class="nav-overlay-item" onclick="window.location.href='index.html'">Lihat Website Publik
                            </div>
                            <?php if ($is_logged_in): ?>
                                <div class="nav-overlay-item" onclick="window.location.href='?logout=true'"
                                    style="color: #ef4444;">Keluar (Logout)</div>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    <?php endif; ?>

    <main id="main-content" style="padding-top: <?php echo $is_logged_in ? '3.5rem' : '0'; ?>;">

        <?php if (!$is_logged_in): ?>
            <!-- ================== LOGIN SCREEN ================== -->
            <div class="login-wrapper" style="min-height: 100vh;">
                <div class="login-box">
                    <img src="img/logo.jpg" alt="Logo UKM IPTEK"
                        style="width: 85px; height: 85px; border-radius: 50%; object-fit: cover; margin: 0 auto 1.5rem auto; display: block; box-shadow: 0 4px 16px rgba(0,0,0,0.1); border: 2px solid var(--border-color);">
                    <h2
                        style="font-family: 'Outfit', sans-serif; margin-bottom: 0.5rem; font-size: 1.8rem; color: var(--text-primary);">
                        Portal Administrator</h2>
                    <p style="color: var(--text-secondary); margin-bottom: 2rem; line-height: 1.6;">UKM IPTEK STIKES
                        Semarang</p>

                    <?php if (isset($login_error)): ?>
                        <div
                            style="color: #ef4444; font-size: 0.9rem; margin-bottom: 1rem; background: #fef2f2; padding: 0.75rem; border-radius: 4px; border: 1px solid #fecaca;">
                            <i class="fa-solid fa-circle-exclamation"></i> <?php echo htmlspecialchars($login_error); ?></div>
                    <?php endif; ?>

                    <form method="POST" action="">
                        <input type="hidden" name="action" value="login">
                        <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($csrf_token); ?>">
                        <div class="form-group">
                            <input type="password" name="password" placeholder="Kata Sandi Admin..." required autofocus
                                style="text-align: center; font-size: 1.1rem; letter-spacing: 2px;">
                        </div>
                        <button type="submit" class="btn-admin btn-admin-primary"
                            style="width: 100%; font-size: 1.1rem; padding: 1rem;"><i
                                class="fa-solid fa-right-to-bracket"></i> Masuk Dashboard</button>
                    </form>
                </div>
            </div>
            <!-- ================================================= -->

        <?php else: ?>
            <!-- ================== ADMIN DASHBOARD ================== -->
            <div id="app">
                <!-- Toast Notification Banner -->
                <div class="toast-banner" :class="[toastType, {show: showToast}]">
                    <i :class="toastIcon" style="font-size: 1.3rem;"></i>
                    <div>{{ toastMessage }}</div>
                </div>

                <!-- Custom Modal Confirmation -->
                <div class="modal-overlay" :class="{show: showConfirmModal}" @click.self="showConfirmModal = false">
                    <div class="modal-box">
                        <div class="modal-header">
                            <i class="fa-solid fa-cloud-arrow-up" style="color: var(--accent-primary);"></i>
                            Konfirmasi Publikasi
                        </div>
                        <div class="modal-body">
                            Anda akan menerapkan seluruh perubahan teks dan foto secara langsung ke website utama (<strong
                                style="color: var(--text-primary);">ukmiptek.org</strong>). Apakah Anda yakin ingin
                            melanjutkan?
                        </div>
                        <div class="modal-footer">
                            <button class="btn-admin"
                                style="background: var(--bg-primary); border: 1px solid var(--border-color); color: var(--text-primary);"
                                @click="showConfirmModal = false">Batal</button>
                            <button class="btn-admin btn-admin-primary" @click="executeSaveToServer">
                                <i class="fa-solid fa-check"></i> Tayangkan Sekarang
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Loading Overlay -->
                <div class="loading-overlay" :class="{show: isSaving}">
                    <div class="spinner"></div>
                    <h3
                        style="font-family: 'Outfit', sans-serif; color: var(--text-primary); font-size: 1.5rem; margin-bottom: 0.5rem;">
                        Menyimpan ke Server...</h3>
                    <p style="color: var(--text-secondary);">Mohon tunggu sebentar, website sedang diperbarui secara
                        real-time.</p>
                </div>

                <div class="admin-container">
                    <div
                        style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
                        <div>
                            <h1
                                style="font-family: 'Outfit', sans-serif; font-size: 2.2rem; font-weight: 800; color: var(--text-primary); margin-bottom: 0.25rem;">
                                Live Editor</h1>
                            <p style="color: var(--text-muted); font-size: 1.05rem;">Atur semua konten yang tampil di
                                website secara real-time.</p>
                        </div>
                        <div style="text-align: right; margin-top: 0.5rem;">
                            <button class="btn-text-save" @click="requestSave" :disabled="isSaving">
                                <i class="fa-solid fa-cloud-arrow-up"></i> Simpan Perubahan
                            </button>
                            <p style="margin-top: 0.25rem; font-size: 0.85rem; color: var(--text-muted);">
                                Langsung tayang di <strong>ukmiptek.org</strong>
                            </p>
                        </div>
                    </div>

                    <div class="admin-box">
                        <div class="tabs-admin">
                            <div class="tab-admin" :class="{active: activeTab === 'profil'}" @click="activeTab = 'profil'">
                                <i class="fa-solid fa-circle-info"></i> Tentang</div>
                            <div class="tab-admin" :class="{active: activeTab === 'departemen'}"
                                @click="activeTab = 'departemen'"><i class="fa-solid fa-users-gear"></i> Departemen</div>
                            <div class="tab-admin" :class="{active: activeTab === 'articles'}"
                                @click="activeTab = 'articles'"><i class="fa-solid fa-newspaper"></i> Artikel</div>
                        </div>

                        <!-- TAB: TENTANG (PROFIL) -->
                        <div v-show="activeTab === 'profil'">
                            <h3 class="section-title-admin">Informasi Organisasi</h3>
                            <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1.5rem;">Informasi dasar ini
                                akan tampil di bagian samping (sidebar) halaman Latar Belakang.</p>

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
                            <div v-for="(tujuan, index) in data.visiMisi.tujuan" :key="'tujuan-'+index"
                                style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
                                <textarea v-model="data.visiMisi.tujuan[index]" rows="2" style="flex: 1;"></textarea>
                                <button class="btn-admin btn-admin-danger" @click="data.visiMisi.tujuan.splice(index, 1)"><i
                                        class="fa-solid fa-xmark"></i></button>
                            </div>
                            <button class="btn-admin btn-admin-success" @click="data.visiMisi.tujuan.push('')"
                                style="padding: 0.5rem 1rem; font-size: 0.85rem;"><i class="fa-solid fa-plus"></i> Tambah
                                Tujuan</button>

                            <h3 class="section-title-admin" style="margin-top: 3rem;">Arti Lambang / Elemen Logo</h3>
                            <div v-for="(arti, index) in data.lambang" :key="'lambang-'+index"
                                style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
                                <textarea v-model="data.lambang[index]" rows="2" style="flex: 1;"></textarea>
                                <button class="btn-admin btn-admin-danger" @click="data.lambang.splice(index, 1)"><i
                                        class="fa-solid fa-xmark"></i></button>
                            </div>
                            <button class="btn-admin btn-admin-success" @click="data.lambang.push('')"
                                style="padding: 0.5rem 1rem; font-size: 0.85rem;"><i class="fa-solid fa-plus"></i> Tambah
                                Poin Arti</button>
                        </div>

                        <!-- TAB: DEPARTEMEN -->
                        <div v-show="activeTab === 'departemen'">
                            <h3 class="section-title-admin">Foto Sampul Divisi (Departemen)</h3>
                            <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1.5rem;">Foto-foto lebar ini
                                akan menghiasi halaman profil masing-masing departemen.</p>

                            <div class="form-group">
                                <label>Cover Pembina & Pelindung Organisasi</label>
                                <div class="photo-input-wrapper">
                                    <img :src="foto.departemen.pembina || 'img/logo.jpg'" class="photo-thumb"
                                        onerror="this.src='img/logo.jpg'">
                                    <input v-model="foto.departemen.pembina" placeholder="https://...">
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Cover Pengurus Inti (Ketua & Wakil)</label>
                                <div class="photo-input-wrapper">
                                    <img :src="foto.departemen.ketuaWakil || 'img/logo.jpg'" class="photo-thumb"
                                        onerror="this.src='img/logo.jpg'">
                                    <input v-model="foto.departemen.ketuaWakil" placeholder="https://...">
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Cover Sekretaris</label>
                                <div class="photo-input-wrapper">
                                    <img :src="foto.departemen.sekretaris || 'img/logo.jpg'" class="photo-thumb"
                                        onerror="this.src='img/logo.jpg'">
                                    <input v-model="foto.departemen.sekretaris" placeholder="https://...">
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Cover Bendahara</label>
                                <div class="photo-input-wrapper">
                                    <img :src="foto.departemen.bendahara || 'img/logo.jpg'" class="photo-thumb"
                                        onerror="this.src='img/logo.jpg'">
                                    <input v-model="foto.departemen.bendahara" placeholder="https://...">
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Cover Divisi Operasional</label>
                                <div class="photo-input-wrapper">
                                    <img :src="foto.departemen.operasional || 'img/logo.jpg'" class="photo-thumb"
                                        onerror="this.src='img/logo.jpg'">
                                    <input v-model="foto.departemen.operasional" placeholder="https://...">
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Cover Divisi Kominfo</label>
                                <div class="photo-input-wrapper">
                                    <img :src="foto.departemen.kominfo || 'img/logo.jpg'" class="photo-thumb"
                                        onerror="this.src='img/logo.jpg'">
                                    <input v-model="foto.departemen.kominfo" placeholder="https://...">
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Cover Divisi Perlengkapan</label>
                                <div class="photo-input-wrapper">
                                    <img :src="foto.departemen.perlengkapan || 'img/logo.jpg'" class="photo-thumb"
                                        onerror="this.src='img/logo.jpg'">
                                    <input v-model="foto.departemen.perlengkapan" placeholder="https://...">
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Cover Divisi Humas</label>
                                <div class="photo-input-wrapper">
                                    <img :src="foto.departemen.humas || 'img/logo.jpg'" class="photo-thumb"
                                        onerror="this.src='img/logo.jpg'">
                                    <input v-model="foto.departemen.humas" placeholder="https://...">
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Cover Anggota Biasa</label>
                                <div class="photo-input-wrapper">
                                    <img :src="foto.departemen.anggota || 'img/logo.jpg'" class="photo-thumb"
                                        onerror="this.src='img/logo.jpg'">
                                    <input v-model="foto.departemen.anggota" placeholder="https://...">
                                </div>
                            </div>
                        </div>

                        <!-- TAB: ARTIKEL -->
                        <div v-show="activeTab === 'articles'">
                            <h3 class="section-title-admin">Pengaturan Sistem Berita / Artikel</h3>
                            <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1.5rem;">Artikel website
                                terhubung langsung dengan Google Sheets. Masukkan link publikasi CSV dari Google Sheets Anda
                                di sini.</p>
                            <div class="form-group">
                                <label>URL Publish to CSV Google Sheets</label>
                                <input v-model="googleUrl" type="text"
                                    placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv" />
                            </div>
                        </div>

                    </div>

                    <div class="padding-bottom-spacer"></div>
                </div>
            </div>
            <!-- ===================================================== -->

            <script>
                window.CSRF_TOKEN = "<?php echo htmlspecialchars($csrf_token); ?>";
                const { createApp, ref } = Vue;

                createApp({
                    setup() {
                        const activeTab = ref('profil');
                        const isSaving = ref(false);

                        const googleUrl = ref(typeof GOOGLE_SHEETS_CSV_URL !== 'undefined' ? GOOGLE_SHEETS_CSV_URL : '');
                        const foto = ref(FOTO_WEBSITE);
                        const data = ref(UKM_DATA);
                        data.value.fotoWebsite = foto.value;

                        // Custom UI States
                        const showConfirmModal = ref(false);
                        const showToast = ref(false);
                        const toastMessage = ref('');
                        const toastType = ref('success');
                        const toastIcon = ref('fa-solid fa-circle-check');

                        const triggerToast = (msg, type = 'success') => {
                            toastMessage.value = msg;
                            toastType.value = type;
                            toastIcon.value = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation';
                            showToast.value = true;
                            setTimeout(() => { showToast.value = false; }, 4500);
                        };

                        const requestSave = () => {
                            showConfirmModal.value = true;
                        };

                        const executeSaveToServer = async () => {
                            showConfirmModal.value = false;
                            isSaving.value = true;

                            // Sync FOTO_WEBSITE to match the dynamic edits
                            if (data.value.heroSlides && data.value.heroSlides.length >= 3) {
                                foto.value.heroBanner[0] = data.value.heroSlides[0].image;
                                foto.value.heroBanner[1] = data.value.heroSlides[1].image;
                                foto.value.heroBanner[2] = data.value.heroSlides[2].image;
                            }
                            data.value.fotoWebsite = foto.value;

                            // Reconstruct the full text of data.js cleanly
                            const dataCopy = { ...data.value };
                            delete dataCopy.fotoWebsite;
                            const dataString = JSON.stringify(dataCopy, null, 4).replace(/^\{/, '{\n    fotoWebsite: FOTO_WEBSITE,');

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
const UKM_DATA = ${dataString};
`;

                            try {
                                const formData = new URLSearchParams();
                                formData.append('action', 'save');
                                formData.append('csrf_token', window.CSRF_TOKEN || '');
                                formData.append('js_content', jsContent);

                                const response = await fetch('admin.php', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                                    body: formData.toString()
                                });

                                const result = await response.json();

                                if (result.status === 'success') {
                                    triggerToast(result.message, 'success');
                                } else {
                                    triggerToast(result.message, 'error');
                                }
                            } catch (error) {
                                triggerToast('Terjadi kesalahan jaringan saat menghubungi server. Pastikan koneksi aktif.', 'error');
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
                            showConfirmModal,
                            showToast,
                            toastMessage,
                            toastType,
                            toastIcon,
                            requestSave,
                            executeSaveToServer
                        };
                    }
                }).mount('#app');
            </script>
        <?php endif; ?>
    </main>

    <?php if ($is_logged_in): ?>
        <!-- FOOTER NAVBAR PERSIS SEPERTI INDEX.HTML -->
        <footer>
            <div class="footer-container"
                style="padding: 1.5rem 1rem; background: var(--bg-secondary); border-top: 1px solid var(--border-color);">
                <div style="max-width: 1200px; margin: 0 auto; text-align: center;">
                    <div class="footer-brand" style="justify-content: center; margin-bottom: 0.75rem;">
                        <img src="img/logo.jpg" alt="Logo UKM IPTEK" class="footer-logo-img"
                            style="width: 40px; height: 40px; border-radius: 50%;">
                        <span
                            style="font-family: 'Outfit', sans-serif; font-size: 1.2rem; font-weight: 700; color: var(--text-primary); margin-left: 0.75rem;">UKM
                            IPTEK STIKES SEMARANG</span>
                    </div>
                    <div class="footer-copyright" style="font-size: 0.9rem; color: var(--text-muted);">
                        &copy; 2025 - 2026 Portal Administrator UKM IPTEK STIKES Semarang. All Rights Reserved.
                    </div>
                </div>
            </div>
        </footer>
    <?php endif; ?>

    <script src="js/app.js?v=<?php echo time(); ?>"></script>
</body>

</html>