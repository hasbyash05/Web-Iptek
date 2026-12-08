// kabinet-showcase.js — Clean Still Interactive Stage for Kabinet Panacea
// Completely still 3D Goddess Panacea artwork with silky LERP-smoothed cursor color illumination
// and invisible anatomical hover zones (Herbal Chalice, Goddess Panacea, Rod of Asclepius)
// that reveal info on hover and disappear cleanly when not hovered.

(function () {
    'use strict';

    // Anatomical hit zones mapped directly to img/panacea-3d-hero.jpg (16:9)
    // Coordinates are in image-normalized % (left, top, width, height)
    const ZONES = [
        { id: 'chalice', artiIndex: 3, left: 27, top: 28, width: 17, height: 42 },
        { id: 'goddess', artiIndex: 2, left: 44, top: 8, width: 25, height: 86 },
        { id: 'asclepius', artiIndex: 4, left: 71, top: 20, width: 17, height: 76 }
    ];

    let state = {
        activeZoneId: null,
        isHoveringStage: false,
        targetX: 50,
        targetY: 50,
        curX: 50,
        curY: 50,
        rafId: null
    };

    function isEn() {
        return typeof window.getCurrentLang === 'function' && window.getCurrentLang() === 'EN';
    }

    function getContent() {
        const en = isEn();
        const kab = (typeof UKM_DATA !== 'undefined' && UKM_DATA.kabinet) ? UKM_DATA.kabinet : {};
        const i18nEn = (typeof I18N_DICT !== 'undefined' && I18N_DICT.EN) ? I18N_DICT.EN : {};
        const arti = en && Array.isArray(i18nEn.dyn_kabinet_arti)
            ? i18nEn.dyn_kabinet_arti
            : (Array.isArray(kab.artiLogo) ? kab.artiLogo : []);
        const desc = en && i18nEn.dyn_kabinet_desc
            ? i18nEn.dyn_kabinet_desc
            : (kab.description || '');

        return {
            name: kab.name || 'Kabinet Panacea',
            periode: en ? 'Period 2025–2026' : (kab.periode || 'Periode 2025-2026'),
            desc,
            arti,
            filosofiHeading: en ? 'Cabinet Philosophy & Description' : 'Filosofi & Deskripsi Kabinet'
        };
    }

    function initKabinetShowcase() {
        const root = document.getElementById('kabinetShowcaseRoot');
        if (!root) return;

        render(root);
        bindEvents(root);
        startSmoothAuraLoop(root);

        if (window.lenis && typeof window.lenis.resize === 'function') {
            window.lenis.resize();
        }
    }

    function render(root) {
        const data = getContent();

        const zonesHtml = ZONES.map((z) => {
            const item = data.arti[z.artiIndex] || {};
            const title = typeof item === 'string' ? z.id : (item.title || z.id);
            return `
                <div class="pan-hover-zone"
                     data-zone="${z.id}"
                     style="left:${z.left}%; top:${z.top}%; width:${z.width}%; height:${z.height}%;"
                     role="button"
                     tabindex="0"
                     aria-label="${title}">
                </div>
            `;
        }).join('');

        root.innerHTML = `
            <div class="pan-page">
                <!-- Completely Still 3D Goddess Panacea Stage with Side Title, Smooth Cursor Color-Shift & Hover Info -->
                <div class="pan-stage" id="panStage">
                    <div class="pan-still-frame" id="panStillFrame">
                        <img src="img/panacea-3d-hero.jpg"
                             alt="Dewi Panacea — Kabinet Panacea UKM IPTEK STIKES Semarang"
                             class="pan-img pan-img--base"
                             draggable="false">
                        <img src="img/panacea-3d-hero.jpg"
                             alt=""
                             aria-hidden="true"
                             class="pan-img pan-img--chroma"
                             id="panChromaImg"
                             draggable="false">
                        <div class="pan-color-glow" id="panColorGlow" aria-hidden="true"></div>

                        <!-- Invisible Anatomical Hover Zones (Chalice, Goddess, Rod of Asclepius) -->
                        <div class="pan-zones-layer">
                            ${zonesHtml}
                        </div>
                    </div>

                    <!-- Seamless feathered top & bottom gradients -->
                    <div class="pan-edge-fade pan-edge-fade--top" aria-hidden="true"></div>
                    <div class="pan-edge-fade pan-edge-fade--bottom" aria-hidden="true"></div>

                    <!-- Sacred Side Title Positioned Beside Goddess Panacea (Left Space) -->
                    <header class="pan-side-title">
                        <span class="pan-period-label">${data.periode}</span>
                        <h1 class="pan-title-heading">
                            <span>KABINET</span>
                            <span>PANACEA</span>
                        </h1>
                        <div class="pan-title-rule" aria-hidden="true"></div>
                    </header>

                    <!-- Dynamic Hover Info Veil (Hidden by default; appears ONLY when hovering Chalice / Goddess / Staff) -->
                    <div class="pan-hover-info" id="panHoverInfo" aria-live="polite" aria-hidden="true">
                        <h3 class="pan-hover-title" id="panHoverTitle"></h3>
                        <p class="pan-hover-desc" id="panHoverDesc"></p>
                    </div>
                </div>

                <!-- Clean Cabinet Philosophy Section Below -->
                <section class="pan-section">
                    <h3 class="section-heading">${data.filosofiHeading}</h3>
                    <p class="pan-filosofi-text">${data.desc}</p>
                </section>
            </div>
        `;
    }

    function showZoneInfo(root, zoneId) {
        const infoEl = root.querySelector('#panHoverInfo');
        const titleEl = root.querySelector('#panHoverTitle');
        const descEl = root.querySelector('#panHoverDesc');

        if (!zoneId) {
            state.activeZoneId = null;
            if (infoEl) {
                infoEl.classList.remove('is-visible');
                infoEl.setAttribute('aria-hidden', 'true');
            }
            return;
        }

        const zone = ZONES.find((z) => z.id === zoneId);
        if (!zone) return;

        state.activeZoneId = zoneId;
        const data = getContent();
        const item = data.arti[zone.artiIndex] || {};
        const title = typeof item === 'string' ? '' : (item.title || '');
        const desc = typeof item === 'string' ? item : (item.description || '');

        if (titleEl) titleEl.textContent = title;
        if (descEl) descEl.textContent = desc;

        if (infoEl) {
            infoEl.classList.add('is-visible');
            infoEl.setAttribute('aria-hidden', 'false');
        }
    }

    function bindEvents(root) {
        const stage = root.querySelector('#panStage');
        const frame = root.querySelector('#panStillFrame');

        if (stage && frame) {
            let touchFadeTimer = null;
            const updatePoint = (e, immediate = false) => {
                if (touchFadeTimer) {
                    clearTimeout(touchFadeTimer);
                    touchFadeTimer = null;
                }
                const rect = frame.getBoundingClientRect();
                const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                state.targetX = px;
                state.targetY = py;
                if (immediate) {
                    state.curX = px;
                    state.curY = py;
                    stage.style.setProperty('--mx', `${px.toFixed(2)}%`);
                    stage.style.setProperty('--my', `${py.toFixed(2)}%`);
                }
                state.isHoveringStage = true;
                stage.classList.add('is-hovering');
            };

            stage.addEventListener('pointerdown', (e) => {
                updatePoint(e, e.pointerType === 'touch');
            });

            stage.addEventListener('pointermove', (e) => {
                if (e.pointerType === 'touch' && e.buttons === 0) return;
                updatePoint(e, false);
            });

            stage.addEventListener('pointerleave', () => {
                state.isHoveringStage = false;
                stage.classList.remove('is-hovering');
                showZoneInfo(root, null);
            });

            stage.addEventListener('pointerup', (e) => {
                if (e.pointerType === 'touch') {
                    touchFadeTimer = setTimeout(() => {
                        state.isHoveringStage = false;
                        stage.classList.remove('is-hovering');
                    }, 1200);
                }
            });

            stage.addEventListener('pointercancel', () => {
                state.isHoveringStage = false;
                stage.classList.remove('is-hovering');
            });

            // Tapping outside zones on touch devices dismisses info
            stage.addEventListener('click', (e) => {
                if (!e.target.closest('.pan-hover-zone')) {
                    showZoneInfo(root, null);
                }
            });
        }

        root.querySelectorAll('.pan-hover-zone').forEach((zoneEl) => {
            const zid = zoneEl.getAttribute('data-zone');

            zoneEl.addEventListener('pointerenter', (e) => {
                if (e.pointerType === 'touch') return;
                showZoneInfo(root, zid);
            });

            zoneEl.addEventListener('pointerleave', (e) => {
                if (e.pointerType === 'touch') return;
                if (state.activeZoneId === zid) {
                    showZoneInfo(root, null);
                }
            });

            // Touch / keyboard support
            zoneEl.addEventListener('click', (e) => {
                e.stopPropagation();
                showZoneInfo(root, state.activeZoneId === zid ? null : zid);
            });

            zoneEl.addEventListener('focus', () => showZoneInfo(root, zid));
            zoneEl.addEventListener('blur', () => {
                if (state.activeZoneId === zid) showZoneInfo(root, null);
            });
        });
    }

    function startSmoothAuraLoop(root) {
        if (state.rafId) cancelAnimationFrame(state.rafId);

        const tick = () => {
            const sub = document.getElementById('sub-kabinet');
            const stage = root.querySelector('#panStage');
            if (sub && sub.classList.contains('active') && stage) {
                // Silky LERP damping for cursor spotlight coordinates
                state.curX += (state.targetX - state.curX) * 0.09;
                state.curY += (state.targetY - state.curY) * 0.09;
                stage.style.setProperty('--mx', `${state.curX.toFixed(2)}%`);
                stage.style.setProperty('--my', `${state.curY.toFixed(2)}%`);
            }
            state.rafId = requestAnimationFrame(tick);
        };

        state.rafId = requestAnimationFrame(tick);
    }

    window.initKabinetShowcase = initKabinetShowcase;
    window.refreshKabinetShowcase = function () {
        const root = document.getElementById('kabinetShowcaseRoot');
        if (!root) return;
        render(root);
        bindEvents(root);
        if (state.activeZoneId) showZoneInfo(root, state.activeZoneId);
    };
})();
