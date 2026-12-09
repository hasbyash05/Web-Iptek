/* ==========================================================================
   PURE IMAGE-SEQUENCE SCROLL ENGINE v2.0
   Graceful Interactions: Cursor Spotlight, Magnetic CTAs, Chapter Scrubber,
   Auto-Play Cinema Mode, Hold-to-Focus Depth Zoom, Gentle Ambient Audio
   ========================================================================== */
(function () {
    'use strict';

    const dir = document.body.dataset.seqDir || 'img/seq-tem';
    const totalFrames = parseInt(document.body.dataset.seqCount || '357', 10);
    const ext = document.body.dataset.seqExt || 'webp';
    const seqTheme = document.body.dataset.seq || 'tem';

    const stageEl = document.querySelector('.sq-stage');
    const canvas = document.getElementById('sqCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const spotlightEl = document.getElementById('sqSpotlight');
    const cursorEl = document.getElementById('sqCursor');
    const progressEl = document.getElementById('sqProgress');
    const readoutEl = document.getElementById('sqReadout');
    const hintEl = document.getElementById('sqHint');
    const finaleEl = document.getElementById('sqFinale');
    const replayBtn = document.getElementById('sqReplayBtn');
    const autoPlayBtn = document.getElementById('sqAutoBtn');
    const audioBtn = document.getElementById('sqAudioBtn');
    const loaderEl = document.getElementById('sqLoader');
    const loaderFill = document.getElementById('sqLoaderFill');
    const loaderText = document.getElementById('sqLoaderText');
    const caps = Array.from(document.querySelectorAll('.sq-cap'));
    const railItems = Array.from(document.querySelectorAll('.sq-rail-item'));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover)').matches;

    let cW = 0, cH = 0;
    let lastDrawnIdx = -1;
    let currentFrame = 0;
    let loadedCount = 0;
    let readyShown = false;
    let autoPlaying = false;
    let isFocusing = false;
    let focusScale = 1;
    let lastChapterIdx = -1;
    const images = new Array(totalFrames);

    // 1. LENIS SILKY SMOOTH SCROLL
    let lenis = null;
    if (!reduced && typeof window.Lenis === 'function') {
        lenis = new window.Lenis({
            duration: 1.35,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 0.9
        });
        function rafLenis(time) { lenis.raf(time); requestAnimationFrame(rafLenis); }
        requestAnimationFrame(rafLenis);
    }

    function scrollToProgress(pct) {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const targetY = Math.max(0, Math.min(maxScroll, pct * maxScroll));
        if (lenis) lenis.scrollTo(targetY, { duration: 1.5 });
        else window.scrollTo({ top: targetY, behavior: 'smooth' });
    }

    if (replayBtn) {
        replayBtn.addEventListener('click', () => {
            autoPlaying = false;
            if (autoPlayBtn) autoPlayBtn.classList.remove('is-active');
            scrollToProgress(0);
        });
    }

    // Mark intro as seen when visitor proceeds to the main dashboard (index.html)
    Array.from(document.querySelectorAll('a[href^="index.html"]')).forEach((link) => {
        link.addEventListener('click', () => {
            try { sessionStorage.setItem('iptek_intro_seen', '1'); } catch (e) {}
        });
    });

    // 2. GRACEFUL SUBTLE WEB AUDIO AMBIENT CHIME (default OFF)
    let audioCtx = null;
    let audioOn = false;
    let droneGain = null;

    function toggleAudio() {
        audioOn = !audioOn;
        if (audioBtn) {
            audioBtn.classList.toggle('is-active', audioOn);
            audioBtn.textContent = audioOn ? 'SOUND: ON' : 'SOUND: OFF';
        }
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        if (audioOn) {
            if (!audioCtx) {
                audioCtx = new Ctor();
                const osc = audioCtx.createOscillator();
                const filter = audioCtx.createBiquadFilter();
                droneGain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.value = seqTheme === 'k3' ? 110 : seqTheme === 'alk' ? 146.8 : 130.8;
                filter.type = 'lowpass';
                filter.frequency.value = 320;
                droneGain.gain.value = 0.018;
                osc.connect(filter);
                filter.connect(droneGain);
                droneGain.connect(audioCtx.destination);
                osc.start();
            }
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
            if (droneGain) droneGain.gain.setTargetAtTime(0.018, audioCtx.currentTime, 0.3);
        } else if (droneGain && audioCtx) {
            droneGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.2);
        }
    }

    function playSoftChime(step) {
        if (!audioOn || !audioCtx) return;
        const notes = seqTheme === 'k3' ? [220, 261.6, 329.6, 392] : seqTheme === 'alk' ? [293.6, 349.2, 440, 523.2] : [261.6, 311.1, 392, 466.1];
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = notes[step % notes.length];
        g.gain.setValueAtTime(0.025, audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.36);
    }

    if (audioBtn) audioBtn.addEventListener('click', toggleAudio);

    // 3. INTERACTIVE AUTO-PLAY CINEMA MODE & CHAPTER SCRUBBER
    if (autoPlayBtn) {
        autoPlayBtn.addEventListener('click', () => {
            autoPlaying = !autoPlaying;
            autoPlayBtn.classList.toggle('is-active', autoPlaying);
            autoPlayBtn.textContent = autoPlaying ? 'PAUSE' : 'AUTO PLAY';
        });
    }

    // Stop auto-play gracefully if user grabs wheel or touches screen
    ['wheel', 'touchstart'].forEach((ev) => {
        window.addEventListener(ev, () => {
            if (autoPlaying) {
                autoPlaying = false;
                if (autoPlayBtn) {
                    autoPlayBtn.classList.remove('is-active');
                    autoPlayBtn.textContent = 'AUTO PLAY';
                }
            }
        }, { passive: true });
    });

    railItems.forEach((btn) => {
        btn.addEventListener('click', () => {
            autoPlaying = false;
            if (autoPlayBtn) {
                autoPlayBtn.classList.remove('is-active');
                autoPlayBtn.textContent = 'AUTO PLAY';
            }
            const pct = parseFloat(btn.dataset.pos || '0');
            scrollToProgress(pct);
        });
    });

    // Keyboard chapter navigation (Space = toggle Play, ArrowDown/Up = step)
    document.addEventListener('keydown', (e) => {
        if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
        if (e.code === 'Space' && autoPlayBtn) {
            e.preventDefault();
            autoPlayBtn.click();
        }
    });

    // 4. CANVAS SIZING & SMART WAVE PRELOADER
    function resizeCanvas() {
        if (!canvas || !ctx) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cW = canvas.clientWidth || window.innerWidth;
        cH = canvas.clientHeight || window.innerHeight;
        canvas.width = cW * dpr;
        canvas.height = cH * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        lastDrawnIdx = -1;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    function frameUrl(idx) {
        return `${dir}/f_${String(idx + 1).padStart(4, '0')}.${ext}?v=2`;
    }
    function markReady() {
        if (readyShown) return;
        readyShown = true;
        if (loaderEl) loaderEl.classList.add('is-done');
    }

    let nextToQueue = 0;
    function queueNext() {
        if (nextToQueue >= totalFrames) return;
        const i = nextToQueue++;
        const img = new Image();
        img.decoding = 'async';
        const done = () => {
            loadedCount++;
            const pct = Math.min(100, Math.round((loadedCount / Math.min(totalFrames, 18)) * 100));
            if (loaderFill) loaderFill.style.width = `${pct}%`;
            if (loaderText) loaderText.textContent = `MEMUAT SEQUENCE ${pct}%`;
            if (i === 0) drawFrame(0);
            if (loadedCount >= Math.min(16, totalFrames)) markReady();
            queueNext();
        };
        img.onload = done;
        img.onerror = done;
        img.src = frameUrl(i);
        images[i] = img;
    }
    for (let k = 0; k < Math.min(6, totalFrames); k++) queueNext();
    setTimeout(markReady, 2800);

    function drawFrame(idx) {
        if (!ctx) return;
        const clamped = Math.max(0, Math.min(totalFrames - 1, idx));
        if (clamped === lastDrawnIdx) return;

        let img = images[clamped];
        if (!img || !img.complete || img.naturalWidth === 0) {
            for (let off = 1; off < 40; off++) {
                const prev = images[clamped - off];
                if (prev && prev.complete && prev.naturalWidth > 0) { img = prev; break; }
            }
        }
        if (!img || !img.complete || img.naturalWidth === 0) return;

        const iw = img.naturalWidth, ih = img.naturalHeight;
        const scale = Math.max(cW / iw, cH / ih);
        const dw = iw * scale, dh = ih * scale;
        ctx.drawImage(img, (cW - dw) * 0.5, (cH - dh) * 0.5, dw, dh);
        lastDrawnIdx = clamped;
    }

    // 5. SUBTLE CURSOR SPOTLIGHT, MAGNETIC CTAS & HOLD-TO-FOCUS ZOOM
    const ptr = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5, nx: 0, ny: 0 };
    const cam = { x: ptr.x, y: ptr.y, nx: 0, ny: 0 };

    if (canHover) {
        window.addEventListener('pointermove', (e) => {
            ptr.x = e.clientX;
            ptr.y = e.clientY;
            ptr.nx = (e.clientX / window.innerWidth - 0.5) * 2;
            ptr.ny = (e.clientY / window.innerHeight - 0.5) * 2;
            const hoveringBtn = Boolean(e.target && e.target.closest('a, button'));
            if (cursorEl) cursorEl.classList.toggle('is-hover', hoveringBtn);
        }, { passive: true });

        // Magnetic pull on buttons and topbar pills
        const magnetics = Array.from(document.querySelectorAll('.sq-btn, .sq-pill'));
        magnetics.forEach((el) => {
            el.addEventListener('pointermove', (e) => {
                const r = el.getBoundingClientRect();
                const dx = (e.clientX - (r.left + r.width * 0.5)) * 0.24;
                const dy = (e.clientY - (r.top + r.height * 0.5)) * 0.28;
                el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            });
            el.addEventListener('pointerleave', () => {
                el.style.transform = '';
            });
        });
    }

    // Hold anywhere on canvas (outside buttons) for graceful Focus Depth Zoom
    window.addEventListener('pointerdown', (e) => {
        if (e.target && e.target.closest('a, button, .sq-rail')) return;
        isFocusing = true;
        if (stageEl) stageEl.classList.add('is-focusing');
        if (cursorEl) cursorEl.classList.add('is-focus');
    });
    const endFocus = () => {
        isFocusing = false;
        if (stageEl) stageEl.classList.remove('is-focusing');
        if (cursorEl) cursorEl.classList.remove('is-focus');
    };
    window.addEventListener('pointerup', endFocus);
    window.addEventListener('pointercancel', endFocus);

    // 6. MAIN 60FPS RENDER LOOP
    function tick() {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

        if (autoPlaying && !reduced) {
            const nextY = window.scrollY + maxScroll * 0.0011;
            if (nextY >= maxScroll) {
                autoPlaying = false;
                if (autoPlayBtn) {
                    autoPlayBtn.classList.remove('is-active');
                    autoPlayBtn.textContent = 'AUTO PLAY';
                }
            } else {
                window.scrollTo(0, nextY);
            }
        }

        const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        const targetFrame = p * (totalFrames - 1);

        currentFrame += (targetFrame - currentFrame) * (reduced ? 1 : 0.09);
        const frameIdx = Math.round(currentFrame);
        drawFrame(frameIdx);

        if (progressEl) progressEl.style.setProperty('--sq-pct', `${(p * 100).toFixed(2)}%`);
        if (readoutEl) readoutEl.textContent = `${String(frameIdx + 1).padStart(3, '0')} / ${totalFrames}`;
        if (hintEl) hintEl.classList.toggle('is-hide', p > 0.03);

        let activeChapter = -1;
        for (let i = 0; i < caps.length; i++) {
            const c = caps[i];
            const a = parseFloat(c.dataset.start || '0');
            const b = parseFloat(c.dataset.end || '0');
            const show = p >= a && p <= b;
            c.classList.toggle('is-show', show);
            if (show) activeChapter = i;
        }
        if (p >= 0.935) activeChapter = 4;

        if (activeChapter !== -1 && activeChapter !== lastChapterIdx) {
            playSoftChime(activeChapter);
            lastChapterIdx = activeChapter;
        }

        railItems.forEach((item, idx) => {
            item.classList.toggle('is-active', idx === activeChapter);
        });

        if (finaleEl) finaleEl.classList.toggle('is-show', p >= 0.935);

        if (!reduced && canvas) {
            cam.x += (ptr.x - cam.x) * 0.08;
            cam.y += (ptr.y - cam.y) * 0.08;
            cam.nx += (ptr.nx - cam.nx) * 0.055;
            cam.ny += (ptr.ny - cam.ny) * 0.055;

            focusScale += ((isFocusing ? 1.045 : 1.0) - focusScale) * 0.08;

            if (canHover) {
                if (spotlightEl) {
                    spotlightEl.style.setProperty('--mx', `${cam.x.toFixed(1)}px`);
                    spotlightEl.style.setProperty('--my', `${cam.y.toFixed(1)}px`);
                }
                if (cursorEl) {
                    cursorEl.style.transform = `translate3d(${(cam.x - 11).toFixed(1)}px, ${(cam.y - 11).toFixed(1)}px, 0)`;
                }
            }

            canvas.style.transform = `translate3d(${(cam.nx * -12).toFixed(1)}px, ${(cam.ny * -8).toFixed(1)}px, 0) rotateY(${(cam.nx * 2.2).toFixed(2)}deg) rotateX(${(cam.ny * -1.6).toFixed(2)}deg) scale(${focusScale.toFixed(3)})`;
        }

        requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
})();
