// ============================================
// PORTFOLIO ALI ECHLOUCHI - JAVASCRIPT
// Modern, Intelligent, Deployable
// ============================================

// GLOBAL ERROR HANDLER
window.onerror = function (msg, url, line) {
    console.error('Script Error:', msg, line);
    return false;
};

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all features safely
    const inits = [
        { name: 'Particles', fn: initParticles },
        { name: 'Preloader', fn: initPreloader },
        { name: 'ThemeToggle', fn: initThemeToggle },
        { name: 'MobileMenu', fn: initMobileMenu },
        { name: 'ScrollEffects', fn: initScrollEffects },
        // { name: 'TypingEffect', fn: initTypingEffect },
        { name: 'ContactForm', fn: initContactForm },
        { name: 'ScrollToTop', fn: initScrollToTop },
        { name: 'IntersectionObserver', fn: initIntersectionObserver },
        { name: 'AnimatedCounters', fn: initAnimatedCounters },
        { name: 'AISkillBars', fn: initAISkillBars },
        { name: 'LanguageSwitcher', fn: initLanguageSwitcher },
        { name: 'CustomCursor', fn: initCustomCursor }
    ];

    inits.forEach(item => {
        try {
            item.fn();
        } catch (e) {
            console.error(`Error initializing ${item.name}:`, e);
        }
    });
});

// 1. PRELOADER
function initPreloader() {
    const preloader = document.querySelector('.preloader');
    if (!preloader) return;
    setTimeout(() => {
        preloader.classList.add('hidden');
        setTimeout(() => { preloader.style.display = 'none'; }, 500);
    }, 500);
}

// 2. PARTICLES
function initParticles() {
    if (typeof particlesJS !== 'undefined') {
        particlesJS("particles-js", {
            particles: {
                number: { value: 80, density: { enable: true, value_area: 800 } },
                color: { value: "#6366f1" },
                shape: { type: "circle" },
                opacity: { value: 0.5, random: true },
                size: { value: 3, random: true },
                line_linked: { enable: true, distance: 150, color: "#6366f1", opacity: 0.2, width: 1 },
                move: { enable: true, speed: 2, direction: "none", random: true, straight: false, out_mode: "out", bounce: false }
            },
            interactivity: {
                detect_on: "canvas",
                events: { onhover: { enable: true, mode: "repulse" }, onclick: { enable: true, mode: "push" } }
            }
        });
    }
}

// 3. THEME TOGGLE
window.toggleTheme = function () {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
    console.log("Theme toggled to:", newTheme);
};

function initThemeToggle() {
    const themeToggle = document.querySelector('.theme-toggle');
    const html = document.documentElement;

    // Set initial theme
    const currentTheme = localStorage.getItem('theme') || 'dark';
    html.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    // Event listener is now handled by inline onclick for robustness
    /*
    if (themeToggle) {
        themeToggle.addEventListener('click', window.toggleTheme);
    }
    */
}

function updateThemeIcon(theme) {
    const icon = document.querySelector('.theme-toggle i');
    if (icon) icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// 4. MOBILE MENU
window.toggleMobileMenu = function () {
    const navLinks = document.querySelector('.nav-links');
    const mobileBtn = document.querySelector('.mobile-menu');
    const mobileMenuIcon = mobileBtn?.querySelector('i');

    if (!navLinks) return;

    navLinks.classList.toggle('active');
    const isActive = navLinks.classList.contains('active');

    if (mobileMenuIcon) {
        mobileMenuIcon.className = isActive ? 'fas fa-times' : 'fas fa-bars';
    }
    if (mobileBtn) {
        mobileBtn.setAttribute('aria-expanded', String(isActive));
        mobileBtn.setAttribute('aria-label', isActive ? 'Fermer le menu' : 'Ouvrir le menu');
    }
};

function initMobileMenu() {
    const navLinks = document.querySelector('.nav-links');

    // Close menu when a link is clicked
    document.querySelectorAll('.nav-links a').forEach(item => {
        item.addEventListener('click', () => {
            if (navLinks && navLinks.classList.contains('active')) {
                window.toggleMobileMenu(); // Close it
            }
        });
    });
}

// 5. SCROLL EFFECTS
function initScrollEffects() {
    const header = document.querySelector('header');
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const sections = navLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    function onScroll() {
        if (window.scrollY > 50) header?.classList.add('scrolled');
        else header?.classList.remove('scrolled');

        // Scrollspy: highlight the link of the section currently in view
        const pos = window.scrollY + 120;
        let currentId = '';
        for (const section of sections) {
            if (section.offsetTop <= pos) currentId = section.id;
        }
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Smooth Scroll for Anchors
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({ top: offsetPosition, behavior: "smooth" });
            }
        });
    });
}

// 6. TYPING EFFECT
// 6. TYPING EFFECT
function initTypingEffect() {
    const typingText = document.querySelector('.typing');
    if (!typingText) return;

    // Get words from translations or fallback
    const getWords = () => {
        const lang = localStorage.getItem('language') || 'fr';
        const t = window.translations || (typeof translations !== 'undefined' ? translations : null);
        if (t && t[lang] && t[lang].typing_items) {
            return t[lang].typing_items;
        }
        return ['IS2IA', 'Intelligence Artificielle', 'Data Science', 'Développement Full-Stack'];
    };

    let words = getWords();
    let wordIndex = 0, charIndex = 0, isDeleting = false;

    // Listener for language change to update words dynamically? 
    // For now, simpler to just reload page, but let's try to be reactive if possible.
    // Actually, updateLanguage function could re-trigger this, but for now let's just use current lang on load.

    function type() {
        // Refresh words list on every new word start, in case language changed without reload
        if (charIndex === 0 && !isDeleting) {
            const newWords = getWords();
            if (newWords[0] !== words[0]) { // Simple check if lang changed
                words = newWords;
                wordIndex = 0; // Reset index to avoid out of bounds
            }
        }

        const currentWord = words[wordIndex % words.length];

        if (isDeleting) {
            typingText.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typingText.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
        }

        let typeSpeed = isDeleting ? 50 : 100;

        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            typeSpeed = 1500;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeSpeed = 500;
        }
        setTimeout(type, typeSpeed);
    }
    setTimeout(type, 1000);
}

// 7. OBSERVER
function initIntersectionObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                if (entry.target.classList.contains('skill-category')) {
                    entry.target.querySelectorAll('.skill-level').forEach((bar, i) => {
                        setTimeout(() => bar.style.width = bar.getAttribute('data-width'), i * 100);
                    });
                }
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in, .skill-category').forEach(el => observer.observe(el));

    // AI Skill Bars
    const aiObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.querySelectorAll('.ai-bar-fill').forEach((fill, i) => {
                    setTimeout(() => fill.classList.add('animated'), i * 150);
                });
                aiObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });
    const aiContainer = document.querySelector('.ai-skill-bars');
    if (aiContainer) aiObserver.observe(aiContainer);
}

// 8. SCROLL TO TOP
function initScrollToTop() {
    const btn = document.querySelector('.scroll-top');
    if (!btn) return;
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) btn.classList.add('visible');
        else btn.classList.remove('visible');
    });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// 9. CONTACT FORM
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        const lang = localStorage.getItem('language') || 'fr';
        const t = (window.translations && window.translations[lang]) || (window.translations ? window.translations['fr'] : null);

        // Fallback checks
        const txt_sending = t ? t.form_btn_sending : "Envoi...";
        const txt_success_both = t ? t.form_toast_success_both : "Message envoyé avec succès au serveur et à Formspree ! 🚀";
        const txt_success_local = t ? t.form_toast_success_local : "Message envoyé au serveur local ! (Formspree en attente)";
        const txt_success_fs = t ? t.form_toast_success_formspree : "Message envoyé avec succès ! ✨";
        const txt_error = t ? t.form_toast_error : "Échec de l'envoi. Veuillez vérifier votre connexion.";

        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${txt_sending}`;
        submitBtn.disabled = true;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        let backendSuccess = false;
        let formspreeSuccess = false;

        // 1. TENTATIVE BACKEND (Local ou Production)
        try {
            const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
                ? 'http://localhost:3001'
                : 'https://portfolio-ali-backend.onrender.com'; // À mettre à jour après déploiement backend

            const response = await fetch(`${API_URL}/api/contact`, {
                method: "POST",
                body: JSON.stringify(data),
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) backendSuccess = true;
        } catch (error) {
            console.warn('Backend indisponible:', error);
        }

        // 2. TENTATIVE FORMSPREE
        try {
            const fsResponse = await fetch("https://formspree.io/f/xpqjqqgg", {
                method: "POST",
                body: formData,
                headers: { 'Accept': 'application/json' }
            });
            if (fsResponse.ok) formspreeSuccess = true;
        } catch (fsError) {
            console.error('Erreur Formspree:', fsError);
        }

        // --- RÉSULTATS ---
        if (backendSuccess && formspreeSuccess) {
            showToast(txt_success_both, 'success');
            form.reset();
        } else if (backendSuccess) {
            showToast(txt_success_local, 'warning');
            form.reset();
        } else if (formspreeSuccess) {
            showToast(txt_success_fs, 'success');
            form.reset();
        } else {
            showToast(txt_error, 'error');
        }

        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

// 11. COUNTERS ANIMATION
function initAnimatedCounters() {
    // Select both old and new counter classes
    const counters = document.querySelectorAll('.stat-number, .status-count');
    if (counters.length === 0) return;

    let hasAnimated = false;

    const animateCounters = () => {
        if (hasAnimated) return;

        counters.forEach(counter => {
            const targetAttr = counter.getAttribute('data-target');
            if (!targetAttr) return;
            const target = parseInt(targetAttr);
            const duration = 2000; // 2 seconds
            const startTime = performance.now();

            const updateCounter = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Easing function for smooth animation
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const current = Math.round(easeOut * target);

                counter.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target; // Ensure exact final value
                }
            };

            requestAnimationFrame(updateCounter);
        });

        hasAnimated = true;
    };

    // Use Intersection Observer to trigger when stats are visible
    const statsContainer = document.querySelector('.stats-grid, .status-bar');

    if (statsContainer) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounters();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        observer.observe(statsContainer);
    } else {
        // Fallback: animate immediately if no container found
        animateCounters();
    }
}


// 13. AI SKILL BARS ANIMATION
function initAISkillBars() {
    const barsContainer = document.querySelector('.ai-skill-bars');
    if (!barsContainer) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const fills = entry.target.querySelectorAll('.ai-bar-fill');
                fills.forEach((fill, i) => {
                    setTimeout(() => fill.classList.add('animated'), i * 150);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(barsContainer);
}

// 14. CUSTOM CURSOR
function initCustomCursor() {
    const cursor = document.querySelector('.custom-cursor');
    const follower = document.querySelector('.cursor-follower');
    if (!cursor || !follower) return;

    // Only enable on desktop
    if (window.matchMedia("(pointer: coarse)").matches) {
        cursor.style.display = 'none';
        follower.style.display = 'none';
        return;
    }

    document.addEventListener('mousemove', (e) => {
        const { clientX: x, clientY: y } = e;
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        follower.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });

    document.addEventListener('mousedown', () => {
        cursor.classList.add('expand');
        follower.classList.add('expand');
    });

    document.addEventListener('mouseup', () => {
        cursor.classList.remove('expand');
        follower.classList.remove('expand');
    });

    // Hover effects
    document.querySelectorAll('a, button, .chat-toggle, .certification-item').forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('hovered');
            follower.classList.add('hovered');
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('hovered');
            follower.classList.remove('hovered');
        });
    });
}

// 15. MODERN TOAST SYSTEM
function showToast(message, type = 'success', duration = 5000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    if (type === 'warning') icon = 'fa-exclamation-triangle';

    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ============================================
// 16. LANGUAGE SWITCHER (i18n)
// ============================================
function initLanguageSwitcher() {
    const langBtn = document.querySelector('.lang-btn');
    const langDropdown = document.querySelector('.lang-dropdown');
    const langLinks = document.querySelectorAll('[data-lang]');

    if (!langBtn || !langDropdown) {
        console.error("Language switcher elements not found:", { langBtn, langDropdown });
        return;
    }

    // 1. Toggle Dropdown is handled by inline HTML onclick for robustness
    /*
    if (langBtn) {
        langBtn.addEventListener('click', (e) => {
            console.log("Language button clicked");
            e.stopPropagation();
            langDropdown.classList.toggle('active');
            console.log("Dropdown active:", langDropdown.classList.contains('active'));
        });
    }
    */

    // 2. Close when clicking outside
    document.addEventListener('click', () => {
        if (langDropdown && langDropdown.classList.contains('active')) {
            langDropdown.classList.remove('active');
        }
    });

    // 3. Handle Language Selection
    langLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            console.log("Language link clicked:", link.getAttribute('data-lang'));
            e.preventDefault();
            const lang = link.getAttribute('data-lang');
            updateLanguage(lang);
            if (langDropdown) langDropdown.classList.remove('active');
        });
    });

    // 4. Load saved language or default to browser/FR
    const savedLang = localStorage.getItem('language');
    const browserLang = navigator.language.split('-')[0];
    const defaultLang = savedLang || (['fr', 'en', 'es', 'ar'].includes(browserLang) ? browserLang : 'fr');

    updateLanguage(defaultLang);
}

function updateLanguage(lang) {
    console.log("Updating language to:", lang);
    // 1. Update State
    localStorage.setItem('language', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    // 2. Update Toggle Button Text
    const currentLangSpan = document.querySelector('.current-lang');
    if (currentLangSpan) currentLangSpan.textContent = lang.toUpperCase();

    // 3. Update Text Content using translations.js
    const t = window.translations || (typeof translations !== 'undefined' ? translations : null);

    if (!t) {
        console.error("Translations object not found!");
        return;
    }

    const langData = t[lang];
    if (!langData) {
        console.error(`Translations for language '${lang}' not found.`);
        return;
    }

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (langData[key]) {
            el.innerHTML = langData[key];
        }
    });

    // 3b. Update Placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (langData[key]) {
            el.placeholder = langData[key];
        }
    });

    // 4. Update Chatbot Helper if needed
    // (Optional: trigger chatbot greeting update)

    // 5. Update Radar Chart
    if (window.updateRadarChart) {
        window.updateRadarChart();
    }
}

