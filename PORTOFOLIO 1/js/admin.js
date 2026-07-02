/* ============================================================
   admin.js — Auth + CRUD Handlers
   كل عمليات الادمن
   ============================================================ */

import { auth, profileApi, skillsApi, projectsApi, messageApi, storageApi, educationApi } from './supabase-client.js';
import { ADMIN_EMAIL } from './config.js';
import {
    showToast, openModal, closeModal,
    setLoading, validateField, clearFormErrors,
    showFormAlert, clearFieldError,
} from './utils.js';
import { renderProfile, renderProfileImage, renderSkills, renderProjects, renderEducation, updateStats, state } from './render.js';

// ── Admin banner (created dynamically) ────────────────────
function showAdminBanner() {
    if (document.getElementById('admin-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'admin-banner';
    banner.style.display = 'flex';
    banner.style.alignItems = 'center';
    banner.style.paddingRight = 'var(--space-4)';
    
    banner.innerHTML = `
        <div style="flex: 1; text-align: center;">
            <i class="ph ph-shield-check"></i>&nbsp; Admin Mode Active — Click elements to edit
        </div>
        <button id="exit-admin-banner-btn" class="btn btn-danger" style="padding: 4px 12px; min-height: 32px; font-size: 0.875rem;">
            <i class="ph ph-sign-out"></i> Exit
        </button>
    `;
    document.body.insertBefore(banner, document.body.firstChild);

    document.getElementById('exit-admin-banner-btn').addEventListener('click', async () => {
        await auth.signOut();
        window.location.reload();
    });
}

function hideAdminBanner() {
    document.getElementById('admin-banner')?.remove();
}

// ── Enter / Exit edit mode ────────────────────────────────
export function enterAdminMode() {
    document.body.classList.add('edit-mode');
    showAdminBanner();
    renderSkills(state.allSkills);
    const addEduBtn = document.getElementById('add-education-btn');
    if (addEduBtn) addEduBtn.style.display = '';
}

export function exitAdminMode() {
    document.body.classList.remove('edit-mode');
    document.body.classList.remove('dashboard-mode');
    hideAdminBanner();
    renderSkills(state.allSkills);
    const addEduBtn = document.getElementById('add-education-btn');
    if (addEduBtn) addEduBtn.style.display = 'none';
}

// ══════════════════════════════════════════════════════════
//  DASHBOARD
// ══════════════════════════════════════════════════════════
export function setupDashboard() {
    const dashOpenBtn = document.getElementById('admin-nav-indicator');
    const dashCloseBtn = document.getElementById('exit-dashboard-btn');
    const tabs = document.querySelectorAll('.sidebar-link[data-tab]');

    const syncDashboardProfileForm = (profile = null) => {
        const source = profile || window.__portfolioProfile || {};
        const setValue = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.value = value || '';
        };
        setValue('dash-profile-name', source.full_name || source.name || '');
        setValue('dash-profile-headline', source.headline || '');
        setValue('dash-profile-bio', source.bio || '');
        setValue('dash-profile-email', source.email || '');
        setValue('dash-profile-linkedin', source.linkedin_url || '');
        setValue('dash-profile-image', source.profile_image_url || source.profile_image || '');
    };

    const updateDashboardOverview = async () => {
        const projectsCount = document.getElementById('dash-stat-projects');
        const skillsCount = document.getElementById('dash-stat-skills');
        const messagesCount = document.getElementById('dash-stat-messages');
        if (projectsCount) projectsCount.textContent = state.allProjects.length;
        if (skillsCount) skillsCount.textContent = state.allSkills.length;
        if (messagesCount) {
            const messages = await messageApi.getAll();
            messagesCount.textContent = Array.isArray(messages) ? messages.length : 0;
        }
    };

    const renderMessages = async () => {
        const container = document.getElementById('messages-list');
        if (!container) return;
        const messages = await messageApi.getAll();
        const list = Array.isArray(messages) ? messages : [];
        if (!list.length) {
            container.innerHTML = '<div class="empty-state"><i class="ph ph-chat-circle-text"></i><h4>No messages yet</h4><p>Contact form submissions will appear here.</p></div>';
            return;
        }

        container.innerHTML = list.map(msg => `
            <div class="dashboard-card" style="margin-bottom: var(--space-3); padding: var(--space-4);">
                <div style="display:flex;justify-content:space-between;gap:var(--space-3);flex-wrap:wrap;">
                    <div>
                        <strong>${msg.name || 'Anonymous'}</strong>
                        <div style="color:var(--text-muted);font-size:0.9rem;">${msg.email || 'No email'}</div>
                    </div>
                    <div style="color:var(--text-muted);font-size:0.875rem;">${new Date(msg.created_at).toLocaleString()}</div>
                </div>
                <p style="margin:var(--space-3) 0; color:var(--text-primary);">${msg.message || ''}</p>
                <div style="display:flex;gap:var(--space-3);flex-wrap:wrap;">
                    <button class="btn btn-ghost" onclick="window.markMessageRead('${msg.id}')">${msg.is_read ? 'Read' : 'Mark as read'}</button>
                    <button class="btn btn-danger" onclick="window.deleteMessage('${msg.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    };

    window.deleteMessage = async (id) => {
        await messageApi.delete(id);
        await renderMessages();
        await updateDashboardOverview();
        showToast('Message removed', 'info');
    };

    window.markMessageRead = async (id) => {
        await messageApi.update(id, { is_read: true });
        await renderMessages();
        showToast('Message marked as read', 'success');
    };

    window.addEventListener('portfolio:save-profile', async () => {
        const payload = {
            name: document.getElementById('dash-profile-name')?.value?.trim() || '',
            headline: document.getElementById('dash-profile-headline')?.value?.trim() || '',
            bio: document.getElementById('dash-profile-bio')?.value?.trim() || '',
            email: document.getElementById('dash-profile-email')?.value?.trim() || '',
            linkedin_url: document.getElementById('dash-profile-linkedin')?.value?.trim() || '',
            profile_image: document.getElementById('dash-profile-image')?.value?.trim() || '',
        };

        if (!payload.name) {
            showToast('Please enter a profile name', 'error');
            return;
        }

        const { data, error } = await profileApi.upsert(payload);
        if (error) {
            showToast(`Failed to save profile: ${error.message}`, 'error');
            return;
        }
        window.__portfolioProfile = data;
        renderProfile(data);
        syncDashboardProfileForm(data);
        showToast('Profile saved successfully', 'success');
    });

    window.addEventListener('portfolio:cancel-profile', () => {
        syncDashboardProfileForm(window.__portfolioProfile);
    });

    if (dashOpenBtn) {
        dashOpenBtn.addEventListener('click', async () => {
            document.body.classList.add('dashboard-mode');
            renderDashboardTables();
            syncDashboardProfileForm(window.__portfolioProfile);
            await updateDashboardOverview();
            await renderMessages();
        });
    }

    if (dashCloseBtn) {
        dashCloseBtn.addEventListener('click', async () => {
            // Full logout so the user sees the site as visitors do
            await auth.signOut();
            onLogout?.();
            document.body.classList.remove('dashboard-mode');
            history.replaceState(null, '', location.pathname);
            showToast('Exited admin mode — viewing as visitor', 'info');
            // Scroll to top so layout is clean
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            document.querySelectorAll('.dashboard-tab').forEach(c => {
                c.style.display = 'none';
                c.classList.remove('active');
            });

            const targetId = tab.dataset.tab;
            const target = document.getElementById(targetId);
            if (target) {
                target.style.display = 'block';
                target.classList.add('active');
            }
        });
    });

    // Dash add skill form
    const dashSkillForm = document.getElementById('dash-add-skill-form');
    if (dashSkillForm) {
        dashSkillForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const input = document.getElementById('dash-new-skill-input');
            const iconInput = document.getElementById('dash-new-skill-icon');
            const name = input?.value?.trim();
            const icon = iconInput?.value?.trim();
            if (!name) { showToast('Enter a skill name', 'error'); return; }

            const submitBtn = dashSkillForm.querySelector('[type="submit"]');
            setLoading(submitBtn, true);

            const { data, error } = await skillsApi.add(name, icon);

            setLoading(submitBtn, false);

            if (error) { showToast(`Failed: ${error.message}`, 'error'); return; }

            state.allSkills.push(data);
            renderSkills(state.allSkills);
            renderDashboardTables();
            updateStats();
            input.value = '';
            if (iconInput) iconInput.value = '';
            showToast(`"${name}" added!`, 'success');
        });
    }
}

export function renderDashboardTables() {
    const projectsTbody = document.getElementById('admin-projects-tbody');
    const skillsTbody = document.getElementById('admin-skills-tbody');
    const educationTbody = document.getElementById('admin-education-tbody');

    if (state.allProjects.length) {
        const el = document.getElementById('dash-stat-projects');
        if (el) el.textContent = state.allProjects.length;
    }
    if (state.allSkills.length) {
        const el = document.getElementById('dash-stat-skills');
        if (el) el.textContent = state.allSkills.length;
    }

    if (projectsTbody) {
        if (!state.allProjects.length) {
            projectsTbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No projects found</td></tr>';
        } else {
            projectsTbody.innerHTML = state.allProjects.map(p => `
                <tr>
                    <td style="font-weight:600; color:var(--text-primary)">
                        ${p.image_url ? `<img src="${p.image_url}" alt="${p.title}" style="width:32px;height:32px;border-radius:4px;object-fit:cover;vertical-align:middle;margin-right:8px;">` : ''}
                        ${p.title}
                    </td>
                    <td>${p.tech_tags ? p.tech_tags.split(',').map(t => `<span style="background:var(--bg-secondary);padding:2px 6px;border-radius:4px;font-size:10px;margin-right:4px;">${t.trim()}</span>`).join('') : '—'}</td>
                    <td>${new Date(p.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-ghost" style="padding:4px 8px;font-size:0.875rem;" onclick="window.openEditProject('${p.id}')">
                            <i class="ph ph-pencil-simple"></i>
                        </button>
                        <button class="btn btn-ghost" style="padding:4px 8px;font-size:0.875rem;color:var(--error);" onclick="window.confirmDeleteProject('${p.id}', '${p.title.replace(/'/g, "\\'")}')">
                            <i class="ph ph-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    if (skillsTbody) {
        if (!state.allSkills.length) {
            skillsTbody.innerHTML = '<tr><td colspan="3" style="text-align:center;">No skills found</td></tr>';
        } else {
            skillsTbody.innerHTML = state.allSkills.map(s => `
                <tr>
                    <td style="font-weight:600; color:var(--text-primary)">
                        ${s.icon ? `<i class="${s.icon}" style="margin-right:8px;color:var(--accent);"></i>` : ''}
                        ${s.skill_name || s.name || 'Untitled'}
                    </td>
                    <td>${s.category || 'Uncategorized'}</td>
                    <td>
                        <button class="btn btn-ghost" style="padding:4px 8px;font-size:0.875rem;color:var(--error);" onclick="window.deleteSkill('${s.id}')">
                            <i class="ph ph-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    if (educationTbody) {
        if (!state.allEducation || !state.allEducation.length) {
            educationTbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No education entries found</td></tr>';
        } else {
            educationTbody.innerHTML = state.allEducation.map(e => `
                <tr draggable="true" data-id="${e.id}" class="draggable-row">
                    <td style="font-weight:600; color:var(--text-primary); cursor: grab;">
                        <i class="ph ph-dots-six-vertical" style="margin-right:8px; color:var(--text-secondary);"></i>
                        ${e.school}
                    </td>
                    <td>${[e.degree, e.field_of_study].filter(Boolean).join(' in ') || '—'}</td>
                    <td>${e.start_date ? new Date(e.start_date).getFullYear() : ''} — ${e.current ? 'Present' : (e.end_date ? new Date(e.end_date).getFullYear() : '')}</td>
                    <td>
                        <button class="btn btn-ghost" style="padding:4px 8px;font-size:0.875rem;" onclick="window.openEditEducation('${e.id}')">
                            <i class="ph ph-pencil-simple"></i>
                        </button>
                        <button class="btn btn-ghost" style="padding:4px 8px;font-size:0.875rem;color:var(--error);" onclick="window.deleteEducation('${e.id}')">
                            <i class="ph ph-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
            setupEducationDragAndDrop(educationTbody);
        }
    }
}

// ══════════════════════════════════════════════════════════
//  AUTH
// ══════════════════════════════════════════════════════════
export function setupAuth(onLogin, onLogout) {

    // ── Login form ──────────────────────────────────────
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            clearFormErrors(loginForm);

            const emailInput = loginForm.querySelector('#login-email');
            const passInput  = loginForm.querySelector('#login-password');
            const submitBtn  = loginForm.querySelector('[type="submit"]');

            let valid = true;
            if (!validateField(emailInput, 'Email is required')) valid = false;
            if (!validateField(passInput,  'Password is required')) valid = false;
            if (!valid) return;

            setLoading(submitBtn, true);

            const { data, error } = await auth.signIn(
                emailInput.value.trim(),
                passInput.value
            );

            if (error) {
                showFormAlert(loginForm, 'Invalid email or password', 'error');
                setLoading(submitBtn, false);
                return;
            }

            const user = data?.user;
            if (!user || user.email !== ADMIN_EMAIL) {
                await auth.signOut();
                showFormAlert(loginForm, 'Access denied — not the admin account', 'error');
                setLoading(submitBtn, false);
                return;
            }

            closeModal('auth-modal');
            loginForm.reset();
            showToast('Welcome back, Admin! 👋', 'success');
            onLogin?.(user);
        });

        // Clear field errors on input
        loginForm.querySelectorAll('input').forEach(input => {
            input.addEventListener('input', () => clearFieldError(input));
        });
    }

    // ── Logout ──────────────────────────────────────────
    const logoutBtn = document.getElementById('admin-logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await auth.signOut();
            showToast('Logged out successfully', 'info');
            onLogout?.();
            document.body.classList.remove('dashboard-mode');
            // Remove #admin from URL without reload
            history.replaceState(null, '', location.pathname);
        });
    }

    // ── Auth state change ───────────────────────────────
    auth.onAuthChange(async (_event, session) => {
        const user = session?.user;
        if (user && user.email === ADMIN_EMAIL) {
            onLogin?.(user);
        } else {
            onLogout?.();
        }
    });
}

// ══════════════════════════════════════════════════════════
//  PROFILE EDIT
// ══════════════════════════════════════════════════════════
export function setupProfileEdit() {
    const editBtn = document.getElementById('edit-profile-btn');
    if (editBtn) {
        editBtn.addEventListener('click', () => openModal('profile-modal'));
    }

    const profileForm = document.getElementById('profile-form');
    if (!profileForm) return;

    // Pre-fill form on open
    document.getElementById('profile-modal')?.addEventListener('transitionend', (e) => {
        const modal = document.getElementById('profile-modal');
        if (e.target !== modal) return; // Prevent bubbling from children transitions
        if (!modal?.classList.contains('active')) return;
        prefillProfileForm();
    });

    // Handle Image Upload UI
    const dropZone = document.getElementById('p-image-upload-zone');
    const fileInput = document.getElementById('p-image-file');
    const previewContainer = document.getElementById('p-image-preview-container');
    const previewImg = document.getElementById('p-image-preview');
    const uploadContent = document.getElementById('p-image-content');
    const removeBtn = document.getElementById('p-image-remove');
    const hiddenUrlInput = document.getElementById('p-image');

    if (dropZone && fileInput) {
        dropZone.addEventListener('click', (e) => {
            if (e.target !== removeBtn) fileInput.click();
        });

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = 'var(--accent)';
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = 'rgba(255, 255, 255, 0.1)';
            if (e.dataTransfer.files.length) {
                handleFileUpload(e.dataTransfer.files[0]);
            }
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length) {
                handleFileUpload(e.target.files[0]);
            }
        });

        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.value = '';
            hiddenUrlInput.value = '';
            previewContainer.style.display = 'none';
            uploadContent.style.display = 'flex';
        });

        async function handleFileUpload(file) {
            const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                showToast('Invalid file type. Only JPG, PNG, WEBP allowed.', 'error');
                return;
            }
            if (file.size > 2 * 1024 * 1024) {
                showToast('File too large. Maximum 2MB allowed.', 'error');
                return;
            }

            // Show local preview immediately
            const reader = new FileReader();
            reader.onload = (e) => {
                previewImg.src = e.target.result;
                uploadContent.style.display = 'none';
                previewContainer.style.display = 'block';
            };
            reader.readAsDataURL(file);

            // Upload to Supabase
            const originalText = dropZone.querySelector('p').innerText;
            dropZone.querySelector('p').innerText = 'Uploading...';
            const { data, error } = await storageApi.uploadImage(file);
            dropZone.querySelector('p').innerText = originalText;

            if (error) {
                showToast(`Upload failed: ${error.message}`, 'error');
                removeBtn.click(); // revert
                return;
            }

            hiddenUrlInput.value = data; // the public URL
            showToast('Image uploaded successfully', 'success');
        }
    }

    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearFormErrors(profileForm);

        const getVal = (id) => profileForm.querySelector(`#${id}`)?.value?.trim() || '';
        const payload = {
            name:          getVal('p-name'),
            faculty:       getVal('p-faculty'),
            headline:      getVal('p-headline'),
            email:         getVal('p-email'),
            phone:         getVal('p-phone'),
            bio:           getVal('p-bio'),
            linkedin_url:  getVal('p-linkedin'),
            profile_image: getVal('p-image')
        };

        if (!validateField(profileForm.querySelector('#p-name'), 'Name is required')) return;

        const submitBtn = profileForm.querySelector('[type="submit"]');
        setLoading(submitBtn, true);

        const { data, error } = await profileApi.upsert(payload);

        setLoading(submitBtn, false);

        if (error) {
            showFormAlert(profileForm, `Error: ${error.message}`, 'error');
            return;
        }

        window.__portfolioProfile = data;
        renderProfile(data);
        closeModal('profile-modal');
        showToast('Profile updated successfully ✓', 'success');
    });
}

async function prefillProfileForm() {
    const { data } = await profileApi.get();
    if (!data) return;
    const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val || '';
    };
    set('p-name',     data.name);
    set('p-faculty',  data.faculty);
    set('p-headline', data.headline);
    set('p-email',    data.email);
    set('p-phone',    data.phone);
    set('p-bio',      data.bio);
    set('p-linkedin', data.linkedin_url);
    set('p-image',    data.profile_image);

    // Sync image preview
    const previewContainer = document.getElementById('p-image-preview-container');
    const previewImg = document.getElementById('p-image-preview');
    const uploadContent = document.getElementById('p-image-content');
    if (data.profile_image) {
        previewImg.src = data.profile_image;
        uploadContent.style.display = 'none';
        previewContainer.style.display = 'block';
    } else {
        uploadContent.style.display = 'flex';
        previewContainer.style.display = 'none';
    }
}

// ══════════════════════════════════════════════════════════
//  SKILLS
// ══════════════════════════════════════════════════════════
export function setupSkillsAdmin() {
    const handleSkillSubmit = async (e, formId, nameId, categoryId) => {
        e.preventDefault();
        const addForm = document.getElementById(formId);
        if (!addForm) return;

        const input = addForm.querySelector(`#${nameId}`);
        const categoryInput = addForm.querySelector(`#${categoryId}`);
        const name  = input?.value?.trim();
        const category = categoryInput?.value?.trim();
        if (!name || !category) { showToast('Enter a skill name and category', 'error'); return; }

        const submitBtn = addForm.querySelector('[type="submit"]');
        setLoading(submitBtn, true);

        // skillsApi.add(name, icon, category, proficiency)
        const { data, error } = await skillsApi.add(name, '', category, '');

        setLoading(submitBtn, false);

        if (error) {
            showToast(`Failed: ${error.message}`, 'error');
            return;
        }

        state.allSkills.push(data);
        renderSkills(state.allSkills);
        renderDashboardTables(); // Re-render the admin skills table
        updateStats();
        if (input) input.value = '';
        if (categoryInput) categoryInput.value = '';
        showToast(`"${name}" added!`, 'success');
    };

    // Global delegation for form submission
    document.body.addEventListener('submit', (e) => {
        if (e.target.id === 'dash-add-skill-form') {
            handleSkillSubmit(e, 'dash-add-skill-form', 'dash-new-skill-input', 'dash-new-skill-category');
        } else if (e.target.id === 'add-skill-form') {
            handleSkillSubmit(e, 'add-skill-form', 'new-skill-input', 'new-skill-category');
        }
    });

    // Global delete function (called from inline onclick)
    window.deleteSkill = async (id) => {
        const { error } = await skillsApi.delete(id);
        if (error) { showToast('Failed to delete skill', 'error'); return; }
        state.allSkills = state.allSkills.filter(s => String(s.id) !== String(id));
        renderSkills(state.allSkills);
        updateStats();
        showToast('Skill removed', 'info');
    };
}

// ══════════════════════════════════════════════════════════
//  PROJECTS
// ══════════════════════════════════════════════════════════
export function setupProjectsAdmin() {
    // ── Add new project ─────────────────────────────────
    const addProjectCard = document.getElementById('add-project-card');
    if (addProjectCard) {
        addProjectCard.addEventListener('click', () => openProjectModal(null));
    }

    // ── Project form ────────────────────────────────────
    const projectForm = document.getElementById('project-form');
    if (projectForm) {
        projectForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await handleProjectSubmit(projectForm);
        });

        // Image URL preview
        const imageInput = projectForm.querySelector('#proj-image');
        const preview    = projectForm.querySelector('#image-preview');
        if (imageInput && preview) {
            imageInput.addEventListener('input', () => {
                const url = imageInput.value.trim();
                if (url) {
                    preview.src = url;
                    preview.style.display = 'block';
                    preview.onerror = () => { preview.style.display = 'none'; };
                } else {
                    preview.style.display = 'none';
                }
            });
        }
    }

    // ── Global functions (called from inline onclick) ────
    window.openEditProject = async (id) => {
        openProjectModal(id);
    };

    window.confirmDeleteProject = (id, title) => {
        const deleteModal = document.getElementById('delete-modal');
        const titleEl = document.getElementById('delete-project-title');
        const confirmBtn = document.getElementById('confirm-delete-btn');
        if (!deleteModal || !confirmBtn) return;

        if (titleEl) titleEl.textContent = title;
        openModal('delete-modal');

        // One-time confirm handler
        const handler = async () => {
            confirmBtn.removeEventListener('click', handler);
            setLoading(confirmBtn, true);
            const { error } = await projectsApi.delete(id);
            setLoading(confirmBtn, false);

            if (error) { showToast('Failed to delete project', 'error'); return; }

            state.allProjects = state.allProjects.filter(p => String(p.id) !== String(id));
            renderProjects(state.allProjects);
            updateStats();
            closeModal('delete-modal');
            showToast('Project deleted', 'info');
        };

        confirmBtn.addEventListener('click', handler);
    };
}

async function openProjectModal(editId) {
    const form = document.getElementById('project-form');
    const titleEl = document.getElementById('project-modal-title');
    const preview = document.getElementById('image-preview');
    if (!form) return;

    form.reset();
    if (preview) preview.style.display = 'none';
    form.dataset.editId = editId || '';
    if (titleEl) titleEl.textContent = editId ? 'Edit Project' : 'Add New Project';

    if (editId) {
        const { data, error } = await projectsApi.getById(editId);
        if (!error && data) {
            const set = (id, val) => {
                const el = form.querySelector(`#${id}`);
                if (el) el.value = val || '';
            };
            set('proj-title',       data.title);
            set('proj-desc',        data.description);
            set('proj-image',       data.image_url);
            set('proj-tags',        data.tech_tags);
            set('proj-live-url',    data.live_url);
            set('proj-code-url',    data.code_url);

            if (data.image_url && preview) {
                preview.src = data.image_url;
                preview.style.display = 'block';
            }
        }
    }

    openModal('project-modal');
}

async function handleProjectSubmit(form) {
    clearFormErrors(form);

    const getVal = (id) => form.querySelector(`#${id}`)?.value?.trim() || '';
    const titleInput = form.querySelector('#proj-title');

    if (!validateField(titleInput, 'Title is required')) return;

    const payload = {
        title:       getVal('proj-title'),
        description: getVal('proj-desc'),
        image_url:   getVal('proj-image'),
        tech_tags:   getVal('proj-tags'),
        live_url:    getVal('proj-live-url'),
        code_url:    getVal('proj-code-url'),
    };

    const submitBtn = form.querySelector('[type="submit"]');
    const editId    = form.dataset.editId;

    setLoading(submitBtn, true);

    let data, error;
    if (editId) {
        ({ data, error } = await projectsApi.update(editId, payload));
    } else {
        ({ data, error } = await projectsApi.create(payload));
    }

    setLoading(submitBtn, false);

    if (error) {
        showFormAlert(form, `Error: ${error.message}`, 'error');
        return;
    }

    if (editId) {
        const idx = state.allProjects.findIndex(p => String(p.id) === String(editId));
        if (idx !== -1) state.allProjects[idx] = data;
    } else {
        state.allProjects.unshift(data);
    }

    renderProjects(state.allProjects);
    updateStats();
    closeModal('project-modal');
    showToast(editId ? 'Project updated ✓' : 'Project added ✓', 'success');
}

// ══════════════════════════════════════════════════════════
//  EDUCATION
// ══════════════════════════════════════════════════════════
export function setupEducationAdmin() {
    const form = document.getElementById('education-form');
    if (!form) return;
    form.addEventListener('submit', handleEducationSubmit);

    window.openAddEducation = () => {
        form.reset();
        delete form.dataset.editId;
        document.getElementById('education-modal-title').innerHTML = '<i class="ph ph-graduation-cap" style="color:var(--accent)"></i>&nbsp;Add Education';
        clearFormErrors(form);
        openModal('education-modal');
    };

    window.openEditEducation = (id) => {
        form.reset();
        clearFormErrors(form);
        form.dataset.editId = id;
        document.getElementById('education-modal-title').innerHTML = '<i class="ph ph-pencil-simple" style="color:var(--accent)"></i>&nbsp;Edit Education';

        const item = state.allEducation.find(e => String(e.id) === String(id));
        if (item) {
            const set = (id, val) => {
                const el = form.querySelector(`#${id}`);
                if (el) {
                    if (el.type === 'checkbox') el.checked = !!val;
                    else el.value = val || '';
                }
            };
            set('edu-school', item.school);
            set('edu-degree', item.degree);
            set('edu-field',  item.field_of_study);
            set('edu-start',  item.start_date ? item.start_date.split('T')[0] : '');
            set('edu-end',    item.end_date ? item.end_date.split('T')[0] : '');
            set('edu-current',item.current);
            set('edu-desc',   item.description);
        }
        openModal('education-modal');
    };

    window.deleteEducation = async (id) => {
        if (!confirm('Are you sure you want to delete this education entry?')) return;
        const { error } = await educationApi.delete(id);
        if (error) {
            showToast('Failed to delete education', 'error');
            return;
        }
        state.allEducation = state.allEducation.filter(e => String(e.id) !== String(id));
        renderEducation(state.allEducation);
        renderDashboardTables();
        showToast('Education deleted', 'info');
    };
}

async function handleEducationSubmit(e) {
    e.preventDefault();
    const form = e.target;
    clearFormErrors(form);

    const schoolInput = form.querySelector('#edu-school');
    if (!validateField(schoolInput, 'School name is required')) return;

    const getVal = (id) => {
        const el = form.querySelector(`#${id}`);
        if (!el) return '';
        if (el.type === 'checkbox') return el.checked;
        return el.value?.trim() || null;
    };

    const payload = {
        school:         getVal('edu-school'),
        degree:         getVal('edu-degree'),
        field_of_study: getVal('edu-field'),
        start_date:     getVal('edu-start'),
        end_date:       getVal('edu-end'),
        current:        getVal('edu-current'),
        description:    getVal('edu-desc')
    };

    const submitBtn = form.querySelector('[type="submit"]');
    const editId = form.dataset.editId;
    setLoading(submitBtn, true);

    let data, error;
    if (editId) {
        ({ data, error } = await educationApi.update(editId, payload));
    } else {
        ({ data, error } = await educationApi.add(payload));
    }

    setLoading(submitBtn, false);

    if (error) {
        showFormAlert(form, `Error: ${error.message}`, 'error');
        return;
    }

    if (editId) {
        const idx = state.allEducation.findIndex(e => String(e.id) === String(editId));
        if (idx !== -1) state.allEducation[idx] = data;
    } else {
        state.allEducation.unshift(data);
    }

    renderEducation(state.allEducation);
    renderDashboardTables();
    closeModal('education-modal');
    showToast(editId ? 'Education updated ✓' : 'Education added ✓', 'success');
}

function setupEducationDragAndDrop(tbody) {
    let draggedRow = null;

    tbody.querySelectorAll('.draggable-row').forEach(row => {
        row.addEventListener('dragstart', function (e) {
            draggedRow = this;
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/html', this.innerHTML);
            this.style.opacity = '0.4';
        });

        row.addEventListener('dragover', function (e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            this.style.borderTop = '2px solid var(--accent)';
        });

        row.addEventListener('dragleave', function () {
            this.style.borderTop = '';
        });

        row.addEventListener('drop', async function (e) {
            e.preventDefault();
            this.style.borderTop = '';
            if (draggedRow !== this) {
                // Reorder DOM
                const rows = Array.from(tbody.querySelectorAll('.draggable-row'));
                const draggedIdx = rows.indexOf(draggedRow);
                const targetIdx = rows.indexOf(this);
                
                if (draggedIdx < targetIdx) {
                    this.parentNode.insertBefore(draggedRow, this.nextSibling);
                } else {
                    this.parentNode.insertBefore(draggedRow, this);
                }

                // Collect new order
                const newRows = Array.from(tbody.querySelectorAll('.draggable-row'));
                const updates = newRows.map((r, index) => ({
                    id: r.dataset.id,
                    order_index: index
                }));

                // Update local state and re-render main site
                state.allEducation.sort((a, b) => {
                    const aIdx = updates.find(u => String(u.id) === String(a.id)).order_index;
                    const bIdx = updates.find(u => String(u.id) === String(b.id)).order_index;
                    return aIdx - bIdx;
                });
                renderEducation(state.allEducation);

                // Save to DB
                const { error } = await educationApi.updateOrder(updates);
                if (error) {
                    showToast('Failed to save order', 'error');
                } else {
                    showToast('Order saved', 'success');
                }
            }
        });

        row.addEventListener('dragend', function () {
            this.style.opacity = '1';
            tbody.querySelectorAll('.draggable-row').forEach(r => r.style.borderTop = '');
        });
    });
}
