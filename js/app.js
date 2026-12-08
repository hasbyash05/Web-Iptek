// app.js - Logic & Interactivity for UKM IPTEK STIKES Semarang Website

function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

/* --- Helper: Otomatis Mengubah URL Foto (Termasuk Link Google Drive agar Tampil Tanpa Ribet) --- */
function resolveImageUrl(url) {
    const fallbackImg = (typeof UKM_DATA !== 'undefined' && UKM_DATA.fotoWebsite && UKM_DATA.fotoWebsite.defaultImage)
        ? UKM_DATA.fotoWebsite.defaultImage
        : 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80';

    if (!url || typeof url !== 'string' || url.trim() === '') {
        return fallbackImg;
    }

    let cleanUrl = url.trim();

    // Deteksi jika pengguna menempel link Google Drive biasa:
    const driveRegex = /(?:drive\.google\.com\/(?:file\/d\/|open\?id=|d\/)|docs\.google\.com\/file\/d\/)([a-zA-Z0-9_-]{25,})/;
    const match = cleanUrl.match(driveRegex);
    if (match && match[1]) {
        // Gunakan Google Drive Thumbnail API beresolusi tinggi agar tidak error 403
        return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1200`;
    }

    return cleanUrl;
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLenisSmoothScroll();
    applyLanguage(getCurrentLang());
    renderProfilData();
    renderDepartemen();
    renderArticles('all');
    renderHomeLatestArticles();
    initGoogleSheetsBlog();
    initModalEvents();
    initHeroImageSequence();
    initVariableFontCursorProximity();
    if (typeof initLambangAnatomy === 'function') initLambangAnatomy();
    if (typeof initKabinetShowcase === 'function') initKabinetShowcase();
    document.addEventListener('click', (e) => {
        const ctaBtn = e.target.closest('[data-cta]');
        if (ctaBtn) {
            const fn = ctaBtn.dataset.cta.replace(/^switchTab\s*\(\s*['"](.+)['"]\s*\)$/, '$1');
            if (fn && fn !== ctaBtn.dataset.cta) switchTab(fn);
        }
    });

    document.addEventListener('click', (e) => {
        const readBtn = e.target.closest('[data-article-id]');
        if (readBtn) openArticleModal(readBtn.dataset.articleId);
    });

    const initialTab = window.location.hash.replace('#', '') || 'home';
    if (['home', 'profil', 'departemen', 'articles', 'kontak'].includes(initialTab)) {
        switchTab(initialTab);
    }
    checkAndOpenDirectArticle();
});

/* --- 1. Theme Controller --- */
function initTheme() {
    document.documentElement.removeAttribute('data-theme');
    localStorage.removeItem('ukm_theme');
}

/* --- 1.5 Lenis Smooth Scroll Controller --- */
let lenisInstance = null;

function initLenisSmoothScroll() {
    if (typeof Lenis === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    lenisInstance = new Lenis({
        autoRaf: true,
        lerp: 0.1,
        smoothWheel: true,
        anchors: true
    });

    window.lenis = lenisInstance;

    lenisInstance.on('scroll', () => {
        if (heroSequenceState && heroSequenceState.isTracking && heroSequenceState.updateScrollTarget) {
            heroSequenceState.updateScrollTarget();
        }
    });
}

function smoothScrollToTop(immediate = false) {
    if (lenisInstance) {
        lenisInstance.resize();
        lenisInstance.scrollTo(0, { immediate });
    } else {
        window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
    }
}

/* --- Language / i18n Controller --- */
const I18N_DICT = {
    EN: {
        // Navbar
        nav_explore: "EXPLORE WEB",
        nav_home: "Home",
        nav_about: "About",
        nav_sub_lb: "Background",
        nav_sub_status: "Status & Objectives",
        nav_sub_lambang: "Symbol Meaning",
        nav_sub_kabinet: "Cabinet",
        nav_dep: "Departments",
        nav_sub_inti: "Core Board",
        nav_sub_pembina: "Advisors & Patrons",
        nav_sub_operasional: "Operations",
        nav_sub_kominfo: "Communication & Info",
        nav_sub_perlengkapan: "Equipment & Logistics",
        nav_sub_humas: "Public Relations",
        nav_sub_anggota: "Members",
        nav_articles: "Articles",
        nav_contact: "Contact",
        nav_more: "More & Settings",
        nav_admin: "CMS Admin Panel",
        nav_admin_menu: "CMS Admin Menu",
        nav_public_web: "View Public Website",
        nav_logout: "Logout",

        // Section Headings (Profil & Kabinet)
        sec_lb_title: "Driving Innovation & Health Technology Creativity",
        sec_lb_lead: "UKM IPTEK STIKES Semarang was established as a forum for student aspiration, creativity, and innovation in developing their potential and making real contributions to the advancement of health technology in Indonesia.",
        sec_lb_heading: "Formation Background",
        sec_org_info: "Organization Information",
        lb_metric_prinsip: "Core Principles",
        sec_status_title: "Organization Status",
        sec_tujuan_title: "Objectives",
        sec_lambang_title: "Symbol Meaning",
        sec_lambang_sub: "Science and Technology Student Activity Unit of STIKES Semarang",
        sec_lambang_quote: "\"SYNERGISTIC, SMART, QUALIFIED\"",
        sec_lambang_quotedesc: "Shaping members of UKM IPTEK STIKES Semarang who synergize in cooperation by instilling a smart mindset proven by tangible quality in health technology development.",
        sec_kabinet_filosofi: "Cabinet Philosophy & Description",
        sec_kabinet_artilogo: "Panacea Cabinet Logo Meaning",

        // Hero Section
        hero_top: "STUDENT ACTIVITY UNIT",
        hero_title: "SCIENCE AND TECHNOLOGY",
        hero_subtitle: "Panacea Cabinet — Forum for Innovation & Medical Competency Development of STIKES Semarang.",
        hero_cta1: "Explore Further",
        hero_cta2: "Contact Us",

        // Section 2 (tentang)
        about_header_sub: "ORGANIZATION PROFILE",
        about_header_title: "Getting to Know UKM IPTEK Closer",
        about_header_desc: "The Science and Technology Student Activity Unit of STIKES Semarang is an official organization focusing on research development, health technology, medical innovation, and student scientific reasoning.",
        about_mission_title: "Organization Mission",
        about_adart_btn: "Download Constitution (AD/ART)",
        about_struct_sub: "STRUCTURE & CABINET",
        about_struct_title: "About Panacea Cabinet",
        about_board_sub: "Management Structure",
        about_board_title: "List of Core Board & Division Coordinators of UKM IPTEK",

        // Section 3 (departemen)
        dep_header_sub: "WORK DIVISIONS & DEPARTMENTS",
        dep_header_title: "In-Depth Look at UKM IPTEK Divisions",
        dep_header_desc: "Select a division below to view its board structure and program focuses.",

        // Section 4 (artikel)
        art_header_sub: "PUBLICATIONS & NEWS",
        art_header_title: "Scientific Articles & Latest Activities",
        art_header_desc: "Discover scientific insights, medical technology opinions, research reports, and latest event coverage from UKM IPTEK members.",
        art_filter_all: "All",
        art_filter_ilmiah: "Scientific Articles",
        art_filter_berita: "Event News",
        art_filter_opini: "Opinion & Research",
        art_filter_tutorial: "Medical Tutorials",
        art_search_placeholder: "Search article title or scientific topic...",

        // Section 5 (kontak)
        contact_header_sub: "CONTACT US",
        contact_header_title: "Let's Collaborate & Innovate Together",
        contact_form_title: "Send a Message / Question",
        contact_lbl_name: "Full Name",
        contact_ph_name: "Enter your name...",
        contact_lbl_email: "Email Address",
        contact_lbl_subject: "Subject",
        contact_ph_subject: "E.g.: Research Collaboration / Inquiry",
        contact_lbl_message: "Message Content",
        contact_ph_message: "Write your message or question here...",
        contact_btn_send: "Send Message Now",
        contact_info_title: "Contact Information & Secretariat",
        contact_lbl_sec: "UKM IPTEK Secretariat",
        contact_lbl_soc: "Social Media & Website",

        // Footer
        footer_brand_sub: "Forum for STIKES Semarang students in research, electromedical engineering, medical innovation, and health technology.",
        footer_quick_links: "Quick Links",
        footer_div_dep: "Divisions / Departments",
        footer_copyright: "© 2025 - 2026 UKM IPTEK STIKES Semarang. All Rights Reserved.",
        footer_admin_copyright: "© 2025 - 2026 UKM IPTEK STIKES Semarang Administrator Portal. All Rights Reserved.",

        // Dynamic strings & legacy/alternate data-lang keys
        hero_unit: "STUDENT ACTIVITY UNIT",
        hero_univ: "SCIENCE AND<br>TECHNOLOGY",
        hero_sub: "SYNERGISTIC, SMART, QUALIFIED",
        home_about_label: "About Us",
        home_about_title: "Center for Innovation & Health Student Reasoning",
        home_about_desc: "The Science and Technology Student Activity Unit (UKM IPTEK) STIKES Semarang was founded as a driving force for student potential, critical reasoning, and creativity in facing modern medical technology transformations in Indonesia.",
        home_about_btn: "Learn Vision & Objectives",

        home_focus_label: "Focus & Output",
        home_focus_title: "Pillars of Creation & Reasoning Development",
        pillar_1_title: "Research & Scientific Articles",
        pillar_1_desc: "A publication platform for medical studies, scientific bulletins, and critical analysis of current health issues in society.",
        pillar_1_cta: "Read Scientific Papers",
        pillar_2_title: "Medical Technology Innovation",
        pillar_2_desc: "Development of practical medical device concepts and utilization of information technology for modern healthcare services.",
        pillar_2_cta: "View Division Programs",
        pillar_3_title: "Critical Discussions & Studies",
        pillar_3_desc: "Regular discussion forums, scientific literature reviews, and intellectual dedication to broaden health students' horizons.",
        pillar_3_cta: "About Organization",

        home_recent_label: "Latest Publications",
        home_recent_title: "Scientific Articles Spotlight",
        home_recent_btn: "View All Articles",

        home_cta_label: "Synergy & Collaboration",
        home_cta_title: "Ready to Collaborate & Develop Innovation?",
        home_cta_desc: "Join the functionaries of UKM IPTEK STIKES Semarang or present collaborative ideas for the advancement of health technology.",
        home_cta_btn: "Contact Secretariat",

        art_sec_title: "Publications & Scientific Articles",
        art_sec_sub: "A collection of scientific papers, electromedical research results, technology opinions, and latest activity news from UKM IPTEK STIKES Semarang cadres.",
        kontak_title: "Secretariat & Official Channels",
        kontak_lead: "Visit our secretariat or contact UKM IPTEK STIKES Semarang through the official communication channels below during campus operational hours.",
        kontak_addr_title: "Campus Address",
        kontak_addr_desc: "Jl. Kolonel Warsito Sugiarto KM 2.5 Sadeng, Gunung Pati, Semarang City",
        kontak_addr_btn: '<i class="fa-solid fa-location-dot"></i> View on Google Maps',
        kontak_ph_title: "Phone / Telefax",
        kontak_ph_btn: '<i class="fa-solid fa-phone"></i> Call Phone',
        kontak_email_title: "Official Email",
        kontak_email_btn: '<i class="fa-solid fa-envelope"></i> Send Email Message',
        kontak_ig_title: "Instagram",
        kontak_ig_btn: '<i class="fa-brands fa-instagram"></i> Visit Profile',

        footer_desc: "Science and Technology Student Activity Unit. Focusing on innovation, electromedical competency, and student scientific creativity.",
        footer_location: 'Our Location <i class="fa-solid fa-up-right-from-square" style="font-size: 0.8rem; opacity: 0.7;"></i>',
        footer_open_maps: '<i class="fa-solid fa-map-location-dot"></i> Open in Google Maps &rarr;',
        footer_copyright_note: '&copy; 2025 - 2026 UKM IPTEK STIKES Semarang. All Rights Reserved. <br> <span style="font-size: 0.75rem; opacity: 0.8;">Compiled based on the Constitution and Bylaws (AD/ART) for the 2025-2026 Period.</span>',

        dyn_pembukaan: "That in truth, the development of science and technology is an integral part of educating the nation as mandated in the Preamble of the 1945 Constitution. To achieve these ideals, students as the nation's future generation have the responsibility to participate in the development and application of science and technology, particularly in the health sector.\n\nTherefore, to achieve these objectives, a platform is needed that can facilitate and develop student interests and talents in the field of medical science and technology in an organized, systematic, and sustainable manner. The Science and Technology Student Activity Unit (UKM IPTEK) STIKES Semarang was formed as a forum for student aspiration, creativity, and innovation in developing their potential and contributing to the advancement of health technology in Indonesia.\n\nHereby, we the students of STIKES Semarang declare our commitment to unite in a student organization named the Science and Technology Student Activity Unit (UKM IPTEK) STIKES Semarang, adhering firmly to the principles of: Scientific truth and knowledge, Creativity and innovation, Benefit to society, Professionalism and ethics, Collaboration and teamwork, and Sustainability and development.",
        dyn_name_label: "Organization Name",
        dyn_fullname_label: "Full Name",
        dyn_founded_label: "Founded",
        dyn_status_label: "Status",
        dyn_campus_label: "Campus",
        dyn_visi: "UKM IPTEK STIKES Semarang is a student interest and talent organization in Science and Technology that is familial and professional, aimed at nurturing and developing members' talents, abilities, and welfare.",
        dyn_tujuan: [
            "Providing support and a platform for STIKES Semarang students to develop innovative projects and research across various fields of Science and Technology.",
            "Preparing students to represent the institution in regional and national competitions.",
            "Becoming a collaborative and progressive student organization that shapes students who excel both academically and non-academically."
        ],
        dyn_lambang: [
            "The atom symbol represents science and technology that will continuously evolve over time.",
            "The Rod of Asclepius represents medical equipment, focusing on enhancing the competency of electromedical engineering students.",
            "The red color represents enthusiasm and courage in acting and making decisions.",
            "The black color represents strength and cohesion in advancing UKM IPTEK."
        ],
        dyn_kabinet_desc: "Panacea (from Greek: Panakeia) means universal remedy or comprehensive solution for all challenges and problems. As a student organization in Science and Technology at STIKES Semarang, Panacea Cabinet is committed to being a solution-oriented, innovative, and harmonious forum capable of addressing the dynamics and competency needs of medical and electromedical engineering students.",
        dyn_kabinet_arti: [
            { title: "Typography & Text \"PANACEA CABINET\"", description: "Clean, sturdy, and authoritative sans-serif typography beneath the silhouette represents a cabinet leadership with scientific grounding, structure, and dignity. This typography reflects the board's commitment to being professional and solution-oriented across organizational dynamics and health technology development." },
            { title: "Monochrome & Slate Color Palette", description: "The use of monochrome line-art and elegant slate gray shades symbolizes professionalism, sharp scientific rationality, fair neutrality, and moral integrity in medical ethics. This palette underscores maturity in thought and action within STIKES Semarang." },
            { title: "Silhouette of Goddess Panacea (The Healer)", description: "Represents Goddess Panacea from ancient Greek mythology as the universal remedy for challenges and distress. The graceful, tranquil lines reflect sincere empathy, intellectual elegance, and the commitment of health students to deliver real solutions and well-being." },
            { title: "Chalice & Herbal Plants (Right Hand)", description: "The chalice filled with herbal leaves held in the right hand of Goddess Panacea symbolizes pharmacological science, natural medical therapy, and nursing care. It embodies scientific research, sustainable innovation, and dedication to holistic, humanistic healing." },
            { title: "Rod & Snake of Asclepius (Left Hand)", description: "The immortal staff entwined by a serpent (Rod of Asclepius) is the universal symbol of medicine and healthcare. Held in the left hand, it signifies steadfast adherence to medical scientific standards, bio-technical/electromedical transformation, and ethical vigilance in safeguarding human lives." }
        ],
        dyn_dep_names: {
            "pembina": "Advisors & Patrons",
            "inti": "Core Executive Board",
            "operasional": "Operations Division",
            "kominfo": "Communication & Information Division",
            "perlengkapan": "Equipment & Logistics Division",
            "humas": "Public Relations Division",
            "anggota": "Members"
        },
        dyn_ketua_wakil: "Chairman & Vice Chairman",
        dyn_sekretaris: "Secretary",
        dyn_bendahara: "Treasurer",
        dyn_read_more: "Read More &rarr;",
        dyn_read: "Read &rarr;",
        dyn_no_articles: "No articles match your search."
    }
};

window.getCurrentLang = function () {
    return localStorage.getItem('ukm_lang') || 'ID';
};

window.toggleLanguage = function () {
    const nextLang = window.getCurrentLang() === 'ID' ? 'EN' : 'ID';
    localStorage.setItem('ukm_lang', nextLang);
    window.applyLanguage(nextLang);
};

window.applyLanguage = function (lang) {
    document.querySelectorAll('[data-i18n], [data-lang]').forEach(el => {
        const key = el.getAttribute('data-i18n') || el.getAttribute('data-lang');
        if (lang === 'EN' && I18N_DICT.EN[key]) {
            if (!el.hasAttribute('data-i18n-ori')) {
                el.setAttribute('data-i18n-ori', el.innerHTML);
            }
            el.innerHTML = I18N_DICT.EN[key];
        } else if (lang === 'ID' && el.hasAttribute('data-i18n-ori')) {
            el.innerHTML = el.getAttribute('data-i18n-ori');
        }
    });

    document.querySelectorAll('[data-i18n-placeholder], [data-lang-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder') || el.getAttribute('data-lang-placeholder');
        if (lang === 'EN' && I18N_DICT.EN[key]) {
            if (!el.hasAttribute('data-i18n-ph-ori')) {
                el.setAttribute('data-i18n-ph-ori', el.placeholder);
            }
            el.placeholder = I18N_DICT.EN[key];
        } else if (lang === 'ID' && el.hasAttribute('data-i18n-ph-ori')) {
            el.placeholder = el.getAttribute('data-i18n-ph-ori');
        }
    });

    const webBtnText = document.getElementById('langBtnTextWeb');
    if (webBtnText) webBtnText.textContent = lang === 'ID' ? 'Bahasa Indonesia' : 'English';

    if (typeof renderProfilData === 'function') renderProfilData();
    if (typeof refreshLambangAnatomy === 'function') refreshLambangAnatomy();
    if (typeof refreshKabinetShowcase === 'function') refreshKabinetShowcase();
    if (typeof renderDepartemen === 'function') renderDepartemen();
    if (typeof renderArticles === 'function') renderArticles(typeof currentArticleCategory !== 'undefined' ? currentArticleCategory : 'all');
    if (typeof renderHomeLatestArticles === 'function') renderHomeLatestArticles();
};

/* --- 2. Navigation & SPA Tab Switching --- */
function switchTab(tabId) {
    // Hide all tab sections
    const sections = document.querySelectorAll('.tab-section');
    sections.forEach(sec => {
        sec.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(`tab-${tabId}`);
    if (targetSection) {
        targetSection.classList.add('active');
        if (tabId === 'articles' && typeof renderArticles === 'function') {
            renderArticles(typeof currentArticleCategory !== 'undefined' ? currentArticleCategory : 'all');
        } else if (tabId === 'home' && typeof renderHomeLatestArticles === 'function') {
            renderHomeLatestArticles();
        }
    }

    if (typeof handleHeroSequenceTabChange === 'function') {
        handleHeroSequenceTabChange(tabId);
    }

    // Update active nav link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-tab') === tabId) {
            link.classList.add('active');
        }
    });

    // Update URL Hash without reload
    history.pushState(null, null, `#${tabId}`);

    // Close mobile menu if open
    const navMenu = document.getElementById('navMenu');
    if (navMenu) navMenu.classList.remove('mobile-open');
    const backdrop = document.getElementById('navBackdrop');
    if (backdrop) backdrop.classList.remove('show');

    if (typeof window.closeNavOverlay === 'function') {
        window.closeNavOverlay(true);
    }

    // Scroll to top smoothly
    smoothScrollToTop();
}

const isTouchOrCoarsePointer = () => {
    return "ontouchstart" in window || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
};

window.openNavOverlay = function (e = null) {
    if (e && e.type === "mouseenter" && isTouchOrCoarsePointer()) {
        return;
    }
    const overlay = document.getElementById("navOverlay");
    if (!overlay) return;
    overlay.classList.add("active");
    window.navOverlayOpenedAt = Date.now();
};

window.closeNavOverlay = function (force = false, e = null) {
    if (!force && e && e.type === "mousemove" && isTouchOrCoarsePointer()) {
        return;
    }
    if (
        !force &&
        window.navOverlayOpenedAt &&
        Date.now() - window.navOverlayOpenedAt < 500
    ) {
        return;
    }
    const overlay = document.getElementById("navOverlay");
    if (overlay) {
        overlay.classList.remove("active");
        document.querySelectorAll('.nav-accordion-group.open').forEach(g => g.classList.remove('open'));
    }
};

window.navigateToTab = function (pageId, subTabId = null, depId = null) {
    window.closeNavOverlay(true);

    if (subTabId) {
        switchSubTab(subTabId, true);
    } else if (pageId === 'profil') {
        switchSubTab('latar-belakang', true);
    }

    if (depId) {
        switchDepSubTab(depId, true);
    } else if (pageId === 'departemen') {
        switchDepSubTab('inti', true);
    }

    switchTab(pageId);
};

window.toggleNavAccordion = function (id) {
    const group = document.getElementById('accordion-' + id)?.closest('.nav-accordion-group');
    if (!group) return;

    document.querySelectorAll('.nav-accordion-group.open').forEach(item => {
        if (item !== group) {
            item.classList.remove('open');
        }
    });

    group.classList.toggle('open');
};

// Close overlay on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        window.closeNavOverlay(true);
    }
});

/* --- 2.5 Sub-tab switching for Profil --- */
function switchSubTab(subTabId, skipScroll = false) {
    document.querySelectorAll('.dropdown-menu a[data-subtab]').forEach(item => {
        item.classList.toggle('active', item.dataset.subtab === subTabId);
    });
    document.querySelectorAll('#tab-profil .sub-tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `sub-${subTabId}`);
    });
    if (!skipScroll) {
        smoothScrollToTop();
    } else if (lenisInstance) {
        lenisInstance.resize();
    }
    if (typeof updateLbScrollReveal === 'function') {
        requestAnimationFrame(updateLbScrollReveal);
    }
    if (typeof updateIntiStickyCrossfade === 'function') {
        requestAnimationFrame(updateIntiStickyCrossfade);
    }
}

/* --- 2.6 Sub-tab switching for Departemen --- */
function switchDepSubTab(depId, skipScroll = false) {
    document.querySelectorAll('.dropdown-menu a[data-dep]').forEach(item => {
        item.classList.toggle('active', item.dataset.dep === depId);
    });
    document.querySelectorAll('#departemenSubTabsContainer .sub-tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `dep-sub-${depId}`);
    });
    if (!skipScroll) {
        smoothScrollToTop();
    } else if (lenisInstance) {
        lenisInstance.resize();
    }
    if (typeof updateLbScrollReveal === 'function') {
        requestAnimationFrame(updateLbScrollReveal);
    }
    if (typeof updateIntiStickyCrossfade === 'function') {
        requestAnimationFrame(updateIntiStickyCrossfade);
    }
}

/* --- 3. Render Profil Data (all sub-tabs) --- */
let lbRevealScrollBound = false;

function updateLbScrollReveal() {
    const profilTab = document.getElementById('tab-profil');
    if (!profilTab || !profilTab.classList.contains('active')) return;

    const vh = window.innerHeight || 800;
    ['sub-latar-belakang', 'sub-visi-misi'].forEach((subId) => {
        const sub = document.getElementById(subId);
        if (!sub || !sub.classList.contains('active')) return;
        sub.querySelectorAll('.lb-chapter-text').forEach((p) => {
            const words = p.querySelectorAll('.lb-reveal-word');
            if (!words.length) return;
            const rect = p.getBoundingClientRect();
            const progress = Math.max(0, Math.min(1, (vh * 0.88 - rect.top) / (vh * 0.45 + rect.height * 0.45)));
            const litCount = Math.floor(progress * (words.length + 3));
            words.forEach((w, i) => w.classList.toggle('is-lit', i <= litCount));
        });
    });
}

function renderProfilData() {
    const isEn = getCurrentLang() === 'EN';

    const lbText = document.getElementById('latarBelakangText');
    if (lbText) {
        const pembukaanText = isEn ? I18N_DICT.EN.dyn_pembukaan : UKM_DATA.organization.pembukaan;
        const paragraphs = pembukaanText.split(/\n\n+/).map(p => p.trim()).filter(Boolean);
        const chapterTitles = isEn
            ? ['Mandate of Knowledge', 'Hub for Medical Innovation', 'Commitment & Principles']
            : ['Amanat Keilmuan', 'Wadah Inovasi Kesehatan', 'Komitmen & Prinsip'];

        const bannerImgs = (UKM_DATA.fotoWebsite && Array.isArray(UKM_DATA.fotoWebsite.heroBanner))
            ? UKM_DATA.fotoWebsite.heroBanner
            : [];
        const fallbackImg = (UKM_DATA.fotoWebsite && UKM_DATA.fotoWebsite.defaultImage)
            ? UKM_DATA.fotoWebsite.defaultImage
            : 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=1200&q=80';

        const buildInterlude = (imgUrl, alt) => {
            const safe = resolveImageUrl(imgUrl || fallbackImg);
            return `
                <div class="dep-photo-stage lb-photo-interlude">
                    <img src="${safe}" alt="${alt}" loading="lazy" class="dep-photo-img dep-photo-base" onerror="this.onerror=null; this.src='${fallbackImg}';">
                    <img src="${safe}" alt="" aria-hidden="true" loading="lazy" class="dep-photo-img dep-photo-color" onerror="this.onerror=null; this.src='${fallbackImg}';">
                    <div class="dep-photo-fade dep-photo-fade--top" aria-hidden="true"></div>
                    <div class="dep-photo-fade dep-photo-fade--bottom" aria-hidden="true"></div>
                    <div class="dep-photo-fade dep-photo-fade--left" aria-hidden="true"></div>
                    <div class="dep-photo-fade dep-photo-fade--right" aria-hidden="true"></div>
                </div>
            `;
        };

        let html = '';
        paragraphs.forEach((para, idx) => {
            const wordsHtml = para.split(/\s+/).filter(Boolean).map(w => `<span class="lb-reveal-word">${w}</span>`).join(' ');
            const num = String(idx + 1).padStart(2, '0');
            const heading = chapterTitles[idx] || `0${idx + 1}`;
            html += `
                <article class="lb-chapter">
                    <div class="lb-chapter-meta">
                        <span class="lb-chapter-num">${num}</span>
                        <h3 class="lb-chapter-heading">${heading}</h3>
                    </div>
                    <p class="lb-chapter-text">${wordsHtml}</p>
                </article>
            `;
            if (idx === 0) {
                html += buildInterlude(bannerImgs[0], 'Pelatihan & Praktikum Alat Elektromedik UKM IPTEK');
            } else if (idx === 1) {
                html += buildInterlude(bannerImgs[1], 'MAKRAB UKM IPTEK STIKES Semarang');
            } else if (idx === 2) {
                html += buildInterlude(bannerImgs[2], 'Wisuda XXV & Sumpah Profesi STIKES Semarang bersama UKM IPTEK');
            }
        });

        lbText.innerHTML = html;
        bindDepPhotoHoverEvents(lbText);
        updateLbScrollReveal();

        if (!lbRevealScrollBound) {
            lbRevealScrollBound = true;
            window.addEventListener('scroll', updateLbScrollReveal, { passive: true });
            if (window.lenis && typeof window.lenis.on === 'function') {
                window.lenis.on('scroll', updateLbScrollReveal);
            }
        }
    }

    const identitas = document.getElementById('identitasOrg');
    if (identitas) {
        identitas.innerHTML = `
            <div class="lb-spec-cell"><span class="lb-spec-label">${isEn ? I18N_DICT.EN.dyn_name_label : 'Nama Organisasi'}</span><span class="lb-spec-val">${UKM_DATA.organization.name}</span></div>
            <div class="lb-spec-cell"><span class="lb-spec-label">${isEn ? I18N_DICT.EN.dyn_founded_label : 'Didirikan'}</span><span class="lb-spec-val">${UKM_DATA.organization.founded}</span></div>
            <div class="lb-spec-cell"><span class="lb-spec-label">${isEn ? I18N_DICT.EN.dyn_campus_label : 'Kampus'}</span><span class="lb-spec-val">${UKM_DATA.organization.campus}</span></div>
            <div class="lb-spec-cell"><span class="lb-spec-label">${isEn ? I18N_DICT.EN.dyn_fullname_label : 'Nama Lengkap'}</span><span class="lb-spec-val">${UKM_DATA.organization.fullName}</span></div>
        `;
    }

    const visiText = document.getElementById('visiText');
    if (visiText) visiText.textContent = isEn ? I18N_DICT.EN.dyn_visi : UKM_DATA.visiMisi.visi;

    const visiHero = document.getElementById('visiHeroStage');
    if (visiHero) {
        attachSpotlightInteraction(visiHero);
    }

    const tujuanList = document.getElementById('tujuanList');
    if (tujuanList) {
        const tujuanArr = isEn ? I18N_DICT.EN.dyn_tujuan : UKM_DATA.visiMisi.tujuan;
        const tujuanHeadings = isEn
            ? ['Innovation & Research', 'Regional & National Competitions', 'Collaborative Excellence']
            : ['Inovasi & Penelitian', 'Kompetisi Regional & Nasional', 'Kolaborasi & Keunggulan'];

        let tHtml = '';
        tujuanArr.forEach((item, idx) => {
            const wordsHtml = item.split(/\s+/).filter(Boolean).map(w => `<span class="lb-reveal-word">${w}</span>`).join(' ');
            const num = String(idx + 1).padStart(2, '0');
            const heading = tujuanHeadings[idx] || `Tujuan ${num}`;
            tHtml += `
                <article class="lb-chapter">
                    <div class="lb-chapter-meta">
                        <span class="lb-chapter-num">${num}</span>
                        <h3 class="lb-chapter-heading">${heading}</h3>
                    </div>
                    <p class="lb-chapter-text">${wordsHtml}</p>
                </article>
            `;
        });

        tujuanList.innerHTML = tHtml;
        updateLbScrollReveal();
    }

    const lambangList = document.getElementById('lambangList');
    if (lambangList) {
        const lambangArr = isEn ? I18N_DICT.EN.dyn_lambang : UKM_DATA.lambang;
        lambangList.innerHTML = lambangArr.map((item, idx) => {
            const text = typeof item === 'string' ? item : `${item.title}: ${item.description}`;
            return `
                <div class="lambang-editorial-item">
                    <span class="lambang-num">${idx + 1}.</span>
                    <span class="lambang-text">${text}</span>
                </div>
            `;
        }).join('');
    }

    // Render Kabinet Panacea
    if (UKM_DATA.kabinet) {
        const kabinetTitle = document.getElementById('kabinetTitle');
        if (kabinetTitle) kabinetTitle.textContent = UKM_DATA.kabinet.name;

        const kabinetPeriode = document.getElementById('kabinetPeriode');
        if (kabinetPeriode) kabinetPeriode.textContent = isEn ? 'Period 2025-2026' : UKM_DATA.kabinet.periode;

        const kabinetLogoImg = document.getElementById('kabinetLogoImg');
        if (kabinetLogoImg) {
            kabinetLogoImg.src = resolveImageUrl(UKM_DATA.fotoWebsite?.kabinet || UKM_DATA.kabinet.logo);
        }

        const kabinetDesc = document.getElementById('kabinetDesc');
        if (kabinetDesc) kabinetDesc.textContent = isEn ? I18N_DICT.EN.dyn_kabinet_desc : UKM_DATA.kabinet.description;

        const kabinetArtiList = document.getElementById('kabinetArtiList');
        if (kabinetArtiList && UKM_DATA.kabinet.artiLogo) {
            const artiArr = isEn ? I18N_DICT.EN.dyn_kabinet_arti : UKM_DATA.kabinet.artiLogo;
            kabinetArtiList.innerHTML = artiArr.map((item, idx) => {
                const text = typeof item === 'string' ? item : `${item.title}: ${item.description}`;
                return `
                    <div class="lambang-editorial-item">
                        <span class="lambang-num">${idx + 1}.</span>
                        <span class="lambang-text">${text}</span>
                    </div>
                `;
            }).join('');
        }
    }
}

// Event delegation for filter buttons
document.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn[data-filter]');
    if (!btn) return;
    const container = btn.closest('.filter-container');
    if (!container) return;
    container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const val = btn.dataset.filter;
    renderArticles(val);
});

/* --- 7. Form Submission & Toast Feedback --- */
function handleFormSubmit(event) {
    event.preventDefault();

    const senderName = document.getElementById('senderName').value;
    const senderSubject = document.getElementById('senderSubject').value;

    // Show Toast Notification
    showToast(`Terima kasih, ${senderName}! Aspirasi Anda mengenai "${senderSubject}" telah terkirim.`);

    // Reset Form
    event.target.reset();
}

/* --- 8. Render Departemen / Divisi Kerja (Model Sub-Tab per Divisi) --- */
function buildDepGalleryRow(titleText, imgSrc, altText, fallbackImg, subLabel = '', extraClass = '', dataAttr = '') {
    const safeSrc = resolveImageUrl(imgSrc || fallbackImg);
    return `
        <div class="dep-gallery-row ${extraClass}" ${dataAttr}>
            <header class="dep-side-title">
                ${subLabel ? `<span class="dep-side-eyebrow">${subLabel}</span>` : ''}
                <h2 class="dep-side-heading">${titleText}</h2>
                <div class="dep-side-rule" aria-hidden="true"></div>
            </header>
            <div class="dep-photo-stage">
                <img src="${safeSrc}" alt="${altText}" loading="lazy" class="dep-photo-img dep-photo-base" onerror="this.onerror=null; this.src='${fallbackImg}';">
                <img src="${safeSrc}" alt="" aria-hidden="true" loading="lazy" class="dep-photo-img dep-photo-color" onerror="this.onerror=null; this.src='${fallbackImg}';">
                <div class="dep-photo-fade dep-photo-fade--top" aria-hidden="true"></div>
                <div class="dep-photo-fade dep-photo-fade--bottom" aria-hidden="true"></div>
                <div class="dep-photo-fade dep-photo-fade--left" aria-hidden="true"></div>
                <div class="dep-photo-fade dep-photo-fade--right" aria-hidden="true"></div>
            </div>
        </div>
    `;
}

/* --- Shared Mouse + Touch Press-Hold-Drag Color Spotlight Helper --- */
function attachSpotlightInteraction(el, onPointMove = null, onEnd = null) {
    if (!el || el.dataset.spotlightBound) return;
    el.dataset.spotlightBound = '1';

    let touchActive = false;
    let touchStartTime = 0;
    let touchStartX = 0;
    let touchStartY = 0;
    let lockScroll = false;

    const updateFromClient = (clientX, clientY) => {
        const rect = el.getBoundingClientRect();
        const px = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
        const py = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
        el.style.setProperty('--mx', `${px.toFixed(1)}%`);
        el.style.setProperty('--my', `${py.toFixed(1)}%`);
        el.classList.add('is-hovering');
        if (onPointMove) onPointMove(px, py, clientX, clientY);
    };

    // Desktop mouse
    el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        updateFromClient(e.clientX, e.clientY);
    });
    el.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'touch') return;
        el.classList.remove('is-hovering');
        if (onEnd) onEnd();
    });

    // Mobile touch: press-hold & drag acts like a live cursor
    el.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches.length) return;
        const t = e.touches[0];
        touchActive = true;
        touchStartTime = Date.now();
        touchStartX = t.clientX;
        touchStartY = t.clientY;
        lockScroll = false;
        updateFromClient(t.clientX, t.clientY);
    }, { passive: true });

    el.addEventListener('touchmove', (e) => {
        if (!touchActive || !e.touches || !e.touches.length) return;
        const t = e.touches[0];
        const dx = Math.abs(t.clientX - touchStartX);
        const dy = Math.abs(t.clientY - touchStartY);
        const heldMs = Date.now() - touchStartTime;

        // If user held >= 140ms OR dragged horizontally, lock scroll so finger glides freely like a cursor
        if (!lockScroll && (heldMs >= 140 || dx > dy)) {
            lockScroll = true;
        }
        if (lockScroll && e.cancelable) {
            e.preventDefault();
        }
        updateFromClient(t.clientX, t.clientY);
    }, { passive: false });

    const endTouch = () => {
        if (!touchActive) return;
        touchActive = false;
        lockScroll = false;
        el.classList.remove('is-hovering');
        if (onEnd) onEnd();
    };

    el.addEventListener('touchend', endTouch, { passive: true });
    el.addEventListener('touchcancel', endTouch, { passive: true });
}

function bindDepPhotoHoverEvents(container) {
    container.querySelectorAll('.dep-photo-stage').forEach((stage) => {
        attachSpotlightInteraction(stage);
    });
}

let depIntiScrollBound = false;

function updateIntiStickyCrossfade() {
    const depTab = document.getElementById('tab-departemen');
    const intiSub = document.getElementById('dep-sub-inti');
    const track = document.getElementById('depIntiTrack');
    if (!depTab || !intiSub || !track) return;
    if (!depTab.classList.contains('active') || !intiSub.classList.contains('active')) return;

    const slides = track.querySelectorAll('.dep-sticky-slide');
    const dots = track.querySelectorAll('[data-inti-jump]');
    const count = slides.length;
    if (!count) return;

    const rect = track.getBoundingClientRect();
    const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - 60));
    const scrolled = Math.max(0, 60 - rect.top);
    const p = Math.max(0, Math.min(1, scrolled / scrollable));

    // Continuous smooth crossfade across the 3 slides (0 -> 1 -> 2)
    const pos = p * (count - 1);
    const activeIdx = Math.round(pos);

    slides.forEach((slide, i) => {
        const dist = Math.abs(pos - i);
        // Smooth bell curve opacity: 1 when centered on slide, fades smoothly to 0 as you scroll to next
        const opacity = Math.max(0, Math.min(1, 1 - dist * 1.18));
        const shiftY = (i - pos) * 18;
        const scale = 0.975 + opacity * 0.025;
        slide.style.opacity = opacity.toFixed(3);
        slide.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        slide.style.pointerEvents = opacity > 0.45 ? 'auto' : 'none';
        slide.setAttribute('aria-hidden', opacity > 0.45 ? 'false' : 'true');
    });

    dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === activeIdx);
    });
}

function bindIntiStickyCrossfade(container) {
    const track = container.querySelector('#depIntiTrack');
    if (track) {
        track.querySelectorAll('[data-inti-jump]').forEach((dot) => {
            dot.addEventListener('click', () => {
                const idx = Number(dot.getAttribute('data-inti-jump'));
                const slidesCount = track.querySelectorAll('.dep-sticky-slide').length || 3;
                const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - 60));
                const trackTop = track.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
                const destY = Math.max(0, trackTop - 60 + (idx / (slidesCount - 1)) * scrollable);
                if (window.lenis && typeof window.lenis.scrollTo === 'function') {
                    window.lenis.scrollTo(destY);
                } else {
                    window.scrollTo({ top: destY, behavior: 'smooth' });
                }
            });
        });
    }

    updateIntiStickyCrossfade();

    if (!depIntiScrollBound) {
        depIntiScrollBound = true;
        window.addEventListener('scroll', updateIntiStickyCrossfade, { passive: true });
        window.addEventListener('resize', updateIntiStickyCrossfade, { passive: true });
        if (window.lenis && typeof window.lenis.on === 'function') {
            window.lenis.on('scroll', updateIntiStickyCrossfade);
        }
    }
}

function renderDepartemen() {
    const container = document.getElementById('departemenSubTabsContainer');
    if (!container || !UKM_DATA.departemen) return;

    const isEn = getCurrentLang() === 'EN';
    const fotoDep = (UKM_DATA.fotoWebsite && UKM_DATA.fotoWebsite.departemen) ? UKM_DATA.fotoWebsite.departemen : {};
    const fallbackImg = (UKM_DATA.fotoWebsite && UKM_DATA.fotoWebsite.defaultImage) ? UKM_DATA.fotoWebsite.defaultImage : 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80';

    container.innerHTML = UKM_DATA.departemen.map((dep, idx) => {
        const depName = isEn && I18N_DICT.EN.dyn_dep_names[dep.id] ? I18N_DICT.EN.dyn_dep_names[dep.id] : dep.name;

        if (dep.id === 'inti') {
            const items = [
                { title: isEn ? I18N_DICT.EN.dyn_ketua_wakil : 'Ketua & Wakil Ketua', img: fotoDep.ketuaWakil, alt: 'Ketua dan Wakil Ketua' },
                { title: isEn ? I18N_DICT.EN.dyn_sekretaris : 'Sekretaris', img: fotoDep.sekretaris, alt: 'Sekretaris' },
                { title: isEn ? I18N_DICT.EN.dyn_bendahara : 'Bendahara', img: fotoDep.bendahara, alt: 'Bendahara' }
            ];

            const slidesHtml = items.map((it, sIdx) =>
                buildDepGalleryRow(it.title, it.img, it.alt, fallbackImg, depName, 'dep-sticky-slide', `data-inti-slide="${sIdx}"`)
            ).join('');

            const dotsHtml = items.map((it, sIdx) =>
                `<button type="button" class="dep-sticky-dot ${sIdx === 0 ? 'is-active' : ''}" data-inti-jump="${sIdx}" aria-label="${it.title}" title="${it.title}"></button>`
            ).join('');

            return `
                <div id="dep-sub-inti" class="sub-tab-content ${idx === 0 ? 'active' : ''}">
                    <div class="dep-sticky-track" id="depIntiTrack">
                        <div class="dep-sticky-viewport">
                            ${slidesHtml}
                            <div class="dep-sticky-dots" aria-label="Navigasi Pengurus Inti">
                                ${dotsHtml}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        const singleRow = buildDepGalleryRow(depName, fotoDep[dep.id], depName, fallbackImg, '');
        return `
            <div id="dep-sub-${dep.id}" class="sub-tab-content ${idx === 0 ? 'active' : ''}">
                <div class="dep-gallery-stack dep-gallery-single">
                    ${singleRow}
                </div>
            </div>
        `;
    }).join('');

    bindDepPhotoHoverEvents(container);
    bindIntiStickyCrossfade(container);
}

/* --- 10.5. Render Home Latest Articles --- */
function renderHomeLatestArticles() {
    const container = document.getElementById('homeLatestArticlesGrid');
    if (!container || !UKM_DATA.articles) return;

    const isEn = getCurrentLang() === 'EN';
    const latestArticles = UKM_DATA.articles.slice(0, 3);

    container.innerHTML = latestArticles.map(art => `
        <div class="article-card" style="cursor: pointer;" onclick="openArticleModal('${art.id}')">
            <div class="article-thumb">
                <img src="${resolveImageUrl(art.image)}" alt="${art.title}" loading="lazy" onerror="this.onerror=null; this.src='${resolveImageUrl(UKM_DATA.fotoWebsite?.defaultImage)}';">
                <span class="article-badge">${art.category}</span>
            </div>
            <div class="article-content">
                <div class="article-meta">
                    <span><i class="fa-regular fa-calendar"></i> ${art.date}</span>
                    <span><i class="fa-regular fa-clock"></i> ${art.readTime}</span>
                </div>
                <h3 class="article-title">${art.title}</h3>
                <p class="article-excerpt">${art.summary}</p>
                <div class="article-footer" style="margin-top: auto;">
                    <span class="article-author"><i class="fa-regular fa-user"></i> ${art.author}</span>
                    <span style="font-weight: 600; font-size: 0.85rem; color: var(--text-primary);">${isEn ? I18N_DICT.EN.dyn_read : 'Baca &rarr;'}</span>
                </div>
            </div>
        </div>
    `).join('');
}

/* --- 11. Render & Filter Artikel Ilmiah --- */
let currentArticleCategory = 'all';

function renderArticles(category = 'all', searchKeyword = '') {
    const articlesGrid = document.getElementById('articlesGrid');
    if (!articlesGrid || !UKM_DATA.articles) return;

    const isEn = getCurrentLang() === 'EN';
    currentArticleCategory = category;

    // Filter by category
    let filtered = UKM_DATA.articles;
    if (category !== 'all') {
        filtered = filtered.filter(art => art.category.toLowerCase() === category.toLowerCase());
    }

    // Filter by search keyword
    if (searchKeyword.trim() !== '') {
        const kw = searchKeyword.toLowerCase();
        filtered = filtered.filter(art =>
            art.title.toLowerCase().includes(kw) ||
            art.summary.toLowerCase().includes(kw) ||
            art.content.toLowerCase().includes(kw) ||
            art.author.toLowerCase().includes(kw)
        );
    }

    if (filtered.length === 0) {
        articlesGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-muted);">
                <i class="fa-solid fa-newspaper" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>${isEn ? I18N_DICT.EN.dyn_no_articles : 'Tidak ada artikel yang cocok dengan pencarian Anda.'}</p>
            </div>
        `;
        return;
    }

    articlesGrid.innerHTML = filtered.map(art => `
        <div class="article-card">
            <div class="article-thumb">
                <img src="${resolveImageUrl(art.image)}" alt="${art.title}" loading="lazy" onerror="this.onerror=null; this.src='${resolveImageUrl(UKM_DATA.fotoWebsite?.defaultImage)}';">
                <span class="article-badge">${art.category}</span>
            </div>
            <div class="article-content">
                <div class="article-meta">
                    <span><i class="fa-regular fa-calendar"></i> ${art.date}</span>
                    <span><i class="fa-regular fa-clock"></i> ${art.readTime}</span>
                </div>
                <h3 class="article-title">${art.title}</h3>
                <p class="article-excerpt">${art.summary}</p>
                <div class="article-footer">
                    <span class="article-author"><i class="fa-regular fa-user"></i> ${art.author}</span>
                    <button class="btn-read-more" data-article-id="${art.id}">${isEn ? I18N_DICT.EN.dyn_read_more : 'Baca Selengkapnya &rarr;'}</button>
                </div>
            </div>
        </div>
    `).join('');

    // Update filter button active states
    document.querySelectorAll('#articles .filter-btn').forEach(btn => {
        if (btn.dataset.filter === category) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    if (lenisInstance) lenisInstance.resize();
}


/* --- 13. Modal Events & Toast Notification --- */
function initModalEvents() {
    const modal = document.getElementById('articleModal');
    if (!modal) return;

    modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.classList.contains('modal-close')) {
            closeArticleModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('show')) {
            closeArticleModal();
        }
    });
}

function openArticleModal(articleId) {
    const modal = document.getElementById('articleModal');
    const body = document.getElementById('modalBody');
    if (!modal || !body || !UKM_DATA.articles) return;

    const article = UKM_DATA.articles.find(a => a.id === articleId);
    if (!article) return;

    const pdfBannerHtml = article.pdfUrl ? `
        <div style="margin: 1.5rem 0; padding: 1.25rem; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
            <div style="display: flex; align-items: center; gap: 1rem;">
                <i class="fa-solid fa-file-pdf" style="font-size: 2.2rem; color: #ef4444;"></i>
                <div>
                    <h4 style="margin: 0; font-size: 1.05rem; font-weight: 700; color: var(--text-primary); font-family: 'Outfit', sans-serif;">Dokumen PDF / Jurnal Ilmiah</h4>
                    <span style="font-size: 0.82rem; color: var(--text-muted);">Klik tombol di samping untuk membaca atau mengunduh dokumen lengkap.</span>
                </div>
            </div>
            <a href="${article.pdfUrl}" target="_blank" class="btn btn-primary" style="display: inline-flex; align-items: center; gap: 0.5rem; text-decoration: none; padding: 0.6rem 1.25rem;">
                <i class="fa-solid fa-download"></i>
                <span>Buka / Unduh PDF</span>
            </a>
        </div>
    ` : '';

    body.innerHTML = `
        <div class="modal-article-header">
            <span class="article-badge" style="position: static; display: inline-block; margin-bottom: 0.75rem;">${article.category}</span>
            <h2 style="font-family: 'Outfit', sans-serif; font-size: 1.8rem; font-weight: 700; color: var(--text-primary); margin-bottom: 1rem; line-height: 1.3;">${article.title}</h2>
            <div class="article-meta" style="font-size: 0.9rem; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem;">
                <span><i class="fa-regular fa-user"></i> ${article.author}</span>
                <span><i class="fa-regular fa-calendar"></i> ${article.date}</span>
                <span><i class="fa-regular fa-clock"></i> ${article.readTime}</span>
            </div>
        </div>
        <div class="modal-article-image">
            <img src="${resolveImageUrl(article.image)}" alt="${article.title}" loading="lazy" onerror="this.onerror=null; this.src='${resolveImageUrl(UKM_DATA.fotoWebsite?.defaultImage)}';">
        </div>
        <div class="modal-article-text">
            ${article.content}
            ${pdfBannerHtml}
        </div>
        <div class="modal-article-footer">
            <div style="display: flex; gap: 0.5rem; align-items: center;">
                <span style="font-size: 0.85rem; color: var(--text-muted);">Bagikan artikel:</span>
                <button class="social-btn" onclick="shareArticleLink('${article.id}')" title="Salin Tautan" aria-label="Salin tautan artikel"><i class="fa-solid fa-link"></i></button>
                ${article.webLink ? `<a href="${article.webLink.startsWith('http') ? article.webLink : 'https://' + article.webLink}" target="_blank" class="btn btn-primary" style="padding: 0.4rem 1rem; font-size: 0.85rem; display: inline-flex; align-items: center; gap: 0.4rem; text-decoration: none; border-radius: 50px; margin-left: 0.5rem;"><i class="fa-solid fa-globe"></i> Link</a>` : ''}
            </div>
            <button class="btn btn-secondary" onclick="closeArticleModal()">
                <i class="fa-solid fa-check"></i>
                <span>Selesai Membaca</span>
            </button>
        </div>
    `;

    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
    if (lenisInstance) lenisInstance.stop();
}

function closeArticleModal() {
    const modal = document.getElementById('articleModal');
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';
        if (lenisInstance) lenisInstance.start();
    }
}

/* --- Helper: Share & Toast Notification --- */
function showToast(message) {
    const toast = document.getElementById('toastNotification');
    const msgEl = document.getElementById('toastMessage');
    if (!toast || !msgEl) {
        alert(message);
        return;
    }
    msgEl.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

function shareArticleLink(articleId) {
    const url = window.location.origin + window.location.pathname + '?read=' + encodeURIComponent(articleId) + '#articles';
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => {
            showToast('Tautan langsung artikel ini berhasil disalin!');
        }).catch(() => {
            showToast('Tautan artikel: ' + url);
        });
    } else {
        showToast('Tautan artikel: ' + url);
    }
}

function checkAndOpenDirectArticle() {
    const params = new URLSearchParams(window.location.search);
    const articleId = params.get('read') || params.get('baca') || params.get('article') || params.get('id');
    if (articleId && typeof UKM_DATA !== 'undefined' && UKM_DATA.articles) {
        const found = UKM_DATA.articles.find(a => a.id === articleId);
        if (found) {
            switchTab('articles');
            setTimeout(() => {
                openArticleModal(articleId);
            }, 100);
        }
    }
}

/* --- 14. Google Sheets Blog Auto-Sync --- */
function initGoogleSheetsBlog() {
    if (typeof GOOGLE_SHEETS_CSV_URL === 'undefined' || !GOOGLE_SHEETS_CSV_URL || GOOGLE_SHEETS_CSV_URL.trim() === '') return;

    // Gunakan timestamp untuk mencegah browser menyimpan cache lama (Cache Busting)
    const noCacheUrl = GOOGLE_SHEETS_CSV_URL + (GOOGLE_SHEETS_CSV_URL.includes('?') ? '&' : '?') + 't=' + new Date().getTime();

    fetch(noCacheUrl, { cache: 'no-store' })
        .then(response => response.text())
        .then(csvText => {
            const rows = parseCSV(csvText);
            if (rows && rows.length > 1) {
                const headers = rows[0].map(h => h.trim().toLowerCase());
                const newArticles = [];
                for (let i = 1; i < rows.length; i++) {
                    const row = rows[i];
                    if (!row || !row.join('').trim()) continue;

                    const artObj = {
                        id: "gs-" + i,
                        title: "",
                        category: "Berita UKM",
                        author: "Tim UKM IPTEK",
                        date: "Baru rilis",
                        readTime: "3 menit",
                        image: "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80",
                        summary: "",
                        content: "",
                        pdfUrl: "",
                        webLink: ""
                    };

                    headers.forEach((h, idx) => {
                        const val = (row[idx] || "").trim();
                        if (h.includes("title") || h.includes("judul")) artObj.title = val;
                        else if (h.includes("cat") || h.includes("kategori")) artObj.category = val || artObj.category;
                        else if (h.includes("auth") || h.includes("penulis")) artObj.author = val || artObj.author;
                        else if (h.includes("date") || h.includes("tanggal")) artObj.date = val || artObj.date;
                        else if (h.includes("time") || h.includes("waktu")) artObj.readTime = val || artObj.readTime;
                        else if (h.includes("pdf") || h.includes("jurnal") || h.includes("unduh") || h.includes("berkas") || h.includes("file")) artObj.pdfUrl = val;
                        else if (h === "link" || h.includes("link tes") || h.includes("link web") || h.includes("web tes") || h === "demo" || h === "prototype") artObj.webLink = val;
                        else if (h.includes("img") || h.includes("image") || h.includes("foto") || h.includes("gambar") || h.includes("photo") || h.includes("url") || h.includes("link") || h.includes("poster") || h.includes("thumb") || h.includes("dok") || h.includes("doc") || h.includes("pic") || h.includes("media")) {
                            if (val) {
                                artObj.image = resolveImageUrl(val);
                            }
                        }
                        else if (h.includes("sum") || h.includes("ringkasan")) artObj.summary = val || artObj.summary;
                        else if (h.includes("cont") || h.includes("isi") || h.includes("artikel") || h.includes("body")) artObj.content = `<p>${val.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>')}</p>`;
                    });

                    if (!artObj.summary && artObj.content) {
                        const plainText = artObj.content.replace(/<[^>]*>?/gm, '');
                        artObj.summary = plainText.substring(0, 120) + '...';
                    }

                    // Hitung otomatis perkiraan waktu baca (200 kata/menit) jika tidak ada kolom khusus di Google Sheets
                    if (artObj.readTime === "3 menit" && artObj.content) {
                        const plainTextWords = artObj.content.replace(/<[^>]*>?/gm, '').trim().split(/\s+/).filter(w => w.length > 0);
                        if (plainTextWords.length > 0) {
                            const estMinutes = Math.max(1, Math.ceil(plainTextWords.length / 200));
                            artObj.readTime = estMinutes + " menit";
                        }
                    }

                    if (artObj.title) newArticles.push(artObj);
                }

                if (newArticles.length > 0) {
                    // Filter artikel statis agar tidak duplikat dengan artikel otomatis Google Sheets
                    const staticArticles = UKM_DATA.articles.filter(a => !a.id.startsWith("gs-"));
                    UKM_DATA.articles = [...newArticles, ...staticArticles];
                    if (typeof currentArticleCategory !== 'undefined') {
                        renderArticles(currentArticleCategory);
                    } else {
                        renderArticles('all');
                    }
                    checkAndOpenDirectArticle();
                }
            }
        })
        .catch(err => console.log("Gagal memuat artikel dari Google Sheets:", err));
}

function parseCSV(str) {
    const arr = [];
    let quote = false;
    let col = 0, row = 0;
    for (let c = 0; c < str.length; c++) {
        let cc = str[c], nc = str[c + 1];
        arr[row] = arr[row] || [];
        arr[row][col] = arr[row][col] || '';

        if (cc == '"' && quote && nc == '"') { arr[row][col] += cc; ++c; continue; }
        if (cc == '"') { quote = !quote; continue; }
        if (cc == ',' && !quote) { ++col; continue; }
        if (cc == '\r' && nc == '\n' && !quote) { ++row; col = 0; ++c; continue; }
        if (cc == '\n' && !quote) { ++row; col = 0; continue; }
        if (cc == '\r' && !quote) { ++row; col = 0; continue; }
        arr[row][col] += cc;
    }
    return arr;
}

/* --- Hero Image Sequence (Canvas Scrollytelling) --- */
let heroSequenceState = {
    isTracking: false,
    animationFrameId: null,
    currentFrameIndex: 0,
    targetFrameIndex: 0,
    exactFrame: 0,
    frames: [],
    loadedCount: 0,
    totalFrames: 105,
    canvas: null,
    ctx: null,
    heroSection: null
};

function initHeroImageSequence() {
    const canvas = document.getElementById('heroSequenceCanvas');
    const heroSection = document.getElementById('minimalHero');
    if (!canvas || !heroSection) return;

    heroSequenceState.canvas = canvas;
    heroSequenceState.ctx = canvas.getContext('2d');
    heroSequenceState.heroSection = heroSection;
    heroSequenceState.frames = new Array(heroSequenceState.totalFrames);

    const getFramePath = (index) => {
        const num = String(index + 1).padStart(3, '0');
        return `Sequance/ezgif-frame-${num}.jpg`;
    };

    const resizeCanvas = () => {
        const width = heroSection.clientWidth || window.innerWidth;
        const height = heroSection.clientHeight || (window.innerHeight - 60);
        if (width === 0 || height === 0) return;

        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            heroSequenceState.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            renderFrame(heroSequenceState.currentFrameIndex);
        }
    };

    const renderFrame = (index) => {
        const img = heroSequenceState.frames[index];
        if (!img || !img.complete || img.naturalWidth === 0) {
            // If exact target frame isn't loaded yet during rapid scrolling, fallback to nearest loaded frame
            let bestIndex = index;
            for (let offset = 1; offset < 30; offset++) {
                if (heroSequenceState.frames[index - offset] && heroSequenceState.frames[index - offset].complete && heroSequenceState.frames[index - offset].naturalWidth > 0) {
                    bestIndex = index - offset;
                    break;
                }
                if (heroSequenceState.frames[index + offset] && heroSequenceState.frames[index + offset].complete && heroSequenceState.frames[index + offset].naturalWidth > 0) {
                    bestIndex = index + offset;
                    break;
                }
            }
            const backupImg = heroSequenceState.frames[bestIndex];
            if (!backupImg || !backupImg.complete || backupImg.naturalWidth === 0) return;
            drawImgToCanvas(backupImg);
            return;
        }
        drawImgToCanvas(img);
    };

    const drawImgToCanvas = (img) => {
        const width = heroSection.clientWidth || window.innerWidth;
        const height = heroSection.clientHeight || (window.innerHeight - 60);
        heroSequenceState.ctx.clearRect(0, 0, width, height);

        const imgRatio = img.naturalWidth / img.naturalHeight;
        const canvasRatio = width / height;
        let drawWidth, drawHeight, startX, startY;

        if (canvasRatio > imgRatio) {
            drawWidth = width;
            drawHeight = width / imgRatio;
            startX = 0;
            startY = (height - drawHeight) / 2;
        } else {
            drawHeight = height;
            drawWidth = height * imgRatio;
            startX = (width - drawWidth) / 2;
            startY = 0;
        }

        heroSequenceState.ctx.drawImage(img, startX, startY, drawWidth, drawHeight);
    };

    const updateScrollTarget = () => {
        const wrapper = document.getElementById('heroSequenceWrapper');
        const scrollY = (lenisInstance && typeof lenisInstance.scroll === 'number')
            ? lenisInstance.scroll
            : (window.scrollY || window.pageYOffset || 0);
        const maxScroll = wrapper ? Math.max(1, wrapper.offsetHeight - window.innerHeight) : (heroSection.offsetHeight || (window.innerHeight - 60));
        const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
        heroSequenceState.targetFrameIndex = Math.round(progress * (heroSequenceState.totalFrames - 1));
    };

    const animate = () => {
        if (!heroSequenceState.isTracking) return;

        // Smooth LERP (Linear Interpolation) damping for fluid cinematic frame transition on scroll
        const diff = heroSequenceState.targetFrameIndex - heroSequenceState.exactFrame;
        if (Math.abs(diff) > 0.05) {
            heroSequenceState.exactFrame += diff * 0.18;
            const frameToRender = Math.round(heroSequenceState.exactFrame);
            if (frameToRender !== heroSequenceState.currentFrameIndex) {
                heroSequenceState.currentFrameIndex = Math.min(heroSequenceState.totalFrames - 1, Math.max(0, frameToRender));
                renderFrame(heroSequenceState.currentFrameIndex);
            }
        } else if (heroSequenceState.currentFrameIndex !== heroSequenceState.targetFrameIndex) {
            heroSequenceState.currentFrameIndex = heroSequenceState.targetFrameIndex;
            heroSequenceState.exactFrame = heroSequenceState.targetFrameIndex;
            renderFrame(heroSequenceState.currentFrameIndex);
        }

        heroSequenceState.animationFrameId = requestAnimationFrame(animate);
    };

    const startTracking = () => {
        if (!heroSequenceState.isTracking && heroSequenceState.loadedCount > 0) {
            heroSequenceState.isTracking = true;
            updateScrollTarget();
            heroSequenceState.animationFrameId = requestAnimationFrame(animate);
        }
    };

    const stopTracking = () => {
        heroSequenceState.isTracking = false;
        if (heroSequenceState.animationFrameId) {
            cancelAnimationFrame(heroSequenceState.animationFrameId);
            heroSequenceState.animationFrameId = null;
        }
    };

    heroSequenceState.startTracking = startTracking;
    heroSequenceState.stopTracking = stopTracking;
    heroSequenceState.resizeCanvas = resizeCanvas;
    heroSequenceState.updateScrollTarget = updateScrollTarget;

    // Load frame 1 immediately for instant display
    const firstImg = new Image();
    firstImg.src = getFramePath(0);
    firstImg.onload = () => {
        heroSequenceState.frames[0] = firstImg;
        heroSequenceState.loadedCount++;
        resizeCanvas();
        renderFrame(0);
        startTracking();
        preloadRemainingFrames();
    };

    const preloadRemainingFrames = () => {
        for (let i = 1; i < heroSequenceState.totalFrames; i++) {
            const img = new Image();
            img.src = getFramePath(i);
            img.onload = () => {
                heroSequenceState.frames[i] = img;
                heroSequenceState.loadedCount++;
                // If we are sitting on a target frame that just finished loading, re-render
                if (i === heroSequenceState.currentFrameIndex) {
                    renderFrame(i);
                }
            };
            img.onerror = () => {
                if (i < heroSequenceState.totalFrames) {
                    heroSequenceState.totalFrames = i;
                }
            };
        }
    };

    window.addEventListener('scroll', () => {
        if (heroSequenceState.isTracking) {
            updateScrollTarget();
        }
    }, { passive: true });

    window.addEventListener('resize', debounce(() => {
        if (heroSequenceState.resizeCanvas) {
            heroSequenceState.resizeCanvas();
            updateScrollTarget();
        }
    }, 150));

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const homeTab = document.getElementById('tab-home');
                    if (homeTab && homeTab.classList.contains('active')) {
                        startTracking();
                    }
                } else {
                    stopTracking();
                }
            });
        }, { threshold: 0.05 });
        const wrapper = document.getElementById('heroSequenceWrapper');
        observer.observe(wrapper || heroSection);
    }
}

function handleHeroSequenceTabChange(tabId) {
    if (!heroSequenceState.canvas) return;
    if (tabId === 'home') {
        if (heroSequenceState.resizeCanvas) heroSequenceState.resizeCanvas();
        if (heroSequenceState.startTracking) heroSequenceState.startTracking();
    } else {
        if (heroSequenceState.stopTracking) heroSequenceState.stopTracking();
    }
}

/* --- Variable Font Cursor Proximity Effect (Hero H1) --- */
function initVariableFontCursorProximity() {
    const container = document.getElementById('minimalHero');
    const textEl = document.querySelector('.minimal-hero-main');
    if (!container || !textEl) return;

    const RADIUS = 120;
    const FROM_WEIGHT = 100;
    const TO_WEIGHT = 900;
    const DEFAULT_WEIGHT = 800; // matches original font-weight

    function splitTextToChars(el) {
        const childNodes = Array.from(el.childNodes);
        el.innerHTML = '';
        const chars = [];
        for (const node of childNodes) {
            if (node.nodeName === 'BR') {
                el.appendChild(document.createElement('br'));
                continue;
            }
            if (node.nodeType === Node.ELEMENT_NODE) {
                const wrapper = document.createElement(node.nodeName);
                if (node.getAttribute('style')) wrapper.setAttribute('style', node.getAttribute('style'));
                if (node.className) wrapper.className = node.className;
                const innerChars = splitTextToChars(node);
                while (node.firstChild) {
                    wrapper.appendChild(node.firstChild);
                }
                el.appendChild(wrapper);
                chars.push(...innerChars);
                continue;
            }
            const text = node.textContent || '';
            const words = text.split(/(\s+)/);
            for (const token of words) {
                if (!token) continue;
                if (/^\s+$/.test(token)) {
                    const space = document.createElement('span');
                    space.textContent = ' ';
                    space.className = 'vfcp-space';
                    el.appendChild(space);
                } else {
                    const wordSpan = document.createElement('span');
                    wordSpan.className = 'vfcp-word';
                    for (const char of token) {
                        const span = document.createElement('span');
                        span.textContent = char;
                        span.className = 'vfcp-char';
                        span.style.fontVariationSettings = "'wght' " + DEFAULT_WEIGHT;
                        wordSpan.appendChild(span);
                        chars.push(span);
                    }
                    el.appendChild(wordSpan);
                }
            }
        }
        return chars;
    }

    let heroChars = splitTextToChars(textEl);

    function fixCharWidths() {
        heroChars.forEach(span => {
            span.style.width = '';
            span.style.fontVariationSettings = "'wght' " + DEFAULT_WEIGHT;
        });
        const widths = heroChars.map(span => span.getBoundingClientRect().width);
        heroChars.forEach((span, i) => {
            if (widths[i] > 0) {
                span.style.width = widths[i] + 'px';
                span.style.textAlign = 'center';
            }
        });
    }

    fixCharWidths();

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            fixCharWidths();
        });
    }

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            fixCharWidths();
        }, 100);
    });

    let rafId = null;
    let currentMouseX = 0;
    let currentMouseY = 0;

    function updateWeights() {
        for (let i = 0; i < heroChars.length; i++) {
            const span = heroChars[i];
            const rect = span.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dist = Math.sqrt(
                (currentMouseX - cx) * (currentMouseX - cx) +
                (currentMouseY - cy) * (currentMouseY - cy)
            );
            // Invert: chars near cursor become THIN, far chars stay bold
            const proximity = Math.max(0, 1 - dist / RADIUS);
            const weight = DEFAULT_WEIGHT - (DEFAULT_WEIGHT - FROM_WEIGHT) * proximity;
            span.style.fontVariationSettings = "'wght' " + Math.round(weight);
        }
    }

    function onMouseMove(e) {
        currentMouseX = e.clientX;
        currentMouseY = e.clientY;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(updateWeights);
    }

    function onMouseLeave() {
        if (rafId) cancelAnimationFrame(rafId);
        heroChars.forEach(span => {
            span.style.fontVariationSettings = "'wght' " + DEFAULT_WEIGHT;
        });
    }

    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('mouseleave', onMouseLeave);

    // Re-init chars after language switch (i18n replaces innerHTML)
    const origApplyLang = window.applyLanguage;
    window.applyLanguage = function (lang) {
        origApplyLang(lang);
        setTimeout(() => {
            heroChars = splitTextToChars(textEl);
            fixCharWidths();
        }, 50);
    };
}
