/* ============================================================
   main.js — App Bootstrap & Entry Point
   نقطة البداية — بيجمع كل الحاجات
   ============================================================ */

import { auth } from './supabase-client.js';
import { profileApi, skillsApi, projectsApi, messageApi, educationApi } from './supabase-client.js';
import { renderProfile, renderSkills, renderProjects, renderEducation, updateStats, state, applyFiltersAndRender } from './render.js';
import { initDarkMode, setupDarkModeToggle } from './dark-mode.js';
import {
    initScrollReveal, initTypingEffect,
    initNavbarScroll, initScrollSpy,
    initBackToTop, initHamburger,
    hideLoadingScreen,
} from './animations.js';
import {
    setupAuth, enterAdminMode, exitAdminMode,
    setupProfileEdit, setupSkillsAdmin, setupProjectsAdmin, setupEducationAdmin, setupDashboard
} from './admin.js';
import { showToast, openModal, closeModal, debounce } from './utils.js';
import { ADMIN_EMAIL } from './config.js';

// ── Bootstrap ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {

    try {
        // 1. Theme (before paint to avoid flash)
        initDarkMode();

        // 2. UI Interactions
        setupDarkModeToggle();
        initNavbarScroll();
        initScrollSpy();
        initBackToTop();
        initHamburger();
        initTypingEffect();

        // 3. Scroll reveal (initial elements)
        initScrollReveal();

        // 4. Wire modal close buttons
        document.querySelectorAll('[data-close-modal]').forEach(btn => {
            btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
        });

        // 5. ESC key closes modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal-overlay.active').forEach(m => {
                    closeModal(m.id);
                });
            }
        });

        // 6. Search & Sort
        const searchInput = document.getElementById('search-projects');
        if (searchInput) {
            searchInput.addEventListener('input', debounce((e) => {
                state.searchQuery = e.target.value.trim();
                applyFiltersAndRender();
            }, 350));
        }

        const sortSelect = document.getElementById('sort-projects');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                state.sortOrder = e.target.value;
                applyFiltersAndRender();
            });
        }

        // 7. Load data
        await loadAllData();

        // 8. Auth setup
        setupAuth(
            // onLogin
            (user) => {
                state.isAdmin = true;
                enterAdminMode();
                // Re-render to show edit/delete buttons
                renderProjects(state.allProjects);
                renderEducation(state.allEducation);
            },
            // onLogout
            () => {
                state.isAdmin = false;
                exitAdminMode();
                // Re-render to hide edit/delete buttons
                renderProjects(state.allProjects);
                renderEducation(state.allEducation);
            }
        );

        // 9. Admin CRUD forms
        setupProfileEdit();
        setupSkillsAdmin();
        setupProjectsAdmin();
        setupEducationAdmin();
        setupDashboard();

        // 10. Check for #admin hash trigger
        checkAdminTrigger();
        window.addEventListener('hashchange', checkAdminTrigger);

        // 11. Contact Form Handler
        const contactForm = document.getElementById('contact-form');
        if (contactForm) {
            contactForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const btn = contactForm.querySelector('[type="submit"]');
                const originalText = btn.innerHTML;
                btn.innerHTML = '<span class="spinner"></span>';
                btn.disabled = true;

                const payload = {
                    name: document.getElementById('contact-name')?.value?.trim() || '',
                    email: document.getElementById('contact-email')?.value?.trim() || '',
                    subject: document.getElementById('contact-subject')?.value?.trim() || '',
                    message: document.getElementById('contact-message')?.value?.trim() || '',
                };

                try {
                // Save to database (Dashboard)
                try {
                    await messageApi.add(payload);
                } catch(e) { console.warn('DB save failed', e); }

                // Send email to profile email (fallback to ADMIN_EMAIL) using FormSubmit
                const targetEmail = window.__portfolioProfile?.email || ADMIN_EMAIL;
                const response = await fetch(`https://formsubmit.co/ajax/${targetEmail}`, {
                    method: "POST",
                    headers: { 
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        name: payload.name,
                        email: payload.email,
                        _subject: payload.subject || "New Message from Portfolio",
                        message: payload.message
                    })
                });

                if (response.ok) {
                    contactForm.reset();
                    showToast('Message sent successfully!', 'success');
                } else {
                    throw new Error('FormSubmit failed');
                }
            } catch (err) {
                console.error('Email send error:', err);
                showToast('Unable to send message right now.', 'error');
            } finally {
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                }
            });
        }

    } catch (err) {
        console.error('App bootstrap error:', err);
    } finally {
        // 12. ALWAYS hide loading screen — even if errors occurred
        setTimeout(() => hideLoadingScreen(), 300);
    }
});

// ── Load all public data ──────────────────────────────────
async function loadAllData() {
    try {
        // Load each independently so one failure doesn't block others
        const results = await Promise.allSettled([
            profileApi.getAll?.() ?? profileApi.get(),
            skillsApi.getAll(),
            projectsApi.getAll(),
            educationApi.getAll(),
        ]);

        const [profileRes, skillsRes, projectsRes, educationRes] = results;

        if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
            window.__portfolioProfile = profileRes.value.data;
            renderProfile(profileRes.value.data);
        }

        if (skillsRes.status === 'fulfilled' && skillsRes.value?.data) {
            renderSkills(skillsRes.value.data);
            state.allSkills = skillsRes.value.data;
        }

        if (projectsRes.status === 'fulfilled' && projectsRes.value?.data) {
            renderProjects(projectsRes.value.data);
        }

        if (educationRes.status === 'fulfilled' && educationRes.value?.data) {
            state.allEducation = educationRes.value.data;
            renderEducation(state.allEducation);
        }

        updateStats();

        // Observe newly rendered elements
        setTimeout(() => initScrollReveal(), 100);

    } catch (err) {
        console.error('Failed to load data:', err);
        showToast('Failed to load some portfolio data.', 'error');
    }
}

// ── Admin trigger via #admin URL hash ────────────────────
async function checkAdminTrigger() {
    const hash = window.location.hash;
    if (hash === '#admin' || hash === '#admin/') {
        const { data: { session } } = await auth.getSession();
        if (session?.user?.email === ADMIN_EMAIL) {
            // Already logged in
            enterAdminMode();
        } else {
            openModal('auth-modal');
        }
    }
}
