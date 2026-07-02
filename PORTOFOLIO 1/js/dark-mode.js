/* ============================================================
   dark-mode.js — Dark/Light Theme Toggle
   وضع الليل والنهار
   ============================================================ */

import { localGet, localSet } from './utils.js';

const THEME_KEY = 'portfolio-theme';
const DARK  = 'dark';
const LIGHT = 'light';

// Detect system preference
function getSystemTheme() {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? DARK : LIGHT;
}

// Apply theme to <html> element
function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const toggle = document.getElementById('dark-mode-toggle');
    if (toggle) {
        toggle.innerHTML = theme === DARK
            ? '<i class="ph ph-sun"></i>'
            : '<i class="ph ph-moon"></i>';
        toggle.title = theme === DARK ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    }
}

// Initialize theme on load
export function initDarkMode() {
    const saved = localGet(THEME_KEY);
    const theme = saved ?? getSystemTheme();
    applyTheme(theme);

    // Watch for system changes (when no user preference saved)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localGet(THEME_KEY)) {
            applyTheme(e.matches ? DARK : LIGHT);
        }
    });
}

// Toggle handler — attach to toggle button
export function setupDarkModeToggle() {
    const toggle = document.getElementById('dark-mode-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || DARK;
        const next    = current === DARK ? LIGHT : DARK;
        applyTheme(next);
        localSet(THEME_KEY, next);
    });
}
