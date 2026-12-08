// lambang-anatomy.js — Full 360° 3D Interactive Isometric Exploded Anatomy for Lambang UKM IPTEK STIKES Semarang
// Supports full free-orbit camera (front, side, top, bottom, back), camera presets, staggered spring explode, and click-to-inspect.

(function () {
    'use strict';

    const CX = 340;
    const CY = 250;
    const DEG = Math.PI / 180;

    // Normalize angle to [-180, 180] for readout
    function normDeg(rad) {
        let d = Math.round((rad / DEG) % 360);
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        return d;
    }

    // Build camera basis from yaw (azimuth) & pitch (elevation)
    function makeCamera(yaw, pitch, centerYOffset = 0) {
        const cy = Math.cos(yaw), sy = Math.sin(yaw);
        const cp = Math.cos(pitch), sp = Math.sin(pitch);

        // Camera view vector in world space (pointing from origin toward viewer)
        const vx = sy * cp;
        const vy = cy * cp;
        const vz = sp;

        // Light vector in world space (top-left-front directional)
        const lx = -0.45, ly = 0.35, lz = 0.82;

        function project(x, y, z) {
            const x1 = x * cy - y * sy;
            const y1 = x * sy + y * cy;
            return [
                +(CX + x1).toFixed(2),
                +(CY + centerYOffset + y1 * sp - z * cp).toFixed(2)
            ];
        }

        function depthOf(x, y, z) {
            const y1 = x * sy + y * cy;
            return y1 * cp + z * sp;
        }

        // Compute SVG 2D affine matrix for a flat plane at (ox, oy, oz) with local X=(1,0,0), Y=(0,1,0)
        function planeMatrix(ox, oy, oz) {
            const o = project(ox, oy, oz);
            const ux = project(ox + 1, oy, oz);
            const uy = project(ox, oy + 1, oz);
            const a = (ux[0] - o[0]).toFixed(4);
            const b = (ux[1] - o[1]).toFixed(4);
            const c = (uy[0] - o[0]).toFixed(4);
            const d = (uy[1] - o[1]).toFixed(4);
            return `matrix(${a},${b},${c},${d},${o[0]},${o[1]})`;
        }

        // Bottom-plane matrix (flipped X so underside text reads properly from below)
        function bottomPlaneMatrix(ox, oy, oz) {
            const o = project(ox, oy, oz);
            const ux = project(ox - 1, oy, oz);
            const uy = project(ox, oy + 1, oz);
            const a = (ux[0] - o[0]).toFixed(4);
            const b = (ux[1] - o[1]).toFixed(4);
            const c = (uy[0] - o[0]).toFixed(4);
            const d = (uy[1] - o[1]).toFixed(4);
            return `matrix(${a},${b},${c},${d},${o[0]},${o[1]})`;
        }

        function shadeFromNormal(nx, ny, nz) {
            const dot = nx * lx + ny * ly + nz * lz;
            if (dot > 0.42) return 3;
            if (dot > 0.02) return 2;
            if (dot > -0.42) return 1;
            return 0;
        }

        return { yaw, pitch, cy, sy, cp, sp, vx, vy, vz, project, depthOf, planeMatrix, bottomPlaneMatrix, shadeFromNormal };
    }

    function ptsToPath(pts, close = true) {
        if (!pts.length) return '';
        let d = `M${pts[0][0]},${pts[0][1]}`;
        for (let i = 1; i < pts.length; i++) {
            d += `L${pts[i][0]},${pts[i][1]}`;
        }
        return close ? d + 'Z' : d;
    }

    function circleXY(r, steps = 56, cx = 0, cy = 0) {
        const out = [];
        for (let i = 0; i < steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
        }
        return out;
    }

    function ellipseXY(rx, ry, rotDeg, steps = 52, cx = 0, cy = 0) {
        const rad = rotDeg * DEG;
        const c = Math.cos(rad), s = Math.sin(rad);
        const out = [];
        for (let i = 0; i < steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            const lx = Math.cos(a) * rx;
            const ly = Math.sin(a) * ry;
            const x = cx + lx * c - ly * s;
            const y = cy + lx * s + ly * c;
            // Outward normal approx
            const nxl = Math.cos(a) / rx;
            const nyl = Math.sin(a) / ry;
            const nx0 = nxl * c - nyl * s;
            const ny0 = nxl * s + nyl * c;
            const nl = Math.hypot(nx0, ny0) || 1;
            out.push([x, y, nx0 / nl, ny0 / nl]);
        }
        return out;
    }

    function sampleBezierChain(segments, perSeg = 10) {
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

    function buildRibbonOutlineXY(pointsXY, halfWidth) {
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
        return [...left, ...right.reverse()];
    }

    // Precompute static 3D geometry profiles once
    const GEO = (function () {
        const baseOuter = circleXY(150, 60);
        const ring1Outer = circleXY(144, 56);
        const ring1Inner = circleXY(134, 56);
        const ring2Outer = circleXY(127, 56);
        const ring2Inner = circleXY(122.5, 56);
        const backRecessOuter = circleXY(134, 48);
        const backRecessInner = circleXY(118, 48);

        const orbitCenterY = -26;
        const orbits = [
            { outer: ellipseXY(86, 31, 0, 52, 0, orbitCenterY), inner: ellipseXY(81, 26, 0, 52, 0, orbitCenterY) },
            { outer: ellipseXY(82, 30, 56, 52, 0, orbitCenterY), inner: ellipseXY(77, 25, 56, 52, 0, orbitCenterY) },
            { outer: ellipseXY(82, 30, -56, 52, 0, orbitCenterY), inner: ellipseXY(77, 25, -56, 52, 0, orbitCenterY) }
        ];

        const tipOutline = buildRibbonOutlineXY([[0, -122], [0, -104]], 1.8);
        const staffOutline = buildRibbonOutlineXY([[0, -106], [0, 32]], 4.4);
        const collarOutline = buildRibbonOutlineXY([[-7.5, -60], [7.5, -60]], 2.4);

        const serpentCenter = sampleBezierChain([
            [[-14, -104], [-18, -112], [-4, -114], [2, -103]],
            [[2, -103], [16, -90], [22, -72], [10, -56]],
            [[10, -56], [-4, -42], [-22, -30], [-18, -12]],
            [[-18, -12], [-14, 4], [18, 10], [14, 24]],
            [[14, 24], [10, 34], [-4, 36], [-12, 40]]
        ], 10);
        const serpentOutline = buildRibbonOutlineXY(serpentCenter, (t) => {
            if (t < 0.08) return 5.8;
            if (t > 0.85) return 4.8 * (1 - (t - 0.85) / 0.15) + 1.2;
            return 4.9;
        });

        return {
            baseOuter, ring1Outer, ring1Inner, ring2Outer, ring2Inner,
            backRecessOuter, backRecessInner,
            orbits, orbitCenterY,
            tipOutline, staffOutline, collarOutline,
            serpentOutline
        };
    })();

    // Render a 3D cylindrical solid (disc) from ANY camera angle
    function renderDisc(cam, ring, z0, z1, opts = {}) {
        const n = ring.length;
        const seeingTop = cam.vz >= 0;
        const topClass = opts.topClass || 'anat-top';
        const botClass = opts.botClass || 'anat-bot';
        const edgeClass = opts.edgeClass || 'anat-edge';
        const shadePrefix = opts.shadePrefix || 'anat-shade';

        let sideHtml = '';
        for (let i = 0; i < n; i++) {
            const a = ring[i];
            const b = ring[(i + 1) % n];
            const mx = (a[2] + b[2]) * 0.5;
            const my = (a[3] + b[3]) * 0.5;
            // Back-face cull side quad using outward normal dot camera view vector
            if (mx * cam.vx + my * cam.vy <= -0.02) continue;
            const shade = cam.shadeFromNormal(mx, my, 0);
            const p00 = cam.project(a[0], a[1], z0);
            const p10 = cam.project(b[0], b[1], z0);
            const p11 = cam.project(b[0], b[1], z1);
            const p01 = cam.project(a[0], a[1], z1);
            sideHtml += `<path class="${shadePrefix}" data-shade="${shade}" d="${ptsToPath([p00, p10, p11, p01])}"/>`;
        }

        const topPts = ring.map(([x, y]) => cam.project(x, y, z1));
        const botPts = ring.map(([x, y]) => cam.project(x, y, z0));

        if (seeingTop) {
            return `
                <path class="${botClass}" d="${ptsToPath(botPts)}"/>
                ${sideHtml}
                <path class="${edgeClass}" d="${ptsToPath(botPts)}"/>
                <path class="${topClass}" d="${ptsToPath(topPts)}"/>
                <path class="${edgeClass}" d="${ptsToPath(topPts)}"/>
            `;
        } else {
            return `
                <path class="${topClass}" d="${ptsToPath(topPts)}"/>
                ${sideHtml}
                <path class="${edgeClass}" d="${ptsToPath(topPts)}"/>
                <path class="${botClass}" d="${ptsToPath(botPts)}"/>
                <path class="${edgeClass}" d="${ptsToPath(botPts)}"/>
            `;
        }
    }

    // Render an extruded annulus (ring or elliptical orbit) from ANY camera angle
    function renderAnnulus(cam, outer, inner, z0, z1, fillClass, sideClass) {
        const n = outer.length;
        const seeingTop = cam.vz >= 0;
        let sideHtml = '';

        // Outer side wall (front-facing quads only)
        for (let i = 0; i < n; i++) {
            const a = outer[i];
            const b = outer[(i + 1) % n];
            const mx = (a[2] + b[2]) * 0.5;
            const my = (a[3] + b[3]) * 0.5;
            if (mx * cam.vx + my * cam.vy <= -0.05) continue;
            const p00 = cam.project(a[0], a[1], z0);
            const p10 = cam.project(b[0], b[1], z0);
            const p11 = cam.project(b[0], b[1], z1);
            const p01 = cam.project(a[0], a[1], z1);
            sideHtml += `<path class="${sideClass}" d="${ptsToPath([p00, p10, p11, p01])}"/>`;
        }

        const zCap = seeingTop ? z1 : z0;
        const outerCap = outer.map(([x, y]) => cam.project(x, y, zCap));
        const innerCap = inner.map(([x, y]) => cam.project(x, y, zCap));

        return `
            ${sideHtml}
            <path class="${fillClass}" fill-rule="evenodd" d="${ptsToPath(outerCap)} ${ptsToPath(innerCap)}"/>
        `;
    }

    // Render an extruded arbitrary 2D polygon from ANY camera angle
    function renderExtrudedPoly(cam, outlineXY, z0, z1, fillClass, sideClass) {
        const n = outlineXY.length;
        const seeingTop = cam.vz >= 0;
        let sideHtml = '';

        // Draw side walls
        for (let i = 0; i < n; i++) {
            const a = outlineXY[i];
            const b = outlineXY[(i + 1) % n];
            const dx = b[0] - a[0];
            const dy = b[1] - a[1];
            const len = Math.hypot(dx, dy);
            if (len < 0.01) continue;
            // Outward normal for CW/CCW check: draw both sides lightly or cull
            const p00 = cam.project(a[0], a[1], z0);
            const p10 = cam.project(b[0], b[1], z0);
            const p11 = cam.project(b[0], b[1], z1);
            const p01 = cam.project(a[0], a[1], z1);
            sideHtml += `<path class="${sideClass}" d="${ptsToPath([p00, p10, p11, p01])}"/>`;
        }

        const zCap = seeingTop ? z1 : z0;
        const capPts = outlineXY.map(([x, y]) => cam.project(x, y, zCap));

        return `
            ${sideHtml}
            <path class="${fillClass}" d="${ptsToPath(capPts)}"/>
        `;
    }

    function renderSphere(cam, x, y, z, r) {
        const [px, py] = cam.project(x, y, z);
        const [hx, hy] = cam.project(x - r * 0.25, y - r * 0.2, z + r * 0.35);
        return `
            <circle class="anat-sphere-body" cx="${px}" cy="${py}" r="${r}"/>
            <circle class="anat-sphere-rim" cx="${px}" cy="${py}" r="${r}"/>
            <circle class="anat-sphere-hi" cx="${hx}" cy="${hy}" r="${(r * 0.28).toFixed(2)}"/>
        `;
    }

    // Render each assembly at its current world Z offset
    function renderAssemblySVG(cam, id, zOff) {
        const seeingTop = cam.vz >= 0;

        if (id === 'hitam') {
            let html = renderDisc(cam, GEO.baseOuter, zOff, zOff + 12);

            if (seeingTop) {
                html += renderAnnulus(cam, GEO.ring1Outer, GEO.ring1Inner, zOff + 12, zOff + 15.5, 'anat-ink-fill', 'anat-ink-side');
                html += renderAnnulus(cam, GEO.ring2Outer, GEO.ring2Inner, zOff + 12, zOff + 14.5, 'anat-ink-fill', 'anat-ink-side');

                // 4 cardinal micro alignment pins on top face
                for (const deg of [0, 90, 180, 270]) {
                    const rad = deg * DEG;
                    const [px, py] = cam.project(Math.cos(rad) * 138, Math.sin(rad) * 138, zOff + 15.6);
                    html += `<circle class="anat-screw" cx="${px}" cy="${py}" r="1.7"/>`;
                }

                // "IPTEK" text projected in true 3D top plane
                if (cam.vz > 0.08) {
                    const m = cam.planeMatrix(0, 66, zOff + 15.2);
                    html += `<g transform="${m}"><text class="anat-logo-iptek" x="0" y="0" text-anchor="middle" dominant-baseline="central">IPTEK</text></g>`;
                }
            } else {
                // Machined underside detail when user orbits BELOW!
                const rOut = GEO.backRecessOuter.map(([x, y]) => cam.project(x, y, zOff - 0.3));
                const rIn = GEO.backRecessInner.map(([x, y]) => cam.project(x, y, zOff - 0.3));
                html += `<path class="anat-back-recess" fill-rule="evenodd" d="${ptsToPath(rOut)} ${ptsToPath(rIn)}"/>`;
                for (const deg of [45, 135, 225, 315]) {
                    const rad = deg * DEG;
                    const [px, py] = cam.project(Math.cos(rad) * 126, Math.sin(rad) * 126, zOff - 0.4);
                    html += `<circle class="anat-screw" cx="${px}" cy="${py}" r="2.1"/>`;
                }
                if (cam.vz < -0.08) {
                    const mb = cam.bottomPlaneMatrix(0, 0, zOff - 0.5);
                    html += `<g transform="${mb}">
                        <text class="anat-back-stamp" x="0" y="-8" text-anchor="middle" dominant-baseline="central">UKM IPTEK · STIKES SEMARANG</text>
                        <text class="anat-back-sub" x="0" y="12" text-anchor="middle" dominant-baseline="central">EST. 2019 · MEDALLION BASE</text>
                    </g>`;
                }
            }
            return html;
        }

        if (id === 'atom') {
            let html = '';
            for (const orb of GEO.orbits) {
                html += renderAnnulus(cam, orb.outer, orb.inner, zOff + 15, zOff + 20.5, 'anat-ink-fill', 'anat-ink-side');
            }
            // Depth-sort the 2 electron spheres
            const spheres = [
                { x: -22, y: GEO.orbitCenterY - 12, z: zOff + 22.5, r: 8.2 },
                { x: 21, y: GEO.orbitCenterY + 18, z: zOff + 22.5, r: 8.2 }
            ].sort((a, b) => cam.depthOf(a.x, a.y, a.z) - cam.depthOf(b.x, b.y, b.z));

            for (const s of spheres) {
                html += renderSphere(cam, s.x, s.y, s.z, s.r);
            }
            return html;
        }

        if (id === 'merah') {
            let html = '';
            html += renderExtrudedPoly(cam, GEO.tipOutline, zOff + 16, zOff + 21, 'anat-steel-fill', 'anat-steel-side');
            html += renderExtrudedPoly(cam, GEO.staffOutline, zOff + 16, zOff + 23.5, 'anat-red-fill', 'anat-red-side');
            html += renderExtrudedPoly(cam, GEO.collarOutline, zOff + 17, zOff + 24.8, 'anat-steel-fill', 'anat-steel-side');

            if (cam.vz > 0.08) {
                const m = cam.planeMatrix(0, 94, zOff + 21.5);
                html += `<g transform="${m}"><text class="anat-logo-stikes" x="0" y="0" text-anchor="middle" dominant-baseline="central">STIKES SEMARANG</text></g>`;
            }
            return html;
        }

        if (id === 'asclepius') {
            let html = renderExtrudedPoly(cam, GEO.serpentOutline, zOff + 21, zOff + 28.5, 'anat-ink-fill', 'anat-ink-side');
            const [hx, hy] = cam.project(-13, -106, zOff + 28);
            const [ex, ey] = cam.project(-14.5, -107.5, zOff + 29.2);
            html += `<circle class="anat-ink-fill" cx="${hx}" cy="${hy}" r="5.2"/>`;
            if (cam.vz >= -0.1) {
                html += `<circle class="anat-eye-dot" cx="${ex}" cy="${ey}" r="1.2"/>`;
            }
            return html;
        }

        return '';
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
            eyebrow: 'UKM IPTEK · STIKES SEMARANG',
            titleLine1: 'SYMBOL',
            titleLine2: 'MEANING',
            btnExplode: 'Explode',
            btnAssemble: 'Assemble',
            views: [
                { id: 'iso', label: 'Iso', yaw: 0, pitch: 34 },
                { id: 'side', label: 'Side', yaw: 90, pitch: 8 },
                { id: 'top', label: 'Top', yaw: 0, pitch: 84 },
                { id: 'bottom', label: 'Bottom', yaw: 0, pitch: -54 }
            ]
        } : {
            eyebrow: 'UKM IPTEK · STIKES SEMARANG',
            titleLine1: 'ARTI',
            titleLine2: 'LAMBANG',
            btnExplode: 'Bongkar',
            btnAssemble: 'Rakit',
            views: [
                { id: 'iso', label: 'Iso', yaw: 0, pitch: 34 },
                { id: 'side', label: 'Samping', yaw: 90, pitch: 8 },
                { id: 'top', label: 'Atas', yaw: 0, pitch: 84 },
                { id: 'bottom', label: 'Bawah', yaw: 0, pitch: -54 }
            ]
        };
    }

    const ASSEMBLIES = [
        { id: 'hitam', explodeZ: 0 },
        { id: 'atom', explodeZ: 54 },
        { id: 'merah', explodeZ: 106 },
        { id: 'asclepius', explodeZ: 156 }
    ];

    let state = {
        initialized: false,
        targetExplode: 0,
        manualScrub: false,
        selectedId: null,
        hoveredId: null,
        activePreset: 'iso',
        // Camera angles (radians)
        yaw: 0,
        pitch: 34 * DEG,
        targetYaw: 0,
        targetPitch: 34 * DEG,
        // Drag tracking
        dragging: false,
        dragMoved: false,
        dragStartX: 0,
        dragStartY: 0,
        dragStartYaw: 0,
        dragStartPitch: 0,
        // Per-assembly springs
        springs: [
            { pos: 0, vel: 0, lift: 0, liftVel: 0 },
            { pos: 0, vel: 0, lift: 0, liftVel: 0 },
            { pos: 0, vel: 0, lift: 0, liftVel: 0 },
            { pos: 0, vel: 0, lift: 0, liftVel: 0 }
        ],
        staggerStart: 0,
        lastTime: 0,
        rafId: null
    };

    function initLambangAnatomy() {
        const root = document.getElementById('lambangAnatomyRoot');
        if (!root) return;

        renderAnatomyShell(root);
        bindAnatomyEvents(root);
        render3DFrame(root);
        updateInspectorUI(root);
        updateReadout(root);

        if (!state.initialized) {
            state.initialized = true;
            state.lastTime = performance.now();
        }
    }

    function renderAnatomyShell(root) {
        const copy = getUiCopy();
        const isExploded = state.targetExplode >= 0.5;

        const viewBtns = copy.views.map((v) => `
            <button type="button"
                    class="anat-view-link ${state.activePreset === v.id ? 'active' : ''}"
                    data-view-preset="${v.id}"
                    data-yaw="${v.yaw}"
                    data-pitch="${v.pitch}">
                ${v.label}
            </button>
        `).join('');

        root.innerHTML = `
            <div class="anat-stage" id="anatPlate">
                <!-- Graceful Minimalist Side Title (Matching Kabinet Panacea) -->
                <header class="anat-side-title">
                    <h1 class="anat-heading">
                        <span>${copy.titleLine1}</span>
                        <span>${copy.titleLine2}</span>
                    </h1>
                    <div class="anat-heading-rule" aria-hidden="true"></div>
                </header>

                <!-- Borderless 360° 3D Isometric Emblem -->
                <svg class="anat-svg" id="anatSvg" viewBox="0 0 680 500" role="img" aria-label="Anatomi Interaktif 360 Derajat Lambang UKM IPTEK STIKES Semarang">
                    <g class="anat-halo-group" id="anatHaloGroup"></g>
                    <g class="anat-guides" id="anatGuides"></g>
                    <g class="anat-parts-layer" id="anatPartsLayer"></g>
                </svg>

                <!-- Hover / Click Info Veil (Hidden by default; appears smoothly like Kabinet Panacea) -->
                <div class="anat-info-veil" id="anatInspector" aria-live="polite" aria-hidden="true">
                    <h3 class="anat-info-title" id="anatInfoTitle"></h3>
                    <p class="anat-info-desc" id="anatInfoDesc"></p>
                </div>

                <!-- Quiet Minimalist Bottom-Right Controls (Zero Box Slop) -->
                <div class="anat-quiet-bar">
                    <div class="anat-view-links" role="group" aria-label="Sudut Pandang">
                        ${viewBtns}
                    </div>
                    <span class="anat-bar-sep" aria-hidden="true"></span>
                    <button type="button" class="anat-action-link ${isExploded ? 'is-exploded' : ''}" id="anatToggleExplode">
                        <span id="anatToggleLabel">${isExploded ? copy.btnAssemble : copy.btnExplode}</span>
                    </button>
                </div>
            </div>
        `;
    }

    // Draw the full 3D scene for current camera (yaw, pitch) & spring states
    function render3DFrame(root) {
        const partsLayer = root.querySelector('#anatPartsLayer');
        const guidesLayer = root.querySelector('#anatGuides');
        const haloLayer = root.querySelector('#anatHaloGroup');
        if (!partsLayer) return;

        // Calculate average explode to keep exploded stack centered vertically in viewBox
        let avgPos = 0;
        for (let i = 0; i < state.springs.length; i++) avgPos += state.springs[i].pos;
        avgPos /= state.springs.length;

        // Shift projection center slightly down when exploded so top & bottom stay nicely framed
        const centerYOffset = avgPos * 70 * Math.cos(state.pitch);
        const cam = makeCamera(state.yaw, state.pitch, centerYOffset);

        // Ground halo (subtle ellipse underneath medallion)
        if (haloLayer) {
            const haloPts = GEO.baseOuter.map(([x, y]) => cam.project(x * 1.03, y * 1.03, -10));
            const haloAlpha = Math.max(0.06, Math.abs(Math.sin(state.pitch)) * 0.24);
            haloLayer.innerHTML = `<path class="anat-halo" style="opacity:${haloAlpha.toFixed(3)}" d="${ptsToPath(haloPts)}"/>`;
        }

        // Alignment guide lines (visible when exploded)
        if (guidesLayer) {
            if (avgPos > 0.02) {
                const maxZ = state.springs[3].pos * ASSEMBLIES[3].explodeZ + 28;
                const midZ = state.springs[1].pos * ASSEMBLIES[1].explodeZ + 18;
                const anchors = [
                    [0, -26, 12, maxZ],
                    [-138, 0, 12, midZ],
                    [138, 0, 12, midZ],
                    [0, 138, 12, midZ]
                ];
                let gHtml = '';
                for (const [x, y, zA, zB] of anchors) {
                    const pA = cam.project(x, y, zA);
                    const pB = cam.project(x, y, zB);
                    gHtml += `<line class="anat-guide-line" x1="${pA[0]}" y1="${pA[1]}" x2="${pB[0]}" y2="${pB[1]}"/>`;
                }
                guidesLayer.style.opacity = Math.min(0.75, avgPos * 0.85).toFixed(3);
                guidesLayer.innerHTML = gHtml;
            } else {
                guidesLayer.style.opacity = '0';
                guidesLayer.innerHTML = '';
            }
        }

        // Painter's order: draw bottom-to-top when viewing from above (vz >= 0), reverse when viewing from below (vz < 0)!
        const indices = cam.vz >= 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
        const specs = getPartSpecs();
        const activeId = state.selectedId || state.hoveredId;

        let html = '';
        for (const idx of indices) {
            const asm = ASSEMBLIES[idx];
            const sp = state.springs[idx];
            const spec = specs[idx];
            const zOff = sp.pos * asm.explodeZ + sp.lift;

            const isSelected = state.selectedId === asm.id;
            const isHovered = state.hoveredId === asm.id;
            const isDimmed = Boolean(activeId && activeId !== asm.id);
            const cls = [
                'anat-part',
                isSelected ? 'is-selected' : '',
                isHovered ? 'is-hovered' : '',
                isDimmed ? 'is-dimmed' : ''
            ].filter(Boolean).join(' ');

            html += `<g class="${cls}" data-part-id="${asm.id}" data-part-idx="${idx}" tabindex="0" role="button" aria-label="${spec.code} ${spec.title}">
                ${renderAssemblySVG(cam, asm.id, zOff)}
            </g>`;
        }

        partsLayer.innerHTML = html;
    }

    function bindAnatomyEvents(root) {
        const plate = root.querySelector('#anatPlate');
        const partsLayer = root.querySelector('#anatPartsLayer');
        const toggleBtn = root.querySelector('#anatToggleExplode');
        const slider = root.querySelector('#anatExplodeSlider');

        // Pointer drag to orbit 360° freely (mouse + touch)
        if (plate) {
            plate.addEventListener('pointerdown', (e) => {
                if (e.button !== 0 && e.pointerType === 'mouse') return;
                if (e.target.closest('.anat-quiet-bar')) return;
                state.dragging = true;
                state.dragMoved = false;
                state.dragStartX = e.clientX;
                state.dragStartY = e.clientY;
                state.dragStartYaw = state.targetYaw;
                state.dragStartPitch = state.targetPitch;
                plate.classList.add('is-dragging');
                try { plate.setPointerCapture(e.pointerId); } catch (_) { }
            });

            plate.addEventListener('pointermove', (e) => {
                if (!state.dragging) {
                    // Hover detection on parts
                    const partEl = e.target.closest('.anat-part');
                    const nextHover = partEl ? partEl.getAttribute('data-part-id') : null;
                    if (nextHover !== state.hoveredId) {
                        state.hoveredId = nextHover;
                        updateInspectorUI(root);
                        updateReadout(root);
                        ensureLoopRunning(root);
                    }
                    return;
                }

                const dx = e.clientX - state.dragStartX;
                const dy = e.clientY - state.dragStartY;
                if (Math.hypot(dx, dy) > 5) {
                    state.dragMoved = true;
                    state.activePreset = null;
                    syncViewPresetUI(root);
                }

                // Horizontal drag -> full 360° yaw; Vertical drag -> pitch -85°..+85°
                state.targetYaw = state.dragStartYaw - dx * 0.011;
                const nextPitch = state.dragStartPitch + dy * 0.0095;
                state.targetPitch = Math.max(-85 * DEG, Math.min(85 * DEG, nextPitch));
                ensureLoopRunning(root);
            });

            const endDrag = (e) => {
                if (!state.dragging) return;
                state.dragging = false;
                plate.classList.remove('is-dragging');
                try { plate.releasePointerCapture(e.pointerId); } catch (_) { }

                // Treat short tap/click without drag as part selection!
                if (!state.dragMoved) {
                    const hitEl = document.elementFromPoint(e.clientX, e.clientY);
                    const partEl = hitEl ? hitEl.closest('.anat-part') : null;
                    if (partEl) {
                        selectPart(root, partEl.getAttribute('data-part-id'));
                    } else if (state.selectedId) {
                        state.selectedId = null;
                        syncLegendUI(root);
                        updateInspectorUI(root);
                        updateReadout(root);
                        ensureLoopRunning(root);
                    }
                }
            };

            plate.addEventListener('pointerup', endDrag);
            plate.addEventListener('pointercancel', endDrag);
            plate.addEventListener('pointerleave', () => {
                if (!state.dragging && state.hoveredId) {
                    state.hoveredId = null;
                    updateInspectorUI(root);
                    updateReadout(root);
                    ensureLoopRunning(root);
                }
            });
        }

        // Viewpoint preset buttons
        root.querySelectorAll('[data-view-preset]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-view-preset');
                const yawDeg = Number(btn.getAttribute('data-yaw'));
                const pitchDeg = Number(btn.getAttribute('data-pitch'));
                state.activePreset = id;

                // Shortest angular path for yaw
                const currentNorm = ((state.yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
                const targetNorm = (((yawDeg * DEG) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
                let delta = targetNorm - currentNorm;
                if (delta > Math.PI) delta -= Math.PI * 2;
                if (delta < -Math.PI) delta += Math.PI * 2;

                state.targetYaw = state.yaw + delta;
                state.targetPitch = pitchDeg * DEG;

                syncViewPresetUI(root);
                ensureLoopRunning(root);
            });
        });

        // Toggle Explode / Assemble
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                toggleExplode(root);
            });
        }

        // Continuous explode slider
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

        // Legend buttons
        root.querySelectorAll('[data-select-part]').forEach((btn) => {
            btn.addEventListener('click', () => {
                selectPart(root, btn.getAttribute('data-select-part'));
            });
        });

        // Keyboard accessibility (orbit arrows, Space explode, 1-4 parts, R reset)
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
                    if (ASSEMBLIES[idx]) selectPart(currentRoot, ASSEMBLIES[idx].id);
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    state.activePreset = null;
                    state.targetYaw -= 20 * DEG;
                    syncViewPresetUI(currentRoot);
                    ensureLoopRunning(currentRoot);
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    state.activePreset = null;
                    state.targetYaw += 20 * DEG;
                    syncViewPresetUI(currentRoot);
                    ensureLoopRunning(currentRoot);
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    state.activePreset = null;
                    state.targetPitch = Math.min(85 * DEG, state.targetPitch + 15 * DEG);
                    syncViewPresetUI(currentRoot);
                    ensureLoopRunning(currentRoot);
                } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    state.activePreset = null;
                    state.targetPitch = Math.max(-85 * DEG, state.targetPitch - 15 * DEG);
                    syncViewPresetUI(currentRoot);
                    ensureLoopRunning(currentRoot);
                } else if (e.key === 'r' || e.key === 'R') {
                    state.activePreset = 'iso';
                    state.targetYaw = 0;
                    state.targetPitch = 34 * DEG;
                    syncViewPresetUI(currentRoot);
                    ensureLoopRunning(currentRoot);
                } else if (e.key === 'Escape' && state.selectedId) {
                    state.selectedId = null;
                    syncLegendUI(currentRoot);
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
        if (state.selectedId && state.targetExplode === 0) {
            state.manualScrub = false;
            state.targetExplode = 0.65;
            state.staggerStart = performance.now();
            syncControlsUI(root);
        }
        syncLegendUI(root);
        updateInspectorUI(root);
        updateReadout(root);
        ensureLoopRunning(root);
    }

    function syncViewPresetUI(root) {
        root.querySelectorAll('[data-view-preset]').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-view-preset') === state.activePreset);
        });
    }

    function syncLegendUI(root) {
        root.querySelectorAll('[data-select-part]').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-select-part') === state.selectedId);
        });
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
            if (icon) icon.className = `fa-solid ${isExploded ? 'fa-compress' : 'fa-layer-group'}`;
        }
        if (toggleLabel) toggleLabel.textContent = isExploded ? copy.btnAssemble : copy.btnExplode;
        if (slider) slider.value = String(Math.round(state.targetExplode * 100));
        if (sliderVal) sliderVal.textContent = `${Math.round(state.targetExplode * 100)}%`;
    }

    function updateInspectorUI(root) {
        const panel = root.querySelector('#anatInspector');
        const titleEl = root.querySelector('#anatInfoTitle');
        const descEl = root.querySelector('#anatInfoDesc');
        if (!panel) return;

        const focusId = state.hoveredId || state.selectedId;
        const specs = getPartSpecs();
        const spec = specs.find((s) => s.id === focusId);

        if (!spec) {
            panel.classList.remove('is-visible');
            panel.setAttribute('aria-hidden', 'true');
            return;
        }

        if (titleEl) titleEl.textContent = spec.title;
        if (descEl) descEl.textContent = spec.desc;
        panel.classList.add('is-visible');
        panel.setAttribute('aria-hidden', 'false');
    }

    function updateReadout(root) {
        const el = root.querySelector('#anatReadout');
        if (!el) return;
        const specs = getPartSpecs();
        const pct = Math.round(state.targetExplode * 100);
        const yDeg = normDeg(state.yaw);
        const pDeg = Math.round(state.pitch / DEG);
        const focusId = state.hoveredId || state.selectedId;
        if (focusId) {
            const spec = specs.find((s) => s.id === focusId);
            if (spec) {
                el.textContent = `${spec.code} ${spec.shortLabel.toUpperCase()} · ${yDeg}°/${pDeg}°`;
                return;
            }
        }
        el.textContent = `YAW ${yDeg}° · PITCH ${pDeg}° · ${pct}%`;
    }

    function ensureLoopRunning(root) {
        if (!state.rafId) {
            state.lastTime = performance.now();
            startAnimLoop(root);
        }
    }

    function startAnimLoop(root) {
        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const step = (now) => {
            const dt = Math.min(0.05, Math.max(0.001, (now - state.lastTime) / 1000));
            state.lastTime = now;

            let anyMoving = false;
            const opening = state.targetExplode > 0.5;
            const stiffness = 175;
            const damping = 22;

            // Smooth camera follow (exponential easing)
            const camFollow = reducedMotion ? 1 : (1 - Math.exp(-12 * dt));
            const dYaw = state.targetYaw - state.yaw;
            const dPitch = state.targetPitch - state.pitch;
            if (Math.abs(dYaw) > 0.0008 || Math.abs(dPitch) > 0.0008) {
                state.yaw += dYaw * camFollow;
                state.pitch += dPitch * camFollow;
                anyMoving = true;
            } else {
                state.yaw = state.targetYaw;
                state.pitch = state.targetPitch;
            }

            // Update assembly springs
            ASSEMBLIES.forEach((asm, idx) => {
                const sp = state.springs[idx];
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
            });

            render3DFrame(root);
            updateReadout(root);

            if (anyMoving) {
                state.rafId = requestAnimationFrame(step);
            } else {
                state.rafId = null;
            }
        };

        state.rafId = requestAnimationFrame(step);
    }

    window.refreshLambangAnatomy = function () {
        const root = document.getElementById('lambangAnatomyRoot');
        if (!root) return;
        renderAnatomyShell(root);
        bindAnatomyEvents(root);
        render3DFrame(root);
        updateInspectorUI(root);
        updateReadout(root);
    };

    window.initLambangAnatomy = initLambangAnatomy;
})();
