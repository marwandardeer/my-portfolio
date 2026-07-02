/* ============================================================
   utils.js — Toast, Modal, Helpers, Debounce
   الأدوات المساعدة
   ============================================================ */

// ── Toast Notifications ───────────────────────────────────
const toastContainer = () => document.getElementById('toast-container');

export function showToast(message, type = 'info', duration = 4000) {
    const container = toastContainer();
    if (!container) return;

    const icons = { success: 'ph-check-circle', error: 'ph-x-circle', info: 'ph-info' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="ph ${icons[type] || icons.info} toast-icon"></i>
        <span>${message}</span>
        <button class="toast-close" onclick="this.closest('.toast').remove()">
            <i class="ph ph-x"></i>
        </button>
    `;

    container.appendChild(toast);
    // Trigger show animation
    requestAnimationFrame(() => {
        requestAnimationFrame(() => toast.classList.add('visible'));
    });

    // Auto-remove
    setTimeout(() => {
        toast.classList.remove('visible');
        setTimeout(() => toast.remove(), 400);
    }, duration);
}

// ── Modal Open / Close ────────────────────────────────────
export function openModal(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Close on backdrop click
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal(id);
    }, { once: true });
}

export function closeModal(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

export function closeAllModals() {
    document.querySelectorAll('.modal-overlay.active').forEach(m => {
        m.classList.remove('active');
    });
    document.body.style.overflow = '';
}

// ── Debounce ──────────────────────────────────────────────
export function debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}

// ── Button Loading State ──────────────────────────────────
export function setLoading(btn, loading) {
    if (!btn) return;
    if (loading) {
        btn.classList.add('loading');
        btn.disabled = true;
    } else {
        btn.classList.remove('loading');
        btn.disabled = false;
    }
}

// ── Form Validation ───────────────────────────────────────
export function validateField(input, message) {
    const group = input.closest('.form-group');
    if (!group) return;
    const errEl = group.querySelector('.form-error-msg');
    const hasValue = input.value.trim().length > 0;

    if (!hasValue) {
        group.classList.add('error');
        input.classList.add('has-error');
        if (errEl) errEl.textContent = message;
        return false;
    } else {
        group.classList.remove('error');
        input.classList.remove('has-error');
        return true;
    }
}

export function clearFieldError(input) {
    const group = input.closest('.form-group');
    if (!group) return;
    group.classList.remove('error');
    input.classList.remove('has-error');
}

export function clearFormErrors(form) {
    form.querySelectorAll('.has-error').forEach(el => el.classList.remove('has-error'));
    form.querySelectorAll('.form-group.error').forEach(el => el.classList.remove('error'));
    form.querySelectorAll('.form-alert').forEach(el => el.className = 'form-alert');
}

// ── Show Form Alert ───────────────────────────────────────
export function showFormAlert(form, message, type = 'error') {
    const alert = form.querySelector('.form-alert');
    if (!alert) return;
    alert.textContent = message;
    alert.className = `form-alert ${type}`;
    alert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── Escape HTML ───────────────────────────────────────────
export function escHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g,  '&amp;')
        .replace(/</g,  '&lt;')
        .replace(/>/g,  '&gt;')
        .replace(/"/g,  '&quot;')
        .replace(/'/g,  '&#039;');
}

// ── Format date ───────────────────────────────────────────
export function formatDate(dateStr) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short'
    });
}

// ── Get or set localStorage safely ───────────────────────
export function localGet(key, defaultVal = null) {
    try { return JSON.parse(localStorage.getItem(key)) ?? defaultVal; }
    catch { return defaultVal; }
}
export function localSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
