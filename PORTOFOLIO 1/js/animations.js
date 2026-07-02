/* ============================================================
   animations.js — Scroll Reveal, Typing Effect, Back-to-Top
   الأنيميشن والتأثيرات
   ============================================================ */

import { TYPING_PHRASES } from './config.js';

// ══════════════════════════════════════════════════════════
//  SCROLL REVEAL — IntersectionObserver
// ══════════════════════════════════════════════════════════
export function initScrollReveal() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target); // Only animate once
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    // Store reference for dynamic content
    window._revealObserver = observer;

    // Observe all existing .reveal elements
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// Re-observe newly added elements (called after data renders)
export function observeNewElements(container) {
    if (!window._revealObserver || !container) return;
    container.querySelectorAll('.reveal:not(.revealed)').forEach(el =>
        window._revealObserver.observe(el)
    );
}

// ══════════════════════════════════════════════════════════
//  TYPING EFFECT
// ══════════════════════════════════════════════════════════
export function initTypingEffect() {
    const textEl  = document.getElementById('typing-text');
    const cursorEl = document.querySelector('.typing-cursor');
    if (!textEl || !TYPING_PHRASES.length) return;

    let phraseIndex  = 0;
    let charIndex    = 0;
    let isDeleting   = false;
    let isPaused     = false;

    const TYPE_SPEED   = 80;
    const DELETE_SPEED = 40;
    const PAUSE_AFTER  = 2000;

    function tick() {
        const current = TYPING_PHRASES[phraseIndex];

        if (isPaused) {
            isPaused = false;
            isDeleting = true;
            setTimeout(tick, PAUSE_AFTER);
            return;
        }

        if (isDeleting) {
            textEl.textContent = current.substring(0, charIndex - 1);
            charIndex--;

            if (charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % TYPING_PHRASES.length;
                setTimeout(tick, 500); // Pause before next phrase
                return;
            }
        } else {
            textEl.textContent = current.substring(0, charIndex + 1);
            charIndex++;

            if (charIndex === current.length) {
                isPaused = true;
                setTimeout(tick, PAUSE_AFTER);
                return;
            }
        }

        setTimeout(tick, isDeleting ? DELETE_SPEED : TYPE_SPEED);
    }

    // Start after a brief delay
    setTimeout(tick, 1000);
}

// ══════════════════════════════════════════════════════════
//  NAVBAR SCROLL BEHAVIOR
// ══════════════════════════════════════════════════════════
export function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    let lastScrollY = 0;
    window.addEventListener('scroll', () => {
        const y = window.scrollY;

        // Add scrolled class
        if (y > 20) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScrollY = y;
    }, { passive: true });
}

// ══════════════════════════════════════════════════════════
//  ACTIVE NAV LINK (Scroll Spy)
// ══════════════════════════════════════════════════════════
export function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[data-section]');

    if (!sections.length || !navLinks.length) return;

    const spy = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    navLinks.forEach(link => {
                        link.classList.toggle(
                            'active',
                            link.dataset.section === entry.target.id
                        );
                    });
                }
            });
        },
        { rootMargin: '-40% 0px -55% 0px' }
    );

    sections.forEach(s => spy.observe(s));
}

// ══════════════════════════════════════════════════════════
//  BACK TO TOP
// ══════════════════════════════════════════════════════════
export function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ══════════════════════════════════════════════════════════
//  MOBILE HAMBURGER MENU
// ══════════════════════════════════════════════════════════
export function initHamburger() {
    const hamburger = document.getElementById('hamburger');
    const mobileNav = document.getElementById('mobile-nav');
    if (!hamburger || !mobileNav) return;

    hamburger.addEventListener('click', () => {
        const isOpen = hamburger.classList.toggle('open');
        mobileNav.classList.toggle('open', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close when a link is clicked
    mobileNav.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('open');
            mobileNav.classList.remove('open');
            document.body.style.overflow = '';
        });
    });
}

// ══════════════════════════════════════════════════════════
//  LOADING SCREEN
// ══════════════════════════════════════════════════════════
export function hideLoadingScreen() {
    const overlay = document.getElementById('loading-overlay');
    if (!overlay) return;
    overlay.classList.add('hidden');
    setTimeout(() => overlay.remove(), 600);
}
