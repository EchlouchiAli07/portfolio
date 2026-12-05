/* =========================================================
   PORTFOLIO — ALI ECHLOUCHI
   Animations (GSAP + ScrollTrigger + Lenis), i18n,
   palette de commandes et assistant IA.
   Tout fonctionne aussi sans les bibliothèques (repli statique).
   ========================================================= */
(() => {
    'use strict';

    // ---------- Helpers ----------
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
    const root = document.documentElement;
    const body = document.body;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

    const CV_URL = 'assets/docs/Ali-Echlouchi-CV.pdf?v=2';
    const IS_LOCAL = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
    const API_URL = IS_LOCAL ? 'http://localhost:3001' : 'https://portfolio-ali-backend.onrender.com';
    // Assistant IA : false = réponses intégrées au site (aucun serveur requis).
    // Passer à true une fois le backend (dossier backend/) déployé à l'adresse API_URL.
    const CHAT_API_ENABLED = false;
    const FORMSPREE_URL = 'https://formspree.io/f/xpqjqqgg';

    // L'adresse de contact vient du lien affiché dans la section Contact (source unique).
    const emailLink = () => $('.email-big__link');
    const getEmail = () => ((emailLink() || {}).textContent || '').trim();

    const store = {
        get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* stockage indisponible */ } }
    };
    const session = {
        get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* stockage indisponible */ } }
    };

    function fetchWithTimeout(url, options = {}, ms = 12000) {
        const ctrl = new AbortController();
        const id = setTimeout(() => ctrl.abort(), ms);
        return fetch(url, { ...options, signal: ctrl.signal }).finally(() => clearTimeout(id));
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    // ---------- i18n ----------
    const I18N = window.translations || {};
    let lang = I18N[store.get('language')] ? store.get('language') : 'fr';

    function t(key) {
        const pack = I18N[lang] || {};
        let v = pack[key] !== undefined ? pack[key] : (I18N.fr && I18N.fr[key] !== undefined ? I18N.fr[key] : '');
        if (typeof v === 'string') v = v.replace(/\{email\}/g, getEmail());
        return v;
    }

    const langHooks = [];
    function onLanguageChange(fn) { langHooks.push(fn); }

    function applyLanguage(next) {
        lang = I18N[next] ? next : 'fr';
        root.setAttribute('lang', lang);
        root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

        $$('[data-i18n]').forEach(el => {
            const v = t(el.dataset.i18n);
            if (typeof v === 'string' && v) el.innerHTML = v;
        });
        $$('[data-i18n-placeholder]').forEach(el => {
            const v = t(el.dataset.i18nPlaceholder);
            if (v) el.setAttribute('placeholder', v);
        });
        $$('[data-i18n-aria]').forEach(el => {
            const v = t(el.dataset.i18nAria);
            if (v) el.setAttribute('aria-label', v);
        });

        const cur = $('.current-lang');
        if (cur) cur.textContent = lang.toUpperCase();
        $$('[data-lang]').forEach(b => b.classList.toggle('is-active', b.dataset.lang === lang));
        if (t('meta_title')) document.title = t('meta_title');
        renderHeroName();

        store.set('language', lang);
        langHooks.forEach(fn => fn(lang));
    }

    // ---------- Toasts ----------
    function toast(message, type = 'ok', ms = 3800) {
        const box = $('.toasts');
        if (!box) return;
        const el = document.createElement('div');
        el.className = 'toast' + (type === 'error' ? ' toast--error' : '');
        el.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i><span></span>`;
        el.querySelector('span').textContent = message;
        box.appendChild(el);
        setTimeout(() => {
            el.classList.add('is-leaving');
            setTimeout(() => el.remove(), 400);
        }, ms);
    }

    // ---------- Smooth scroll (Lenis) ----------
    let lenis = null;

    function initSmoothScroll() {
        if (prefersReduced || typeof window.Lenis === 'undefined') return;
        lenis = new window.Lenis({
            duration: 1.15,
            easing: x => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
            smoothWheel: true
        });
        if (hasGSAP) {
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add(time => lenis.raf(time * 1000));
            gsap.ticker.lagSmoothing(0);
        } else {
            const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
            requestAnimationFrame(raf);
        }
    }

    function scrollToTarget(target) {
        let el = typeof target === 'string' ? $(target) : target;
        if (!el) return;
        // Une section épinglée (projets) se repère par son conteneur, sinon on viserait la fin de l'épinglage
        if (el.parentElement && el.parentElement.classList.contains('pin-spacer')) el = el.parentElement;
        if (lenis) lenis.scrollTo(el, { duration: 1.4 });
        else el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }

    function initAnchors() {
        document.addEventListener('click', e => {
            const a = e.target.closest('a[href^="#"]');
            if (!a) return;
            const id = a.getAttribute('href');
            if (id.length < 2 || !$(id)) return;
            e.preventDefault();
            scrollToTarget(id);
        });
    }

    // ---------- Theme : « Terminateur » ----------
    // Le bouton est une petite planète : sa phase (0 = nouvelle lune, 0.5 = pleine) se dessine
    // comme une vraie phase lunaire. La ligne jour/nuit avance toujours de droite à gauche,
    // et la page entière bascule avec la même courbe, partie du bouton.
    const Orb = (() => {
        const PHASE = { light: 0.5, dark: 0.88 };
        const R = 6.6, C = 12;
        let phase = PHASE.dark, raf = 0, busyUntil = 0;
        const isDark = () => root.getAttribute('data-theme') !== 'light';

        function path(p) {
            p = ((p % 1) + 1) % 1;
            const rx = Math.abs(Math.cos(2 * Math.PI * p)) * R;
            const top = `${C} ${C - R}`, bottom = `${C} ${C + R}`;
            const waxing = p < 0.5;
            const edge = waxing ? (p < 0.25 ? 0 : 1) : (p < 0.75 ? 0 : 1);
            return `M${top} A${R} ${R} 0 0 ${waxing ? 1 : 0} ${bottom} A${rx.toFixed(3)} ${R} 0 0 ${edge} ${top}Z`;
        }

        function draw(p) {
            phase = p;
            const lit = $('.orb__lit');
            if (!lit) return;
            lit.setAttribute('d', path(p));
            const illum = (1 - Math.cos(2 * Math.PI * p)) / 2;
            const svg = lit.ownerSVGElement;
            svg.style.setProperty('--sun', Math.max(0, (illum - 0.82) / 0.18).toFixed(3));
            svg.style.setProperty('--night', Math.max(0, (0.45 - illum) / 0.45).toFixed(3));
        }

        // Toujours vers l'avant : la phase ne recule jamais, comme une rotation réelle
        function to(target, duration) {
            cancelAnimationFrame(raf);
            const from = phase;
            let end = Math.floor(from) + target;
            while (end <= from + 0.001) end += 1;
            if (prefersReduced || !duration) { draw(end); return; }
            const t0 = performance.now();
            busyUntil = t0 + duration;
            const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
            const step = now => {
                const k = Math.min(1, (now - t0) / duration);
                draw(from + (end - from) * ease(k));
                if (k < 1) raf = requestAnimationFrame(step);
            };
            raf = requestAnimationFrame(step);
        }

        // Aperçu au survol : le terminateur glisse un peu, pour annoncer ce qui va arriver
        function peek(on) {
            if (prefersReduced || performance.now() < busyUntil) return;
            const base = Math.floor(phase) + (isDark() ? PHASE.dark : PHASE.light);
            const goal = on ? base + 0.06 : base;
            cancelAnimationFrame(raf);
            const from = phase, t0 = performance.now();
            const step = now => {
                const k = Math.min(1, (now - t0) / 380);
                draw(from + (goal - from) * (1 - Math.pow(1 - k, 3)));
                if (k < 1) raf = requestAnimationFrame(step);
            };
            raf = requestAnimationFrame(step);
        }

        return { init() { draw(isDark() ? PHASE.dark : PHASE.light); }, to: (theme, d) => to(PHASE[theme], d), peek };
    })();

    function syncThemeUI() {
        const dark = root.getAttribute('data-theme') !== 'light';
        const label = t(dark ? 'ui_theme_light' : 'ui_theme_dark');
        $$('[data-theme-toggle]').forEach(b => { b.setAttribute('aria-label', label); b.title = label; });
        const meta = $('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', dark ? '#0b0b0d' : '#f4f3ef');
    }

    const SWEEP_MS = 1100;
    function toggleTheme(e) {
        const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        const commit = () => {
            root.setAttribute('data-theme', next);
            store.set('theme', next);
            syncThemeUI();
            NeuralField.refreshColors();
        };
        Orb.to(next, SWEEP_MS);

        if (prefersReduced || !document.startViewTransition) { commit(); return; }

        // Point de départ : le bouton (ou son centre si l'action vient du clavier / de la palette)
        const btn = $('[data-theme-toggle]');
        const r = btn ? btn.getBoundingClientRect() : { left: innerWidth, top: 0, width: 0, height: 0 };
        const x = e && e.clientX ? e.clientX : r.left + r.width / 2;
        const y = e && e.clientY ? e.clientY : r.top + r.height / 2;
        // Ellipse très haute : son bord est une courbe douce, comme le terminateur d'une planète
        const ry = innerHeight * 3;
        const rx = Math.max(x, innerWidth - x) * 1.15;

        root.classList.add('is-sweeping');
        const vt = document.startViewTransition(commit);
        vt.ready.then(() => {
            root.animate(
                { clipPath: [`ellipse(0px ${ry}px at ${x}px ${y}px)`, `ellipse(${rx}px ${ry}px at ${x}px ${y}px)`] },
                { duration: SWEEP_MS, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
            );
        }).catch(() => {});
        vt.finished.finally(() => root.classList.remove('is-sweeping'));
    }

    function initTheme() {
        Orb.init();
        syncThemeUI();
        $$('[data-theme-toggle]').forEach(b => {
            b.addEventListener('click', toggleTheme);
            b.addEventListener('pointerenter', () => Orb.peek(true));
            b.addEventListener('pointerleave', () => Orb.peek(false));
        });
        onLanguageChange(syncThemeUI);
    }

    // ---------- Langue : « Re-génération » ----------
    // Au changement de langue, le texte visible est réécrit jeton par jeton, avec un curseur,
    // comme la sortie d'un modèle de langage.
    const Regen = (() => {
        let gen = 0;

        function tokenize(text, wordMode) {
            const out = [];
            const re = /(\s+)|(\S+)/g;
            let m;
            while ((m = re.exec(text))) {
                if (m[1]) { if (out.length) out[out.length - 1] += m[1]; else out.push(m[1]); continue; }
                const w = [...m[2]];
                // Arabe : mot entier (l'écriture est liée). Sinon : morceaux de ~4 caractères, à la façon d'un tokenizer BPE
                if (wordMode || w.length <= 6) { out.push(m[2]); continue; }
                for (let i = 0; i < w.length; i += 4) out.push(w.slice(i, i + 4).join(''));
            }
            return out;
        }

        function wrap(el, wordMode) {
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            const nodes = [];
            while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
            const toks = [], holders = [];
            nodes.forEach(node => {
                const spans = tokenize(node.nodeValue, wordMode).map(s => {
                    const sp = document.createElement('span');
                    sp.className = 'tok';
                    sp.textContent = s;
                    return sp;
                });
                if (!spans.length) return;
                node.replaceWith(...spans);
                toks.push(...spans);
                holders.push({ node, spans });
            });
            return { toks, holders };
        }

        // Remet les nœuds texte d'origine : le DOM redevient exactement ce qu'il était
        function unwrap(holders) {
            holders.forEach(({ node, spans }) => {
                if (!spans[0].parentNode) return;
                spans[0].before(node);
                spans.forEach(s => s.remove());
            });
        }

        function run() {
            if (prefersReduced || document.hidden) return;
            const my = ++gen;
            const vh = innerHeight;
            const wordMode = lang === 'ar';
            const jobs = [];
            $$('[data-i18n]').forEach(el => {
                if (jobs.length >= 48) return;
                if (el.closest('.lang__menu, [data-statement], [aria-hidden="true"]')) return;
                if (el.parentElement && el.parentElement.closest('[data-i18n]')) return;
                const r = el.getBoundingClientRect();
                if (!r.width || r.bottom < 0 || r.top > vh) return;
                if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return;
                jobs.push({ el, top: r.top });
            });
            if (!jobs.length) return;

            const now0 = performance.now();
            jobs.forEach(j => {
                Object.assign(j, wrap(j.el, wordMode));
                j.start = now0 + 40 + Math.min(1, Math.max(0, j.top / vh)) * 320;
                j.dur = Math.min(1000, Math.max(260, 160 + j.toks.length * 26));
                j.shown = 0;
                j.caret = document.createElement('span');
                j.caret.className = 'tok-caret';
                j.caret.setAttribute('aria-hidden', 'true');
                if (j.toks[0]) j.toks[0].before(j.caret);
            });

            const finish = j => {
                j.caret.remove();
                j.done = true;
                setTimeout(() => unwrap(j.holders), 520);
            };

            // Onglet masqué : requestAnimationFrame s'arrête, on affiche tout d'un coup plutôt que de laisser du texte invisible
            const abort = () => {
                document.removeEventListener('visibilitychange', flush);
                jobs.forEach(j => { j.caret.remove(); unwrap(j.holders); });
            };
            function flush() { if (document.hidden && my === gen) { gen++; abort(); } }
            document.addEventListener('visibilitychange', flush);

            const step = now => {
                if (my !== gen) { abort(); return; }
                let pending = false;
                jobs.forEach(j => {
                    if (j.done) return;
                    const k = (now - j.start) / j.dur;
                    if (k < 0) { pending = true; return; }
                    const target = Math.min(j.toks.length, Math.ceil(k * j.toks.length));
                    for (; j.shown < target; j.shown++) j.toks[j.shown].classList.add('is-on');
                    if (j.shown >= j.toks.length) finish(j);
                    else { j.toks[j.shown].before(j.caret); pending = true; }
                });
                if (pending) requestAnimationFrame(step);
                else document.removeEventListener('visibilitychange', flush);
            };
            requestAnimationFrame(step);
        }

        return { run, cancel() { gen++; } };
    })();

    function flipLangCode() {
        const cur = $('.current-lang');
        if (!cur || prefersReduced || !cur.animate) return;
        cur.animate(
            [{ transform: 'translateY(110%)', opacity: 0, filter: 'blur(3px)' }, { transform: 'none', opacity: 1, filter: 'none' }],
            { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
    }

    function switchLanguage(code) {
        if (code === lang) return;
        Regen.cancel();
        applyLanguage(code);
        flipLangCode();
        if (hasGSAP && !prefersReduced && Hero.played) {
            gsap.fromTo('.hero__title .char', { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.035 });
        }
        Regen.run();
    }

    // ---------- Language menu ----------
    function initLangMenu() {
        const btn = $('[data-lang-toggle]');
        const menu = $('.lang__menu');
        if (!btn || !menu) return;
        const items = $$('[data-lang]', menu);
        const hl = $('.lang__hl', menu);

        // Surlignage qui glisse d'une option à l'autre
        const moveHl = item => {
            if (!hl || !item) return;
            hl.style.transform = `translateY(${item.offsetTop}px)`;
            hl.style.height = `${item.offsetHeight}px`;
            hl.classList.add('is-on');
        };
        const active = () => items.find(b => b.dataset.lang === lang) || items[0];

        const isOpen = () => menu.classList.contains('is-open');
        const open = (focusItem = true) => {
            menu.classList.add('is-open');
            btn.setAttribute('aria-expanded', 'true');
            requestAnimationFrame(() => {
                moveHl(active());
                if (focusItem) active().focus({ preventScroll: true });
            });
        };
        const close = (refocus = false) => {
            if (!isOpen()) return;
            menu.classList.remove('is-open');
            btn.setAttribute('aria-expanded', 'false');
            if (refocus) btn.focus({ preventScroll: true });
        };

        btn.addEventListener('click', e => {
            e.stopPropagation();
            if (isOpen()) close(); else open(e.detail === 0);
        });
        btn.addEventListener('keydown', e => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); }
        });
        menu.addEventListener('click', e => {
            e.stopPropagation();
            const b = e.target.closest('[data-lang]');
            if (!b) return;
            close(true);
            switchLanguage(b.dataset.lang);
        });
        items.forEach(b => {
            b.addEventListener('pointerenter', () => moveHl(b));
            b.addEventListener('focus', () => moveHl(b));
        });
        menu.addEventListener('pointerleave', () => moveHl(active()));
        menu.addEventListener('keydown', e => {
            const i = items.indexOf(document.activeElement);
            const go = n => { e.preventDefault(); items[(n + items.length) % items.length].focus(); };
            if (e.key === 'ArrowDown') go(i + 1);
            else if (e.key === 'ArrowUp') go(i - 1);
            else if (e.key === 'Home') go(0);
            else if (e.key === 'End') go(items.length - 1);
            else if (e.key === 'Tab') close();
        });
        document.addEventListener('click', () => close());
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) close(true); });

        onLanguageChange(code => {
            items.forEach(b => b.setAttribute('aria-checked', String(b.dataset.lang === code)));
            btn.setAttribute('aria-label', t('ui_lang_label'));
        });
    }

    // ---------- Clock ----------
    function initClock() {
        const clocks = $$('.clock');
        const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Casablanca' });
        const tick = () => { const s = fmt.format(new Date()); clocks.forEach(c => { c.textContent = s; }); };
        tick();
        setInterval(tick, 20000);
        $$('.year').forEach(y => { y.textContent = new Date().getFullYear(); });
    }

    // ---------- Scrolled state ----------
    function initScrollState() {
        const update = () => body.classList.toggle('is-scrolled', window.scrollY > 40);
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    // ---------- Neural field (canvas du hero) ----------
    const NeuralField = (() => {
        let canvas, ctx, w = 0, h = 0, dpr = 1, nodes = [], running = false, raf = 0;
        let color = '143,125,255';
        const mouse = { x: -9999, y: -9999 };

        function readColor() {
            const hex = getComputedStyle(root).getPropertyValue('--accent').trim();
            const m = hex.match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
            if (m) color = `${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)}`;
        }

        function resize() {
            const rect = canvas.getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = rect.width; h = rect.height;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.min(110, Math.round((w * h) / 15000));
            nodes = Array.from({ length: count }, () => ({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35,
                r: Math.random() * 1.6 + 0.6
            }));
            if (!running) draw();
        }

        function draw() {
            ctx.clearRect(0, 0, w, h);
            const linkDist = Math.min(150, w / 8);
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                if (running) {
                    const dxm = mouse.x - n.x, dym = mouse.y - n.y;
                    const dm = Math.hypot(dxm, dym);
                    if (dm < 180) { n.vx += dxm * 0.00006; n.vy += dym * 0.00006; }
                    n.vx *= 0.995; n.vy *= 0.995;
                    if (Math.abs(n.vx) < 0.05) n.vx += (Math.random() - 0.5) * 0.02;
                    if (Math.abs(n.vy) < 0.05) n.vy += (Math.random() - 0.5) * 0.02;
                    n.x += n.vx; n.y += n.vy;
                    if (n.x < 0 || n.x > w) n.vx *= -1;
                    if (n.y < 0 || n.y > h) n.vy *= -1;
                }
                for (let j = i + 1; j < nodes.length; j++) {
                    const m = nodes[j];
                    const d = Math.hypot(n.x - m.x, n.y - m.y);
                    if (d < linkDist) {
                        ctx.strokeStyle = `rgba(${color},${(1 - d / linkDist) * 0.22})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
                    }
                }
                const near = Math.hypot(mouse.x - n.x, mouse.y - n.y) < 180;
                ctx.fillStyle = `rgba(${color},${near ? 0.95 : 0.55})`;
                ctx.beginPath(); ctx.arc(n.x, n.y, near ? n.r + 0.8 : n.r, 0, Math.PI * 2); ctx.fill();
                if (near) {
                    ctx.strokeStyle = `rgba(${color},0.18)`;
                    ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
                }
            }
        }

        function loop() {
            draw();
            if (running) raf = requestAnimationFrame(loop);
        }

        function start() { if (running || prefersReduced) return; running = true; loop(); }
        function stop() { running = false; cancelAnimationFrame(raf); }

        function init() {
            canvas = $('.hero__canvas');
            if (!canvas || !canvas.getContext) return;
            ctx = canvas.getContext('2d');
            readColor();
            resize();
            new ResizeObserver(resize).observe(canvas);
            const hero = $('.hero');
            hero.addEventListener('pointermove', e => {
                const r = canvas.getBoundingClientRect();
                mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
            });
            hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
            new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(hero);
            document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
        }

        return { init, refreshColors() { if (ctx) { readColor(); if (!running) draw(); } } };
    })();

    // ---------- Hero ----------
    function splitChars(el) {
        const text = el.dataset.name ? t(el.dataset.name) : el.textContent;
        el.textContent = '';
        // L'arabe est une écriture liée : découper lettre par lettre casserait les liaisons,
        // on anime donc le mot entier.
        const parts = lang === 'ar' ? [text] : [...text];
        parts.forEach(ch => {
            const s = document.createElement('span');
            s.className = 'char';
            s.textContent = ch === ' ' ? ' ' : ch;
            el.appendChild(s);
        });
    }

    // Nom du hero : traduit et redécoupé à chaque changement de langue
    function renderHeroName() {
        $$('.split-chars[data-name]').forEach(splitChars);
        const h1 = $('.hero__title');
        if (h1) h1.setAttribute('aria-label', t('name_full'));
        if (hasGSAP && !prefersReduced && !Hero.played) gsap.set('.hero__title .char', { yPercent: 115 });
    }

    const Hero = {
        played: false,
        prepare() {
            $$('.split-chars').forEach(splitChars);
            if (!hasGSAP || prefersReduced) return;
            gsap.set('.hero__title .char', { yPercent: 115 });
            gsap.set('[data-hero-fade]', { autoAlpha: 0, y: 24 });
            gsap.set('[data-hero-photo] .portrait', { clipPath: 'inset(100% 0% 0% 0%)' });
            gsap.set('.hero__tag', { autoAlpha: 0, scale: 0.9 });
            gsap.set(['.corner', '.ai-fab'], { autoAlpha: 0, y: -10 });
        },
        intro() {
            this.played = true;
            if (!hasGSAP || prefersReduced) return;
            const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
            tl.to('.hero__title .char', { yPercent: 0, duration: 1.4, stagger: 0.035 })
                .to('[data-hero-photo] .portrait', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0)
                .fromTo('[data-hero-photo] img', { scale: 1.35 }, { scale: 1.12, duration: 2 }, 0)
                .to('[data-hero-fade]', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.35)
                .to('.hero__tag', { autoAlpha: 1, scale: 1, duration: 1, stagger: 0.12 }, 0.9)
                .to(['.corner', '.ai-fab'], { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.05 }, 0.6);

            // Parallaxe au défilement
            const scrub = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
            gsap.to('.portrait img', { yPercent: 12, ease: 'none', scrollTrigger: scrub });
            gsap.to('.hero__title', { yPercent: -18, ease: 'none', scrollTrigger: { ...scrub } });
            gsap.to('.hero__tag--a', { y: -60, ease: 'none', scrollTrigger: { ...scrub } });
            gsap.to('.hero__tag--b', { y: 40, ease: 'none', scrollTrigger: { ...scrub } });
            gsap.to('.hero__canvas, .hero__glow', {
                autoAlpha: 0, ease: 'none',
                scrollTrigger: { trigger: '.hero', start: 'center top', end: 'bottom top', scrub: true }
            });
        }
    };

    // ---------- Rotating words ----------
    const Rotator = (() => {
        let el, words = [], i = 0, timer = 0;
        function setWords() {
            const w = t('hero_words');
            words = Array.isArray(w) && w.length ? w : ['Machine Learning'];
        }
        function next() {
            i = (i + 1) % words.length;
            if (!hasGSAP || prefersReduced) { el.textContent = words[i]; return; }
            gsap.to(el, {
                yPercent: -110, duration: 0.5, ease: 'power3.in',
                onComplete: () => {
                    el.textContent = words[i];
                    gsap.fromTo(el, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' });
                }
            });
        }
        function reset() {
            if (!el) return;
            setWords(); i = 0;
            if (hasGSAP) gsap.killTweensOf(el);
            el.textContent = words[0];
            if (hasGSAP) gsap.set(el, { yPercent: 0 });
        }
        function init() {
            el = $('.rotator__word');
            if (!el) return;
            reset();
            clearInterval(timer);
            timer = setInterval(next, 2600);
        }
        return { init, reset };
    })();

    // ---------- Marquee ----------
    function initMarquee() {
        const track = $('.marquee__track');
        if (!track) return;
        track.innerHTML += track.innerHTML;
        if (!hasGSAP || prefersReduced) return;
        const loop = gsap.to(track, { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });
        let settle;
        ScrollTrigger.create({
            trigger: '.marquee',
            start: 'top bottom',
            end: 'bottom top',
            onUpdate(self) {
                const dir = self.direction;
                const speed = gsap.utils.clamp(1, 6, Math.abs(self.getVelocity()) / 300);
                if (settle) settle.kill();
                loop.timeScale(speed * dir);
                settle = gsap.to(loop, { timeScale: dir, duration: 1.2, ease: 'power2.out' });
            }
        });
    }

    // ---------- Statement (révélation mot à mot) ----------
    const Statement = (() => {
        let tween = null;
        function build() {
            const el = $('[data-statement]');
            if (!el) return;
            if (tween) { if (tween.scrollTrigger) tween.scrollTrigger.kill(); tween.kill(); tween = null; }
            const text = el.textContent.trim();
            el.innerHTML = text.split(/\s+/).map(w => `<span class="w">${escapeHtml(w)} </span>`).join('');
            if (!hasGSAP || prefersReduced) return;
            tween = gsap.fromTo(el.querySelectorAll('.w'), { opacity: 0.14 }, {
                opacity: 1, ease: 'none', stagger: 0.08,
                scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true }
            });
        }
        return { build };
    })();

    // ---------- Reveals ----------
    function initReveals() {
        if (!hasGSAP || prefersReduced) return;

        $$('.section__head').forEach(head => {
            const title = $('.section__title', head);
            const tl = gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 85%', once: true } });
            tl.from($('.section__index', head), { autoAlpha: 0, x: -16, duration: 0.8, ease: 'expo.out' })
                .from(title, { clipPath: 'inset(0% 0% 100% 0%)', yPercent: 40, duration: 1.2, ease: 'expo.out' }, 0.05);
            const intro = $('.section__intro', head);
            if (intro) tl.from(intro, { autoAlpha: 0, y: 20, duration: 1, ease: 'expo.out' }, 0.25);
        });

        gsap.utils.toArray('[data-reveal]').forEach(el => {
            gsap.from(el, {
                autoAlpha: 0, y: 48, duration: 1.2, ease: 'expo.out',
                scrollTrigger: { trigger: el, start: 'top 88%', once: true }
            });
        });

        gsap.utils.toArray('[data-reveal-stagger]').forEach(group => {
            gsap.from(group.children, {
                autoAlpha: 0, y: 40, duration: 1.1, ease: 'expo.out', stagger: 0.09,
                scrollTrigger: { trigger: group, start: 'top 86%', once: true }
            });
        });

        const ct = $('.contact__title');
        if (ct) {
            gsap.from(ct, {
                clipPath: 'inset(0% 0% 100% 0%)', yPercent: 20, duration: 1.4, ease: 'expo.out',
                scrollTrigger: { trigger: ct, start: 'top 85%', once: true }
            });
        }

        gsap.from('.footer__big', {
            yPercent: 60, ease: 'none',
            scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true }
        });

        gsap.utils.toArray('.xp__logo').forEach(logo => {
            gsap.from(logo, {
                rotate: -12, scale: 0.8, duration: 1.2, ease: 'elastic.out(1, 0.6)',
                scrollTrigger: { trigger: logo, start: 'top 90%', once: true }
            });
        });
    }

    // ---------- Counters ----------
    function initCounters() {
        const nums = $$('[data-count]');
        const finish = el => { el.textContent = el.dataset.count; };
        if (!hasGSAP || prefersReduced) { nums.forEach(finish); return; }
        nums.forEach(el => {
            const target = parseInt(el.dataset.count, 10) || 0;
            const obj = { v: 0 };
            gsap.to(obj, {
                v: target, duration: 2, ease: 'power3.out',
                scrollTrigger: { trigger: el, start: 'top 90%', once: true },
                onUpdate: () => { el.textContent = Math.round(obj.v); }
            });
        });
    }

    // ---------- Projects : défilement horizontal épinglé ----------
    const Projects = (() => {
        let mm = null;
        function setup() {
            if (!hasGSAP || prefersReduced) return;
            if (mm) mm.revert();
            mm = gsap.matchMedia();
            mm.add('(min-width: 1024px)', () => {
                const sec = $('#projects');
                const track = $('.projects__track');
                const bar = $('.projects__bar span');
                sec.classList.add('is-horizontal');
                const sign = root.getAttribute('dir') === 'rtl' ? 1 : -1;
                const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);

                const tween = gsap.to(track, {
                    x: () => sign * dist(),
                    ease: 'none',
                    scrollTrigger: {
                        trigger: sec,
                        start: 'top top',
                        end: () => '+=' + dist(),
                        pin: true,
                        scrub: 1,
                        invalidateOnRefresh: true,
                        onUpdate: self => { if (bar) bar.style.transform = `scaleX(${self.progress})`; }
                    }
                });

                // Les cartes se redressent en entrant dans l'écran
                gsap.utils.toArray('.pcard', track).forEach(card => {
                    gsap.fromTo(card, { rotate: sign * -2.5, y: 40 }, {
                        rotate: 0, y: 0, ease: 'none',
                        scrollTrigger: {
                            trigger: card,
                            containerAnimation: tween,
                            start: sign < 0 ? 'left right' : 'right left',
                            end: 'center center',
                            scrub: true
                        }
                    });
                });

                return () => {
                    sec.classList.remove('is-horizontal');
                    gsap.set(track, { clearProps: 'transform' });
                };
            });
        }
        return { setup };
    })();

    // ---------- Timeline ----------
    function initTimeline() {
        const tl = $('.timeline');
        if (!tl || !hasGSAP || prefersReduced) return;
        tl.style.setProperty('--tl', 0);
        ScrollTrigger.create({
            trigger: tl,
            start: 'top 75%',
            end: 'bottom 55%',
            scrub: true,
            onUpdate: self => tl.style.setProperty('--tl', self.progress.toFixed(3))
        });
    }

    // ---------- Rail (progression des sections) ----------
    function initRail() {
        const sections = $$('[data-section]');
        const links = $$('[data-rail]');
        const counter = $('.rail__current');
        const setActive = idx => {
            links.forEach((l, i) => l.classList.toggle('is-active', i === idx));
            if (counter) counter.textContent = String(idx + 1).padStart(2, '0');
        };
        setActive(0);
        if (hasGSAP) {
            sections.forEach((sec, i) => {
                ScrollTrigger.create({
                    trigger: sec, start: 'top center', end: 'bottom center',
                    onToggle: self => { if (self.isActive) setActive(i); }
                });
            });
        } else {
            const io = new IntersectionObserver(entries => {
                entries.forEach(en => { if (en.isIntersecting) setActive(sections.indexOf(en.target)); });
            }, { rootMargin: '-50% 0px -50% 0px' });
            sections.forEach(s => io.observe(s));
        }
    }

    // ---------- Cursor / magnetic / tilt ----------
    function initCursor() {
        if (!finePointer || prefersReduced || !hasGSAP) return;
        const cur = $('.cursor');
        const label = $('.cursor__label');
        if (!cur) return;
        root.classList.add('has-cursor');
        const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
        const yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
        const INTERACTIVE = 'a, button, input, textarea, [data-tilt]';
        const LABELLED = '[data-cursor-view], [data-cursor]';

        window.addEventListener('pointermove', e => {
            xTo(e.clientX); yTo(e.clientY);
            const target = e.target instanceof Element ? e.target : null;
            const labelled = target && target.closest(LABELLED);
            if (labelled) {
                label.textContent = labelled.dataset.cursor || t('cursor_view') || 'Voir';
                cur.classList.add('is-label');
                cur.classList.remove('is-hover');
            } else {
                cur.classList.remove('is-label');
                cur.classList.toggle('is-hover', !!(target && target.closest(INTERACTIVE)));
            }
        }, { passive: true });

        document.documentElement.addEventListener('pointerleave', () => gsap.to(cur, { autoAlpha: 0, duration: 0.2 }));
        document.documentElement.addEventListener('pointerenter', () => gsap.to(cur, { autoAlpha: 1, duration: 0.2 }));
    }

    function initMagnetic() {
        if (!finePointer || prefersReduced || !hasGSAP) return;
        $$('[data-magnetic]').forEach(el => {
            el.addEventListener('pointermove', e => {
                const r = el.getBoundingClientRect();
                const dx = e.clientX - (r.left + r.width / 2);
                const dy = e.clientY - (r.top + r.height / 2);
                gsap.to(el, { x: dx * 0.22, y: dy * 0.32, duration: 0.5, ease: 'power3.out' });
            });
            el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' }));
        });
    }

    function initTilt() {
        $$('[data-tilt]').forEach(el => {
            el.addEventListener('pointermove', e => {
                const r = el.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width;
                const py = (e.clientY - r.top) / r.height;
                el.style.setProperty('--mx', `${px * 100}%`);
                el.style.setProperty('--my', `${py * 100}%`);
                if (finePointer && hasGSAP && !prefersReduced) {
                    gsap.to(el, { rotateY: (px - 0.5) * 6, rotateX: (0.5 - py) * 6, transformPerspective: 900, duration: 0.6, ease: 'power3.out' });
                }
            });
            el.addEventListener('pointerleave', () => {
                if (hasGSAP) gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'power3.out' });
            });
        });
    }

    // ---------- Copy email ----------
    async function copyEmail() {
        try {
            await navigator.clipboard.writeText(getEmail());
            toast(t('contact_copied') || 'Email copié !');
        } catch (e) {
            const link = emailLink();
            if (link) link.click();
        }
    }

    // ---------- Contact form ----------
    function initForm() {
        const form = $('#contactForm');
        if (!form) return;
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        form.addEventListener('input', e => {
            const field = e.target.closest('.field');
            if (field) field.classList.remove('is-invalid');
        });

        form.addEventListener('submit', async e => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(form).entries());
            let valid = true;
            ['name', 'email', 'subject', 'message'].forEach(k => {
                const val = (data[k] || '').trim();
                const ok = !!val && (k !== 'email' || emailRe.test(val));
                form.elements[k].closest('.field').classList.toggle('is-invalid', !ok);
                if (!ok) valid = false;
            });
            if (!valid) { toast(t('form_invalid') || 'Vérifiez les champs du formulaire.', 'error'); return; }

            const btn = form.querySelector('button[type="submit"]');
            const label = btn.querySelector('.btn__text');
            btn.disabled = true;
            label.textContent = t('form_sending') || 'Envoi…';

            let sent = false;
            // 1. Backend (Gmail) ; 2. repli Formspree si le backend ne répond pas
            try {
                const r = await fetchWithTimeout(`${API_URL}/api/contact`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify(data)
                }, 12000);
                sent = r.ok;
            } catch (err) { /* backend indisponible : on tente Formspree */ }

            if (!sent) {
                try {
                    const r = await fetchWithTimeout(FORMSPREE_URL, {
                        method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }
                    }, 12000);
                    sent = r.ok;
                } catch (err) { /* échec réseau */ }
            }

            if (sent) {
                toast(t('toast_ok') || 'Message envoyé !');
                form.reset();
            } else {
                toast(t('toast_err') || "Échec de l'envoi.", 'error');
            }
            btn.disabled = false;
            label.textContent = t('form_send') || 'Envoyer le message';
        });
    }

    // ---------- AI assistant ----------
    const AI = (() => {
        let panel, log, chips, form, input;
        const history = [];
        let greeted = false;
        let busy = false;
        let offlineNoted = false;
        let lastFocus = null;

        // Du plus précis au plus général : la première intention reconnue l'emporte.
        const intents = [
            ['chu', /\bchu\b|h[oô]pital|hospital|clini|newdev|\bpfe\b|m[ée]dic|مستشفى|استشفائي|سريري/i],
            ['bp', /business partners|\berp\b|chaussure|shoe|footwear|calzado|e-?commerce|أحذية|تجارة/i],
            ['energy', /energy|[ée]nerg|camembert|طاقة/i],
            ['iot', /\biot\b|smart ?city|mqtt|rabbitmq|capteur|sensor|sensores|إنترنت الأشياء|المدينة الذكية/i],
            ['learning', /plate-?forme d.apprentissage|learning platform|plataforma de aprendizaje|chatbot|[ée]ducati|\bpfa\b|تعليمي|محادثة/i],
            ['basket', /panier|basket|cesta|apriori|data ?mining|power ?bi|سلة|تنقيب/i],
            ['cv', /\bcv\b|resume|r[ée]sum[ée]|curr[ií]cul|سيرة/i],
            ['interests', /loisir|hobb|int[ée]r[eê]t|interest|inter[eé]s|sport|natation|swim|football|voyage|travel|اهتمام|هواي/i],
            ['soft', /soft|qualit[ée]|personnalit|personalit|savoir-[êe]tre|شخصي/i],
            ['location', /(^|\s)o[uù](\s|\?|$)|where|d[oó]nde|ville|\bcity\b|ciudad|bas[ée] [àa]|based|localis|ubicaci|\bf[eè]s\b|\bfez\b|أين|مدينة|فاس/i],
            ['projects', /projet|project|proyecto|مشروع|مشاريع|r[ée]alis/i],
            ['experience', /exp[ée]rien|stage|intern|pr[aá]ctica|trabajo|work|job|خبر|تدريب|عمل/i],
            ['skills', /comp[ée]tenc|skill|habilidad|stack|techno|outil|tool|python|react|herramient|machine learning|deep learning|\bllm\b|\brag\b|bases? de (donn|datos)|database|\bsql\b|docker|مهار|تقني/i],
            ['education', /formation|[ée]tud|master|licence|education|degree|universit|estudi|formaci|دراس|تعليم|ماستر/i],
            ['contact', /contact|e-?mail|joindre|reach|t[ée]l[ée]phone|phone|linkedin|correo|اتصال|تواصل|بريد/i],
            ['available', /dispon|available|hire|recrut|embauch|contrat|متاح|توظيف/i],
            ['languages', /langue|language|idioma|parle|speak|habla|لغ/i],
            ['certs', /certif|شهاد/i]
        ];

        function localAnswer(q) {
            const hit = intents.find(([, re]) => re.test(q));
            return t(hit ? `ai_fb_${hit[0]}` : 'ai_fb_default');
        }

        function format(text) {
            return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        }

        function addMsg(role, text) {
            const el = document.createElement('div');
            el.className = `msg msg--${role === 'user' ? 'user' : 'bot'}`;
            el.innerHTML = format(text);
            log.appendChild(el);
            log.scrollTop = log.scrollHeight;
            return el;
        }

        function typing() {
            const el = document.createElement('div');
            el.className = 'msg msg--bot msg--typing';
            el.innerHTML = '<span></span><span></span><span></span>';
            log.appendChild(el);
            log.scrollTop = log.scrollHeight;
            return el;
        }

        function renderChips() {
            if (!chips) return;
            const list = t('ai_chips');
            chips.innerHTML = '';
            (Array.isArray(list) ? list : []).forEach(q => {
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = q;
                b.addEventListener('click', () => ask(q));
                chips.appendChild(b);
            });
        }

        async function ask(question) {
            const q = question.trim().slice(0, 500);
            if (!q || busy) return;
            busy = true;
            addMsg('user', q);
            history.push({ role: 'user', content: q });
            const dots = typing();

            let reply = '';
            if (CHAT_API_ENABLED) {
                try {
                    const r = await fetchWithTimeout(`${API_URL}/api/chat`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ messages: history.slice(-12) })
                    }, 25000);
                    if (r.ok) {
                        const data = await r.json();
                        if (data && data.success && data.reply) reply = data.reply;
                    }
                } catch (err) { /* serveur indisponible */ }
            }

            if (!reply) {
                // Court délai pour un rendu naturel de l'indicateur de saisie
                await new Promise(res => setTimeout(res, prefersReduced ? 0 : 550));
                reply = localAnswer(q);
                if (CHAT_API_ENABLED && !offlineNoted) { reply += `\n\n${t('ai_offline')}`; offlineNoted = true; }
            }

            dots.remove();
            addMsg('bot', reply);
            history.push({ role: 'assistant', content: reply });
            busy = false;
        }

        function open() {
            lastFocus = document.activeElement;
            body.classList.add('ai-open');
            panel.setAttribute('aria-hidden', 'false');
            if (!greeted) { addMsg('bot', t('ai_hello')); greeted = true; }
            setTimeout(() => input.focus(), 250);
        }

        function close() {
            body.classList.remove('ai-open');
            panel.setAttribute('aria-hidden', 'true');
            if (lastFocus && lastFocus.focus) lastFocus.focus();
        }

        function init() {
            panel = $('.ai');
            if (!panel) return;
            log = $('.ai__log', panel);
            chips = $('.ai__chips', panel);
            form = $('.ai__form', panel);
            input = form.querySelector('input');

            document.addEventListener('click', e => {
                if (e.target.closest('[data-open-ai]')) { e.preventDefault(); open(); }
                if (e.target.closest('[data-close-ai]')) close();
            });
            document.addEventListener('keydown', e => {
                if (e.key === 'Escape' && body.classList.contains('ai-open')) close();
            });
            form.addEventListener('submit', e => {
                e.preventDefault();
                const q = input.value;
                input.value = '';
                ask(q);
            });
            renderChips();
        }

        return { init, open, renderChips };
    })();

    // ---------- Command palette ----------
    const Palette = (() => {
        let dlg, input, list, items = [], filtered = [], active = 0, lastFocus = null;

        const sectionDefs = [
            ['#home', 'nav_home', 'fa-house'],
            ['#about', 'nav_about', 'fa-user'],
            ['#experience', 'nav_experience', 'fa-briefcase'],
            ['#projects', 'nav_projects', 'fa-rocket'],
            ['#education', 'nav_education', 'fa-graduation-cap'],
            ['#skills', 'nav_skills', 'fa-layer-group'],
            ['#certifications', 'nav_certs', 'fa-certificate'],
            ['#contact', 'nav_contact', 'fa-paper-plane']
        ];

        function downloadCV() {
            const a = document.createElement('a');
            a.href = CV_URL;
            a.download = '';
            document.body.appendChild(a);
            a.click();
            a.remove();
        }

        function buildItems() {
            const langNames = { fr: 'Français', en: 'English', es: 'Español', ar: 'العربية' };
            items = [
                ...sectionDefs.map(([id, key, icon], i) => ({
                    group: 'cmd_sections', label: t(key), icon, hint: String(i + 1).padStart(2, '0'),
                    run: () => scrollToTarget(id)
                })),
                { group: 'cmd_actions', label: t('cmd_ai'), icon: 'fa-wand-magic-sparkles', run: () => AI.open() },
                { group: 'cmd_actions', label: t('cmd_theme'), icon: 'fa-circle-half-stroke', run: toggleTheme },
                { group: 'cmd_actions', label: t('cmd_email'), icon: 'fa-copy', hint: getEmail(), run: copyEmail },
                { group: 'cmd_actions', label: t('cmd_cv'), icon: 'fa-file-arrow-down', hint: 'PDF', run: downloadCV },
                { group: 'cmd_links', label: 'GitHub', icon: 'fa-github', brand: true, run: () => window.open('https://github.com/EchlouchiAli07', '_blank', 'noopener') },
                { group: 'cmd_links', label: 'LinkedIn', icon: 'fa-linkedin-in', brand: true, run: () => window.open('https://linkedin.com/in/echlouchi-ali/', '_blank', 'noopener') },
                ...Object.entries(langNames).map(([code, name]) => ({
                    group: 'cmd_lang', label: name, icon: 'fa-language', hint: code.toUpperCase(),
                    run: () => switchLanguage(code)
                }))
            ];
        }

        function render() {
            if (!list) return;
            const q = (input.value || '').trim().toLowerCase();
            filtered = items.filter(it => !q || it.label.toLowerCase().includes(q) || (it.hint || '').toLowerCase().includes(q));
            active = Math.min(active, Math.max(0, filtered.length - 1));
            list.innerHTML = '';
            if (!filtered.length) {
                list.innerHTML = `<li class="cmd__empty">${escapeHtml(t('cmd_empty') || 'Aucun résultat')}</li>`;
                return;
            }
            let lastGroup = '';
            filtered.forEach((it, i) => {
                if (it.group !== lastGroup) {
                    const g = document.createElement('li');
                    g.className = 'cmd__group';
                    g.setAttribute('role', 'presentation');
                    g.textContent = t(it.group);
                    list.appendChild(g);
                    lastGroup = it.group;
                }
                const li = document.createElement('li');
                li.className = 'cmd__item' + (i === active ? ' is-active' : '');
                li.setAttribute('role', 'option');
                li.setAttribute('aria-selected', String(i === active));
                li.innerHTML = `<i class="${it.brand ? 'fa-brands' : 'fa-solid'} ${it.icon}"></i><span></span>${it.hint ? '<small></small>' : ''}`;
                li.querySelector('span').textContent = it.label;
                if (it.hint) li.querySelector('small').textContent = it.hint;
                li.addEventListener('mousemove', () => { if (active !== i) { active = i; highlight(); } });
                li.addEventListener('click', () => execute(i));
                list.appendChild(li);
            });
        }

        function highlight() {
            $$('.cmd__item', list).forEach((el, i) => {
                el.classList.toggle('is-active', i === active);
                el.setAttribute('aria-selected', String(i === active));
                if (i === active) el.scrollIntoView({ block: 'nearest' });
            });
        }

        function execute(i) {
            const it = filtered[i];
            if (!it) return;
            close();
            setTimeout(it.run, 120);
        }

        function open() {
            if (!dlg) return;
            lastFocus = document.activeElement;
            buildItems();
            input.value = '';
            active = 0;
            render();
            dlg.classList.add('is-open');
            dlg.setAttribute('aria-hidden', 'false');
            if (lenis) lenis.stop();
            setTimeout(() => input.focus(), 30);
        }

        function close() {
            if (!dlg || !dlg.classList.contains('is-open')) return;
            dlg.classList.remove('is-open');
            dlg.setAttribute('aria-hidden', 'true');
            if (lenis) lenis.start();
            if (lastFocus && lastFocus.focus) lastFocus.focus();
        }

        function init() {
            dlg = $('.cmd');
            if (!dlg) return;
            input = $('.cmd__input', dlg);
            list = $('.cmd__list', dlg);
            $$('.kbd-mod').forEach(k => { k.textContent = isMac ? '⌘' : 'Ctrl'; });

            document.addEventListener('keydown', e => {
                const k = (e.key || '').toLowerCase();
                if ((e.metaKey || e.ctrlKey) && k === 'k') {
                    e.preventDefault();
                    if (dlg.classList.contains('is-open')) close(); else open();
                    return;
                }
                if (!dlg.classList.contains('is-open')) return;
                if (e.key === 'Escape') { e.preventDefault(); close(); }
                else if (e.key === 'ArrowDown' && filtered.length) { e.preventDefault(); active = (active + 1) % filtered.length; highlight(); }
                else if (e.key === 'ArrowUp' && filtered.length) { e.preventDefault(); active = (active - 1 + filtered.length) % filtered.length; highlight(); }
                else if (e.key === 'Enter') { e.preventDefault(); execute(active); }
                else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
            });
            input.addEventListener('input', () => { active = 0; render(); });
            dlg.addEventListener('click', e => { if (e.target.closest('[data-close-cmd]')) close(); });
            $$('[data-open-cmd]').forEach(b => b.addEventListener('click', open));
        }

        return { init, refresh() { if (dlg && dlg.classList.contains('is-open')) { buildItems(); render(); } } };
    })();

    // ---------- Visionneuse de certificats ----------
    // Ouvre le certificat dans le site (image), sans téléchargement.
    const CertViewer = (() => {
        let dlg, img, stage, links = [], idx = 0, lastFocus = null;

        const isOpen = () => dlg && dlg.classList.contains('is-open');

        function show(i) {
            idx = (i + links.length) % links.length;
            const a = links[idx];
            const issuer = ($('.cert__issuer', a) || {}).textContent || '';
            const name = ($('.cert__name', a) || {}).textContent || '';
            stage.classList.add('is-loading');
            img.onload = () => stage.classList.remove('is-loading');
            img.src = a.getAttribute('href');
            img.alt = `${name} — ${issuer}`;
            $('.cv__issuer', dlg).textContent = issuer;
            $('.cv__title', dlg).textContent = name;
            $('.cv__count', dlg).textContent = `${String(idx + 1).padStart(2, '0')} / ${String(links.length).padStart(2, '0')}`;
            // Précharge les voisins pour une navigation instantanée
            [idx - 1, idx + 1].forEach(j => { new Image().src = links[(j + links.length) % links.length].getAttribute('href'); });
        }

        function open(i) {
            lastFocus = document.activeElement;
            show(i);
            dlg.classList.add('is-open');
            dlg.setAttribute('aria-hidden', 'false');
            body.classList.add('cv-open');
            if (lenis) lenis.stop();
            setTimeout(() => $('.cv__close', dlg).focus(), 30);
        }

        function close() {
            if (!isOpen()) return;
            dlg.classList.remove('is-open');
            dlg.setAttribute('aria-hidden', 'true');
            body.classList.remove('cv-open');
            if (lenis) lenis.start();
            if (lastFocus && lastFocus.focus) lastFocus.focus();
        }

        function init() {
            dlg = $('.cv');
            links = $$('[data-cert]');
            if (!dlg || !links.length) return;
            img = $('.cv__img', dlg);
            stage = $('.cv__stage', dlg);

            links.forEach((a, i) => a.addEventListener('click', e => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
                e.preventDefault();
                open(i);
            }));
            dlg.addEventListener('click', e => {
                if (e.target.closest('[data-close-cv]')) close();
                const step = e.target.closest('[data-cv-step]');
                if (step) show(idx + Number(step.dataset.cvStep));
            });
            img.addEventListener('contextmenu', e => e.preventDefault());

            document.addEventListener('keydown', e => {
                if (!isOpen()) return;
                const rtl = root.getAttribute('dir') === 'rtl';
                if (e.key === 'Escape') { e.preventDefault(); close(); }
                else if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + (rtl ? -1 : 1)); }
                else if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx + (rtl ? 1 : -1)); }
                else if (e.key === 'Tab') {
                    const f = $$('button', dlg);
                    const k = f.indexOf(document.activeElement);
                    e.preventDefault();
                    f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
                }
            });

            // Balayage horizontal sur mobile
            let x0 = null;
            stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
            stage.addEventListener('touchend', e => {
                if (x0 === null) return;
                const dx = e.changedTouches[0].clientX - x0;
                x0 = null;
                if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
            });
        }

        return { init };
    })();

    // ---------- Loader ----------
    function runLoader(done) {
        const loader = $('.loader');
        if (!loader) { done(); return; }
        if (!hasGSAP || prefersReduced) { loader.remove(); done(); return; }

        const quick = session.get('loaderSeen') === '1';
        session.set('loaderSeen', '1');
        const num = $('.loader__num');
        const counter = { v: 0 };
        const fill = quick ? 0.5 : 1.5;

        const tl = gsap.timeline();
        tl.from('.loader__name span', { yPercent: 110, duration: quick ? 0.5 : 0.9, ease: 'expo.out', stagger: 0.08 })
            .to(counter, { v: 100, duration: fill, ease: 'power2.inOut', onUpdate: () => { num.textContent = Math.round(counter.v); } }, 0.1)
            .to('.loader__bar span', { scaleX: 1, duration: fill, ease: 'power2.inOut' }, 0.1)
            .to('.loader__inner', { autoAlpha: 0, y: -24, duration: 0.45, ease: 'power3.in' }, '+=0.1')
            .to(loader, { yPercent: -100, duration: 1, ease: 'expo.inOut', onComplete: () => loader.remove() }, '-=0.1')
            .add(done, '-=0.6');
    }

    // ---------- Init ----------
    function init() {
        if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

        Hero.prepare();

        onLanguageChange(() => {
            Statement.build();
            Rotator.reset();
            AI.renderChips();
            Palette.refresh();
            if (hasGSAP) {
                Projects.setup();
                ScrollTrigger.sort();
                ScrollTrigger.refresh();
            }
        });

        initTheme();
        initLangMenu();
        initClock();
        initScrollState();
        initAnchors();
        AI.init();
        Palette.init();
        CertViewer.init();
        initForm();
        $$('[data-copy-email]').forEach(b => b.addEventListener('click', copyEmail));

        initSmoothScroll();
        initMarquee();

        // Applique la langue (construit aussi la phrase animée et le pin des projets)
        applyLanguage(lang);

        initReveals();
        initCounters();
        initTimeline();
        initRail();
        initCursor();
        initMagnetic();
        initTilt();
        NeuralField.init();
        Rotator.init();

        if (hasGSAP) {
            ScrollTrigger.sort();
            ScrollTrigger.refresh();
        }

        runLoader(() => {
            Hero.intro();
            if (hasGSAP) ScrollTrigger.refresh();
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
