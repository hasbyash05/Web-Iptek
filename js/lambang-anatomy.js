// lambang-anatomy.js — Interactive Isometric Exploded Anatomy for Lambang UKM IPTEK STIKES Semarang
// Inspired by wheresryan22/anatomy: solid isometric layers, four-tone shading, staggered springs, and interactive part inspection.

(function () {
    'use strict';

    const ISO_ELEVATION = 34 * (Math.PI / 180); // 34 deg tilt for readable medallion relief + clear vertical explosion
    const SIN_E = Math.sin(ISO_ELEVATION);
    const COS_E = Math.cos(ISO_ELEVATION);

    // Center of SVG viewBox (0 0 680 490)
    const CX = 340;
    const CY = 328;

    // Project 3D world point (x, y, z) -> 2D SVG point [px, py]
    // x: right, y: down-forward on medallion plane, z: up along explode axis
    function proj(x, y, z) {
        return [
            +(CX + x).toFixed(2),
            +(CY + y * SIN_E - z * COS_E).toFixed(2)
        ];
    }

    function ptsToPath(pts, close = true) {
        if (!pts.length) return '';
        let d = `M${pts[0][0]},${pts[0][1]}`;
        for (let i = 1; i < pts.length; i++) {
            d += `L${pts[i][0]},${pts[i][1]}`;
        }
        return close ? d + 'Z' : d;
    }

    // Generate circle points in XY plane at height z
    function circlePts(r, z, steps = 72, cx = 0, cy = 0) {
        const out = [];
        for (let i = 0; i < steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            out.push(proj(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z));
        }
        return out;
    }

    // Generate rotated ellipse points in XY plane at height z
    function ellipsePts(rx, ry, rotDeg, z, steps = 72, cx = 0, cy = 0) {
        const rad = (rotDeg * Math.PI) / 180;
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        const out = [];
        for (let i = 0; i < steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            const lx = Math.cos(a) * rx;
            const ly = Math.sin(a) * ry;
            const x = cx + lx * c - ly * s;
            const y = cy + lx * s + ly * c;
            out.push(proj(x, y, z));
        }
        return out;
    }

    // Build a 3D cylindrical slab (disc) with 4-tone shaded front side wall + top face
    function buildDiscSolid(r, z0, z1, opts = {}) {
        const steps = opts.steps || 72;
        const cx = opts.cx || 0;
        const cy = opts.cy || 0;
        const topClass = opts.topClass || 'anat-top';
        const strokeClass = opts.strokeClass || 'anat-edge';
        const shadePrefix = opts.shadePrefix || 'anat-shade';

        let html = '';

        // Front side wall spans angle 0..PI (y >= 0, facing viewer)
        const half = Math.floor(steps / 2);
        for (let i = 0; i < half; i++) {
            const a0 = (i / half) * Math.PI;
            const a1 = ((i + 1) / half) * Math.PI;
            const am = (a0 + a1) * 0.5;
            // 4-tone shading based on facing angle (light from top-left)
            const light = Math.cos(am - Math.PI * 0.72);
            let shade = 1;
            if (light > 0.45) shade = 3;
            else if (light > 0.0) shade = 2;
            else if (light > -0.45) shade = 1;
            else shade = 0;

            const p00 = proj(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, z0);
            const p10 = proj(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, z0);
            const p11 = proj(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, z1);
            const p01 = proj(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, z1);
            html += `<path class="${shadePrefix}" data-shade="${shade}" d="${ptsToPath([p00, p10, p11, p01])}"/>`;
        }

        // Bottom front rim outline
        const botArc = [];
        for (let i = 0; i <= half; i++) {
            const a = (i / half) * Math.PI;
            botArc.push(proj(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z0));
        }
        html += `<path class="${strokeClass}" d="${ptsToPath(botArc, false)}"/>`;

        // Side silhouette verticals at a=0 and a=PI
        const l0 = proj(cx - r, cy, z0);
        const l1 = proj(cx - r, cy, z1);
        const r0 = proj(cx + r, cy, z0);
        const r1 = proj(cx + r, cy, z1);
        html += `<path class="${strokeClass}" d="M${l0[0]},${l0[1]}L${l1[0]},${l1[1]}M${r0[0]},${r0[1]}L${r1[0]},${r1[1]}"/>`;

        // Top face
        const topPts = circlePts(r, z1, steps, cx, cy);
        html += `<path class="${topClass}" d="${ptsToPath(topPts)}"/>`;
        html += `<path class="${strokeClass}" d="${ptsToPath(topPts)}"/>`;

        return html;
    }

    // Build an isometric ring (annulus) on top face at height z with optional extrusion thickness
    function buildRingRelief(rOuter, rInner, z0, z1, opts = {}) {
        const steps = opts.steps || 72;
        const fillClass = opts.fillClass || 'anat-ink-fill';
        const sideClass = opts.sideClass || 'anat-ink-side';
        const edgeClass = opts.edgeClass || 'anat-ink-edge';

        let html = '';

        // Outer front wall (if z1 > z0)
        if (z1 > z0) {
            const half = Math.floor(steps / 2);
            const wall = [];
            for (let i = 0; i <= half; i++) {
                const a = (i / half) * Math.PI;
                wall.push(proj(Math.cos(a) * rOuter, Math.sin(a) * rOuter, z0));
            }
            for (let i = half; i >= 0; i--) {
                const a = (i / half) * Math.PI;
                wall.push(proj(Math.cos(a) * rOuter, Math.sin(a) * rOuter, z1));
            }
            html += `<path class="${sideClass}" d="${ptsToPath(wall)}"/>`;
        }

        // Top annulus using evenodd fill-rule
        const outerPts = circlePts(rOuter, z1, steps);
        const innerPts = circlePts(rInner, z1, steps);
        const d = ptsToPath(outerPts) + ' ' + ptsToPath(innerPts);
        html += `<path class="${fillClass}" fill-rule="evenodd" d="${d}"/>`;
        if (edgeClass) {
            html += `<path class="${edgeClass}" d="${ptsToPath(outerPts)}"/>`;
        }
        return html;
    }

    // Build an elliptical orbital band in 3D relief
    function buildOrbitRelief(rx, ry, rotDeg, thickness, z0, z1, cx = 0, cy = -18) {
        const outerBot = ellipsePts(rx + thickness, ry + thickness, rotDeg, z0, 64, cx, cy);
        const innerBot = ellipsePts(rx - thickness, ry - thickness, rotDeg, z0, 64, cx, cy);
        const outerTop = ellipsePts(rx + thickness, ry + thickness, rotDeg, z1, 64, cx, cy);
        const innerTop = ellipsePts(rx - thickness, ry - thickness, rotDeg, z1, 64, cx, cy);

        return `
            <path class="anat-ink-side" fill-rule="evenodd" d="${ptsToPath(outerBot)} ${ptsToPath(innerBot)}"/>
            <path class="anat-ink-fill" fill-rule="evenodd" d="${ptsToPath(outerTop)} ${ptsToPath(innerTop)}"/>
        `;
    }

    // Build a shaded 3D electron sphere at (cx, cy, z)
    function buildSphere(cx, cy, z, r) {
        const [px, py] = proj(cx, cy, z);
        const [hx, hy] = proj(cx - r * 0.28, cy - r * 0.25, z + r * 0.35);
        return `
            <circle class="anat-sphere-body" cx="${px}" cy="${py}" r="${r}"/>
            <circle class="anat-sphere-rim" cx="${px}" cy="${py}" r="${r}"/>
            <circle class="anat-sphere-hi" cx="${hx}" cy="${hy}" r="${(r * 0.28).toFixed(2)}"/>
        `;
    }

    // Build a 3D extruded rounded strip along a 2D centerline polyline in XY plane
    function buildExtrudedRibbon(pointsXY, halfWidth, z0, z1, fillClass, sideClass) {
        const n = pointsXY.length;
        const left = [];
        const right = [];
        for (let i = 0; i < n; i++) {
            const prev = pointsXY[Math.max(0, i - 1)];
            const next = pointsXY[Math.min(n - 1, i + 1)];
            const dx = next[0] - prev[0];
            const dy = next[1] - prev[1];
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len;
            const ny = dx / len;
            const w = typeof halfWidth === 'function' ? halfWidth(i / (n - 1)) : halfWidth;
            left.push([pointsXY[i][0] + nx * w, pointsXY[i][1] + ny * w]);
            right.push([pointsXY[i][0] - nx * w, pointsXY[i][1] - ny * w]);
        }

        const outlineXY = [...left, ...right.reverse()];
        const botPts = outlineXY.map(([x, y]) => proj(x, y, z0));
        const topPts = outlineXY.map(([x, y]) => proj(x, y, z1));

        return `
            <path class="${sideClass}" d="${ptsToPath(botPts)}"/>
            <path class="${fillClass}" d="${ptsToPath(topPts)}"/>
        `;
    }

    // Sample a smooth cubic bezier curve in XY plane
    function sampleBezierChain(segments, perSeg = 12) {
        const pts = [];
        for (let s = 0; s < segments.length; s++) {
            const [p0, p1, p2, p3] = segments[s];
            const start = s === 0 ? 0 : 1;
            for (let i = start; i <= perSeg; i++) {
                const t = i / perSeg;
                const mt = 1 - t;
                const x = mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];
                const y = mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];
                pts.push([x, y]);
            }
        }
        return pts;
    }

    // Build all 4 interactive emblem assemblies as SVG strings
    function buildEmblemAssemblies() {
        // --- ASSEMBLY 0: Bingkai Lingkaran & Warna Hitam (Base Medallion) ---
        const pinAngles = [0, 90, 180, 270];
        let pinsHtml = '';
        for (const deg of pinAngles) {
            const rad = (deg * Math.PI) / 180;
            const [px, py] = proj(Math.cos(rad) * 141, Math.sin(rad) * 141, 14.5);
            pinsHtml += `<circle class="anat-screw" cx="${px}" cy="${py}" r="1.7"/>`;
        }

        // Isometric text matrix on top face at z = 15
        const [txIptek, tyIptek] = proj(0, 68, 15.2);
        const baseMedallionSvg = `
            ${buildDiscSolid(154, 0, 12, { steps: 80 })}
            ${buildRingRelief(148, 138, 12, 15, { steps: 80 })}
            ${buildRingRelief(131, 126.5, 12, 14.5, { steps: 80 })}
            ${pinsHtml}
            <g transform="translate(${txIptek}, ${tyIptek}) scale(1, ${SIN_E.toFixed(4)})">
                <text class="anat-logo-iptek" x="0" y="0" text-anchor="middle" dominant-baseline="central">IPTEK</text>
            </g>
        `;

        // --- ASSEMBLY 1: Simbol Atom (3 Orbits + 2 Electron Nodes) ---
        const orbitCenterY = -28;
        const atomSvg = `
            ${buildOrbitRelief(86, 31, 0, 2.3, 15, 20, 0, orbitCenterY)}
            ${buildOrbitRelief(82, 30, 56, 2.3, 15, 20, 0, orbitCenterY)}
            ${buildOrbitRelief(82, 30, -56, 2.3, 15, 20, 0, orbitCenterY)}
            ${buildSphere(-22, orbitCenterY - 12, 23, 8.2)}
            ${buildSphere(21, orbitCenterY + 18, 23, 8.2)}
        `;

        // --- ASSEMBLY 2: Warna Merah (Tongkat Merah + Tipografi "STIKES SEMARANG") ---
        const staffPts = [
            [0, -108],
            [0, 32]
        ];
        // Metallic silver needle tip at top of staff
        const tipPts = [
            [0, -124],
            [0, -106]
        ];
        // Collar ring on staff
        const collarPts = [
            [-7.5, -62],
            [7.5, -62]
        ];
        const [txStikes, tyStikes] = proj(0, 96, 21.5);
        const redLayerSvg = `
            ${buildExtrudedRibbon(tipPts, 1.8, 16, 21, 'anat-steel-fill', 'anat-steel-side')}
            ${buildExtrudedRibbon(staffPts, 4.4, 16, 23, 'anat-red-fill', 'anat-red-side')}
            ${buildExtrudedRibbon(collarPts, 2.4, 17, 24.5, 'anat-steel-fill', 'anat-steel-side')}
            <g transform="translate(${txStikes}, ${tyStikes}) scale(1, ${SIN_E.toFixed(4)})">
                <text class="anat-logo-stikes" x="0" y="0" text-anchor="middle" dominant-baseline="central">STIKES SEMARANG</text>
            </g>
        `;

        // --- ASSEMBLY 3: Ular Asclepius (Coiled Black Serpent) ---
        const serpentCenterline = sampleBezierChain([
            // Head near top-left curving right over the staff
            [[-14, -106], [-18, -114], [-4, -116], [2, -105]],
            // Upper coil swinging right
            [[2, -105], [16, -92], [22, -74], [10, -58]],
            // Mid-upper crossing left
            [[10, -58], [-4, -44], [-22, -32], [-18, -14]],
            // Mid-lower swinging right
            [[-18, -14], [-14, 2], [18, 8], [14, 22]],
            // Tail tapering down-left
            [[14, 22], [10, 32], [-4, 34], [-12, 38]]
        ], 14);

        const [headX, headY] = proj(-13, -108, 28);
        const [eyeX, eyeY] = proj(-14.5, -109.5, 29.2);
        const serpentSvg = `
            ${buildExtrudedRibbon(
                serpentCenterline,
                (t) => {
                    if (t < 0.08) return 5.8;
                    if (t > 0.85) return 4.8 * (1 - (t - 0.85) / 0.15) + 1.2;
                    return 4.9;
                },
                21,
                28.5,
                'anat-ink-fill',
                'anat-ink-side'
            )}
            <circle class="anat-ink-fill" cx="${headX}" cy="${headY}" r="5.2"/>
            <circle class="anat-eye-dot" cx="${eyeX}" cy="${eyeY}" r="1.2"/>
        `;

        return [
            { id: 'hitam', svg: baseMedallionSvg, explodeZ: 0, orderIndex: 0 },
            { id: 'atom', svg: atomSvg, explodeZ: 58, orderIndex: 1 },
            { id: 'merah', svg: redLayerSvg, explodeZ: 112, orderIndex: 2 },
            { id: 'asclepius', svg: serpentSvg, explodeZ: 164, orderIndex: 3 }
        ];
    }

    // Build dashed vertical construction guide lines that appear when exploded
    function buildAlignmentGuides() {
        const anchors = [
            [0, -28],      // center axis
            [-141, 0],     // west pin
            [141, 0],      // east pin
            [0, 141]       // south pin
        ];
        return anchors.map(([x, y], idx) => {
            const pBot = proj(x, y, 14);
            const maxZ = idx === 0 ? 192 : 68;
            const pTop = proj(x, y, maxZ);
            return `<line class="anat-guide-line" data-guide="${idx}" x1="${pBot[0]}" y1="${pBot[1]}" x2="${pTop[0]}" y2="${pTop[1]}"/>`;
        }).join('');
    }

    // Metadata for each of the 4 official AD/ART parts (bilingual ID / EN)
    function getPartSpecs() {
        const isEn = typeof window.getCurrentLang === 'function' && window.getCurrentLang() === 'EN';
        const dataLambang = (typeof UKM_DATA !== 'undefined' && Array.isArray(UKM_DATA.lambang)) ? UKM_DATA.lambang : [];

        if (isEn) {
            return [
                {
                    id: 'hitam',
                    code: '01',
                    shortLabel: 'Black Color & Seal',
                    title: 'Black Color & Double Seal Ring',
                    tag: 'STRUCTURE · UNITY',
                    swatch: '#18181b',
                    desc: 'The black color on the circular seal frame, "IPTEK" typography, and emblem structure represents strength, resilience, and unity in advancing UKM IPTEK STIKES Semarang.'
                },
                {
                    id: 'atom',
                    code: '02',
                    shortLabel: 'Atom Symbol',
                    title: 'Atom Symbol & Orbital Rings',
                    tag: 'SCIENCE · TECHNOLOGY',
                    swatch: '#27272a',
                    desc: 'The atom symbol with three intersecting orbits and electron nodes represents science and technology that will continuously evolve over time.'
                },
                {
                    id: 'merah',
                    code: '03',
                    shortLabel: 'Red Color & Staff',
                    title: 'Crimson Red Color & Central Staff',
                    tag: 'SPIRIT · COURAGE',
                    swatch: '#b91c1c',
                    desc: 'The red color on the central staff and "STIKES SEMARANG" inscription represents enthusiasm, passion, and courage in acting and making decisions.'
                },
                {
                    id: 'asclepius',
                    code: '04',
                    shortLabel: 'Rod of Asclepius',
                    title: 'Serpent & Staff (Rod of Asclepius)',
                    tag: 'HEALTH · ELECTROMEDICAL',
                    swatch: '#18181b',
                    desc: 'The serpent coiled around the staff (Rod of Asclepius) symbolizes medical equipment and healthcare, focusing on enhancing the competency of electromedical engineering students.'
                }
            ];
        }

        return [
            {
                id: 'hitam',
                code: '01',
                shortLabel: 'Warna Hitam & Bingkai',
                title: 'Warna Hitam & Bingkai Lingkaran',
                tag: 'STRUKTUR · KEKOMPAKAN',
                swatch: '#18181b',
                desc: dataLambang[3] || 'Warna hitam melambangkan kekuatan dan kekompakan dalam memajukan UKM IPTEK.'
            },
            {
                id: 'atom',
                code: '02',
                shortLabel: 'Simbol Atom',
                title: 'Simbol Atom & Lintasan Orbital',
                tag: 'ILMU · TEKNOLOGI',
                swatch: '#27272a',
                desc: dataLambang[0] || 'Simbol atom melambangkan ilmu pengetahuan dan teknologi yang akan terus berkembang seiring dengan berjalannya waktu.'
            },
            {
                id: 'merah',
                code: '03',
                shortLabel: 'Warna Merah & Tongkat',
                title: 'Warna Merah & Batang Tongkat',
                tag: 'SEMANGAT · KEBERANIAN',
                swatch: '#b91c1c',
                desc: dataLambang[2] || 'Warna merah melambangkan sikap semangat dan berani dalam bertindak serta mengambil suatu keputusan.'
            },
            {
                id: 'asclepius',
                code: '04',
                shortLabel: 'Ular & Tongkat Asclepius',
                title: 'Ular & Tongkat (Rod of Asclepius)',
                tag: 'ALAT KESEHATAN · ELEKTROMEDIK',
                swatch: '#18181b',
                desc: dataLambang[1] || 'Ular dan tongkat (Rod of Asclepius) melambangkan alat kesehatan yang artinya berfokus untuk meningkatkan kompetensi mahasiswa elektromedik.'
            }
        ];
    }

    function getUiCopy() {
        const isEn = typeof window.getCurrentLang === 'function' && window.getCurrentLang() === 'EN';
        return isEn ? {
            fig: 'Fig 01',
            title: 'EMBLEM ANATOMY · UKM IPTEK',
            hint: 'CLICK PART TO INSPECT · SPACE TO EXPLODE',
            btnExplode: 'Explode Parts',
            btnAssemble: 'Assemble Emblem',
            sliderLabel: 'Disassembly',
            assembledStatus: 'ASSEMBLED',
            explodedStatus: 'EXPLODED',
            selectPromptTitle: 'Interactive Emblem Anatomy',
            selectPromptDesc: 'Click any component on the emblem or press "Explode Parts" to disassemble its layers and inspect each symbol\'s meaning.',
            nextPart: 'Next component',
            resetView: 'Reset'
        } : {
            fig: 'Fig 01',
            title: 'ANATOMI LAMBANG · UKM IPTEK',
            hint: 'KLIK BAGIAN UNTUK PENJELASAN · SPASI UNTUK BONGKAR',
            btnExplode: 'Bongkar Bagian',
            btnAssemble: 'Rakit Kembali',
            sliderLabel: 'Pembongkaran',
            assembledStatus: 'TERAKIT',
            explodedStatus: 'TERBONGKAR',
            selectPromptTitle: 'Anatomi Interaktif Lambang',
            selectPromptDesc: 'Tekan langsung bagian pada lambang atau klik tombol "Bongkar Bagian" untuk memisahkan setiap lapisan dan membaca maknanya.',
            nextPart: 'Bagian berikutnya',
            resetView: 'Reset'
        };
    }

    let state = {
        initialized: false,
        targetExplode: 0,     // 0..1
        manualScrub: false,
        selectedId: null,     // 'hitam' | 'atom' | 'merah' | 'asclepius' | null
        hoveredId: null,
        springs: [
            { pos: 0, vel: 0, lift: 0, liftVel: 0 },
            { pos: 0, vel: 0, lift: 0, liftVel: 0 },
            { pos: 0, vel: 0, lift: 0, liftVel: 0 },
            { pos: 0, vel: 0, lift: 0, liftVel: 0 }
        ],
        staggerStart: 0,
        lastTime: 0,
        rafId: null,
        assemblies: []
    };

    function initLambangAnatomy() {
        const root = document.getElementById('lambangAnatomyRoot');
        if (!root) return;

        state.assemblies = buildEmblemAssemblies();
        renderAnatomyShell(root);
        bindAnatomyEvents(root);
        updateInspectorUI(root);
        updateReadout(root);

        if (!state.initialized) {
            state.initialized = true;
            state.lastTime = performance.now();
            startSpringLoop(root);
        }
    }

    function renderAnatomyShell(root) {
        const copy = getUiCopy();
        const specs = getPartSpecs();
        const haloPts = circlePts(156, -4, 72);

        const partsMarkup = state.assemblies.map((asm, idx) => {
            const spec = specs[idx];
            return `
                <g class="anat-part"
                   data-part-id="${asm.id}"
                   data-part-idx="${idx}"
                   tabindex="0"
                   role="button"
                   aria-label="${spec.code} ${spec.title}">
                    ${asm.svg}
                </g>
            `;
        }).join('');

        const legendButtons = specs.map((spec) => `
            <button type="button"
                    class="anat-legend-btn ${state.selectedId === spec.id ? 'active' : ''}"
                    data-select-part="${spec.id}">
                <span class="anat-legend-code">${spec.code}</span>
                <span class="anat-legend-dot" style="background:${spec.swatch};"></span>
                <span class="anat-legend-name">${spec.shortLabel}</span>
            </button>
        `).join('');

        const isExploded = state.targetExplode >= 0.5;

        root.innerHTML = `
            <div class="anat-wrapper">
                <!-- Technical Framed Plate (Anatomy Style) -->
                <div class="anat-plate" id="anatPlate">
                    <div class="anat-plate-corners" aria-hidden="true">
                        <span class="anat-corner" data-corner="fig">${copy.fig}</span>
                        <span class="anat-corner" data-corner="title">${copy.title}</span>
                        <span class="anat-corner" data-corner="hint">${copy.hint}</span>
                        <span class="anat-corner" data-corner="readout" id="anatReadout"></span>
                    </div>

                    <svg class="anat-svg" viewBox="0 0 680 490" role="img" aria-label="Anatomi Interaktif Lambang UKM IPTEK STIKES Semarang">
                        <g class="anat-halo-group">
                            <path class="anat-halo" d="${ptsToPath(haloPts)}"/>
                        </g>
                        <g class="anat-guides" id="anatGuides" style="opacity: 0;">
                            ${buildAlignmentGuides()}
                        </g>
                        <g class="anat-parts-layer" id="anatPartsLayer">
                            ${partsMarkup}
                        </g>
                    </svg>
                </div>

                <!-- Controls Bar -->
                <div class="anat-controls">
                    <button type="button" class="anat-toggle-btn ${isExploded ? 'is-exploded' : ''}" id="anatToggleExplode">
                        <i class="fa-solid ${isExploded ? 'fa-compress' : 'fa-layer-group'}"></i>
                        <span id="anatToggleLabel">${isExploded ? copy.btnAssemble : copy.btnExplode}</span>
                    </button>

                    <div class="anat-slider-group">
                        <label for="anatExplodeSlider" class="anat-slider-label">${copy.sliderLabel}</label>
                        <input type="range" id="anatExplodeSlider" class="anat-slider" min="0" max="100" value="${Math.round(state.targetExplode * 100)}" aria-label="${copy.sliderLabel}">
                        <span class="anat-slider-val" id="anatSliderVal">${Math.round(state.targetExplode * 100)}%</span>
                    </div>
                </div>

                <!-- Numbered Assembly Legend -->
                <div class="anat-legend" id="anatLegend" role="group" aria-label="Daftar Komponen Lambang">
                    ${legendButtons}
                </div>

                <!-- Live Explanation Inspector Panel -->
                <div class="anat-inspector" id="anatInspector" aria-live="polite"></div>
            </div>
        `;
    }

    function bindAnatomyEvents(root) {
        const toggleBtn = root.querySelector('#anatToggleExplode');
        const slider = root.querySelector('#anatExplodeSlider');
        const plate = root.querySelector('#anatPlate');

        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                toggleExplode(root);
            });
        }

        if (slider) {
            slider.addEventListener('input', (e) => {
                const val = Number(e.target.value) / 100;
                state.manualScrub = true;
                state.targetExplode = val;
                state.staggerStart = 0;
                syncControlsUI(root);
                ensureLoopRunning(root);
            });
            slider.addEventListener('change', () => {
                state.manualScrub = false;
            });
        }

        // Direct SVG part click / hover / keyboard
        root.querySelectorAll('.anat-part').forEach((el) => {
            const partId = el.getAttribute('data-part-id');

            el.addEventListener('click', (e) => {
                e.stopPropagation();
                selectPart(root, partId);
            });

            el.addEventListener('mouseenter', () => {
                state.hoveredId = partId;
                applyPartHighlightClasses(root);
                updateReadout(root);
                ensureLoopRunning(root);
            });

            el.addEventListener('mouseleave', () => {
                if (state.hoveredId === partId) {
                    state.hoveredId = null;
                    applyPartHighlightClasses(root);
                    updateReadout(root);
                    ensureLoopRunning(root);
                }
            });

            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    selectPart(root, partId);
                }
            });
        });

        // Clicking empty plate clears selection
        if (plate) {
            plate.addEventListener('click', (e) => {
                if (!e.target.closest('.anat-part')) {
                    state.selectedId = null;
                    applyPartHighlightClasses(root);
                    updateInspectorUI(root);
                    updateReadout(root);
                    ensureLoopRunning(root);
                }
            });
        }

        // Legend buttons
        root.querySelectorAll('[data-select-part]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const partId = btn.getAttribute('data-select-part');
                selectPart(root, partId);
            });
        });

        // Keyboard shortcuts when Arti Lambang tab is active
        if (!window._lambangAnatomyKeyBound) {
            window._lambangAnatomyKeyBound = true;
            document.addEventListener('keydown', (e) => {
                const subTab = document.getElementById('sub-arti-lambang');
                const profilTab = document.getElementById('tab-profil');
                if (!subTab || !profilTab) return;
                if (!profilTab.classList.contains('active') || !subTab.classList.contains('active')) return;
                if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

                const currentRoot = document.getElementById('lambangAnatomyRoot');
                if (!currentRoot) return;

                if (e.code === 'Space') {
                    e.preventDefault();
                    toggleExplode(currentRoot);
                } else if (['1', '2', '3', '4'].includes(e.key)) {
                    const idx = Number(e.key) - 1;
                    if (state.assemblies[idx]) {
                        selectPart(currentRoot, state.assemblies[idx].id);
                    }
                } else if (e.key === 'Escape' && state.selectedId) {
                    state.selectedId = null;
                    applyPartHighlightClasses(currentRoot);
                    updateInspectorUI(currentRoot);
                    updateReadout(currentRoot);
                    ensureLoopRunning(currentRoot);
                }
            });
        }
    }

    function toggleExplode(root) {
        state.manualScrub = false;
        state.targetExplode = state.targetExplode >= 0.5 ? 0 : 1;
        state.staggerStart = performance.now();
        syncControlsUI(root);
        updateReadout(root);
        ensureLoopRunning(root);
    }

    function selectPart(root, partId) {
        state.selectedId = (state.selectedId === partId) ? null : partId;
        // If user clicks a part while fully assembled, gently open slightly or keep crisp lift
        if (state.selectedId && state.targetExplode === 0) {
            state.manualScrub = false;
            state.targetExplode = 0.65;
            state.staggerStart = performance.now();
            syncControlsUI(root);
        }
        applyPartHighlightClasses(root);
        updateInspectorUI(root);
        updateReadout(root);
        ensureLoopRunning(root);
    }

    function syncControlsUI(root) {
        const copy = getUiCopy();
        const isExploded = state.targetExplode >= 0.5;
        const toggleBtn = root.querySelector('#anatToggleExplode');
        const toggleLabel = root.querySelector('#anatToggleLabel');
        const slider = root.querySelector('#anatExplodeSlider');
        const sliderVal = root.querySelector('#anatSliderVal');

        if (toggleBtn) {
            toggleBtn.classList.toggle('is-exploded', isExploded);
            const icon = toggleBtn.querySelector('i');
            if (icon) {
                icon.className = `fa-solid ${isExploded ? 'fa-compress' : 'fa-layer-group'}`;
            }
        }
        if (toggleLabel) {
            toggleLabel.textContent = isExploded ? copy.btnAssemble : copy.btnExplode;
        }
        if (slider) {
            slider.value = String(Math.round(state.targetExplode * 100));
        }
        if (sliderVal) {
            sliderVal.textContent = `${Math.round(state.targetExplode * 100)}%`;
        }
    }

    function applyPartHighlightClasses(root) {
        const activeId = state.selectedId || state.hoveredId;
        root.querySelectorAll('.anat-part').forEach((el) => {
            const id = el.getAttribute('data-part-id');
            const isSelected = state.selectedId === id;
            const isHovered = state.hoveredId === id;
            const isDimmed = Boolean(activeId && activeId !== id);
            el.classList.toggle('is-selected', isSelected);
            el.classList.toggle('is-hovered', isHovered);
            el.classList.toggle('is-dimmed', isDimmed);
        });

        root.querySelectorAll('[data-select-part]').forEach((btn) => {
            const id = btn.getAttribute('data-select-part');
            btn.classList.toggle('active', state.selectedId === id);
        });
    }

    function updateInspectorUI(root) {
        const panel = root.querySelector('#anatInspector');
        if (!panel) return;

        const specs = getPartSpecs();
        const copy = getUiCopy();
        const currentIdx = specs.findIndex((s) => s.id === state.selectedId);

        if (currentIdx === -1) {
            panel.classList.remove('has-selection');
            panel.innerHTML = `
                <div class="anat-inspector-empty">
                    <div class="anat-inspector-badge">04 KOMPONEN</div>
                    <h3 class="anat-inspector-title">${copy.selectPromptTitle}</h3>
                    <p class="anat-inspector-desc">${copy.selectPromptDesc}</p>
                </div>
            `;
            return;
        }

        const spec = specs[currentIdx];
        const nextSpec = specs[(currentIdx + 1) % specs.length];

        panel.classList.add('has-selection');
        panel.innerHTML = `
            <div class="anat-inspector-card">
                <div class="anat-inspector-head">
                    <div class="anat-inspector-meta">
                        <span class="anat-inspector-code">${spec.code} / 04</span>
                        <span class="anat-inspector-tag">
                            <span class="anat-legend-dot" style="background:${spec.swatch};"></span>
                            ${spec.tag}
                        </span>
                    </div>
                    <div class="anat-inspector-actions">
                        <button type="button" class="anat-mini-btn" id="anatNextPartBtn">
                            ${copy.nextPart} (${nextSpec.code}) &rarr;
                        </button>
                    </div>
                </div>
                <h3 class="anat-inspector-title">${spec.title}</h3>
                <p class="anat-inspector-desc">${spec.desc}</p>
            </div>
        `;

        const nextBtn = panel.querySelector('#anatNextPartBtn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                state.selectedId = nextSpec.id;
                applyPartHighlightClasses(root);
                updateInspectorUI(root);
                updateReadout(root);
                ensureLoopRunning(root);
            });
        }
    }

    function updateReadout(root) {
        const el = root.querySelector('#anatReadout');
        if (!el) return;
        const copy = getUiCopy();
        const specs = getPartSpecs();
        const pct = Math.round(state.targetExplode * 100);
        const focusId = state.hoveredId || state.selectedId;
        if (focusId) {
            const spec = specs.find((s) => s.id === focusId);
            if (spec) {
                el.textContent = `${spec.code} ${spec.shortLabel.toUpperCase()} · ${pct}%`;
                return;
            }
        }
        const status = pct === 0 ? copy.assembledStatus : (pct === 100 ? copy.explodedStatus : `${copy.explodedStatus} ${pct}%`);
        el.textContent = `${status} · 4 KOMPONEN`;
    }

    function ensureLoopRunning(root) {
        if (!state.rafId) {
            state.lastTime = performance.now();
            startSpringLoop(root);
        }
    }

    function startSpringLoop(root) {
        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const step = (now) => {
            const dt = Math.min(0.05, Math.max(0.001, (now - state.lastTime) / 1000));
            state.lastTime = now;

            const partEls = root.querySelectorAll('.anat-part');
            const guidesEl = root.querySelector('#anatGuides');
            let anyMoving = false;
            let avgExplode = 0;

            const opening = state.targetExplode > 0.5;
            const stiffness = 175;
            const damping = 22;

            state.assemblies.forEach((asm, idx) => {
                const sp = state.springs[idx];
                const el = partEls[idx];
                if (!el) return;

                // Stagger delay: top-most lifts first when opening; bottom-most closes first when assembling
                let effectiveTarget = state.targetExplode;
                if (!state.manualScrub && state.staggerStart > 0 && !reducedMotion) {
                    const order = opening ? (3 - idx) : idx;
                    const delayMs = order * 55;
                    if (now - state.staggerStart < delayMs) {
                        effectiveTarget = sp.pos;
                        anyMoving = true;
                    }
                }

                const liftTarget = (state.selectedId === asm.id) ? 14 : (state.hoveredId === asm.id ? 6 : 0);

                if (reducedMotion) {
                    sp.pos = state.targetExplode;
                    sp.vel = 0;
                    sp.lift = liftTarget;
                    sp.liftVel = 0;
                } else {
                    const acc = (effectiveTarget - sp.pos) * stiffness - sp.vel * damping;
                    sp.vel += acc * dt;
                    sp.pos += sp.vel * dt;

                    const liftAcc = (liftTarget - sp.lift) * 210 - sp.liftVel * 24;
                    sp.liftVel += liftAcc * dt;
                    sp.lift += sp.liftVel * dt;

                    if (
                        Math.abs(effectiveTarget - sp.pos) > 0.0008 ||
                        Math.abs(sp.vel) > 0.0008 ||
                        Math.abs(liftTarget - sp.lift) > 0.05 ||
                        Math.abs(sp.liftVel) > 0.05
                    ) {
                        anyMoving = true;
                    } else {
                        sp.pos = effectiveTarget;
                        sp.vel = 0;
                        sp.lift = liftTarget;
                        sp.liftVel = 0;
                    }
                }

                avgExplode += sp.pos;
                const dz = sp.pos * asm.explodeZ + sp.lift;
                const dyPx = -(dz * COS_E);
                el.setAttribute('transform', `translate(0, ${dyPx.toFixed(2)})`);
            });

            if (guidesEl) {
                const norm = Math.max(0, Math.min(1, avgExplode / state.assemblies.length));
                guidesEl.style.opacity = (norm * 0.75).toFixed(3);
            }

            if (anyMoving) {
                state.rafId = requestAnimationFrame(step);
            } else {
                state.rafId = null;
            }
        };

        state.rafId = requestAnimationFrame(step);
    }

    // Re-render copy when language toggles without losing current explode/selection state
    window.refreshLambangAnatomy = function () {
        const root = document.getElementById('lambangAnatomyRoot');
        if (!root) return;
        renderAnatomyShell(root);
        bindAnatomyEvents(root);
        applyPartHighlightClasses(root);
        updateInspectorUI(root);
        updateReadout(root);
        ensureLoopRunning(root);
    };

    window.initLambangAnatomy = initLambangAnatomy;
})();
