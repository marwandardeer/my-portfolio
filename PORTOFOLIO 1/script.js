// =====================================================================
//  PORTFOLIO SCRIPT — Unified Frontend with Hidden Admin Access
// =====================================================================

// ---- CONFIGURATION ----
const SUPABASE_URL = 'https://cjfacrevvyieccmrwgvn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNqZmFjcmV2dnlpZWNjbXJ3Z3ZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3MzgwOTQsImV4cCI6MjA5ODMxNDA5NH0.hcZnzXLbCJiodkQslAx43DgXnPiSE8EmGyhvRaCDT_c';

// Initialize Supabase client
const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Authorised Admin Email
const ADMIN_EMAIL = 'marwan1168@gmail.com';

// =====================================================================
//  STATE
// =====================================================================
let currentUser = null;
let currentProfile = null;
let isEditMode = false;
let projectToDeleteId = null;
let skillsCache = [];
let projectsCache = [];

const DEFAULT_PROFILE = {
    name:          'Your Name',
    faculty:       'Faculty of Commerce, Assiut University',
    headline:      'A highly motivated professional & student',
    email:         '',
    phone:         '',
    bio:           'I am a dedicated student at the Faculty of Commerce, Assiut University, passionate about combining theoretical knowledge with practical applications.',
    linkedin_url:  '',
    profile_image: ''
};



// =====================================================================
//  UTILITIES
// =====================================================================
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    toast.className = `toast ${type} show`;
    toast.innerHTML = `<span>${icons[type]}</span> ${message}`;
    setTimeout(() => toast.classList.remove('show'), 3500);
}

function openModal(id) {
    document.getElementById(id)?.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(id) {
    document.getElementById(id)?.classList.remove('active');
    document.body.style.overflow = '';
}

function setBtnLoading(btn, loading) {
    const spinner = btn.querySelector('.spinner');
    if (loading) {
        btn.disabled = true;
        if (spinner) spinner.style.display = 'inline-block';
    } else {
        btn.disabled = false;
        if (spinner) spinner.style.display = 'none';
    }
}

function showError(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) { el.textContent = message; el.style.display = 'block'; }
}

function hideError(elementId) {
    const el = document.getElementById(elementId);
    if (el) { el.textContent = ''; el.style.display = 'none'; }
}

// =====================================================================
//  RENDER FUNCTIONS
// =====================================================================
function renderProfile(profile) {
    const p = { ...DEFAULT_PROFILE, ...profile };

    document.getElementById('user-name').textContent    = p.name    || DEFAULT_PROFILE.name;
    document.getElementById('user-headline').textContent = p.headline || DEFAULT_PROFILE.headline;
    document.getElementById('user-faculty').textContent  = p.faculty  || DEFAULT_PROFILE.faculty;
    document.getElementById('user-bio').textContent      = p.bio      || DEFAULT_PROFILE.bio;
    document.getElementById('footer-name').textContent   = p.name     || 'Portfolio';

    const emailLink = document.getElementById('user-email-link');
    const emailText = document.getElementById('user-email-text');
    if (p.email) {
        emailLink.href = `mailto:${p.email}`;
        emailText.textContent = p.email;
        emailLink.style.display = 'inline-flex';
    } else {
        emailLink.style.display = 'none';
    }

    const linkedinLink = document.getElementById('user-linkedin-link');
    if (p.linkedin_url && p.linkedin_url !== '#' && p.linkedin_url !== '') {
        linkedinLink.href = p.linkedin_url;
        linkedinLink.style.display = 'inline-flex';
    } else {
        linkedinLink.style.display = 'none';
    }

    // Update page title
    document.title = p.name ? `${p.name} | Portfolio` : 'Portfolio';
}

function renderSkills(skills) {
    const grid = document.getElementById('skills-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const list = skills || [];

    list.forEach(skill => {
        const span = document.createElement('span');
        span.className = 'skill-tag';
        span.textContent = skill.skill_name || skill;
        grid.appendChild(span);
    });
}

function renderProjects(projects) {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const list = projects || [];

    if (list.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align:center; color:var(--text-secondary); padding:4rem 2rem; background:var(--bg-secondary); border-radius:var(--border-radius); border:1px dashed var(--border-color);">
                <i class="ph ph-folder-open" style="font-size:3rem; display:block; margin-bottom:1rem; color:var(--border-color);"></i>
                <p>No projects yet. Click <strong>"Add Project"</strong> to add your first one.</p>
            </div>`;
        return;
    }

    list.forEach(project => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.id = `card-${project.id}`;

        const techs = project.tech_tags
            ? project.tech_tags.split(',').map(t => t.trim()).filter(Boolean).map(t => `<span class="tech-tag">${t}</span>`).join('')
            : '';

        const linkHTML = (project.live_url && project.live_url !== '#')
            ? `<a href="${project.live_url}" target="_blank" rel="noopener noreferrer" class="project-link">View Project <i class="ph ph-arrow-up-right"></i></a>`
            : '';

        card.innerHTML = `
            <div class="project-card-header">
                <h3 class="project-title">${project.title}</h3>
                <div class="project-actions">
                    <button class="icon-btn edit-btn" data-id="${project.id}" title="Edit">
                        <i class="ph ph-pencil-simple"></i>
                    </button>
                    <button class="icon-btn delete-btn" data-id="${project.id}" title="Delete">
                        <i class="ph ph-trash"></i>
                    </button>
                </div>
            </div>
            <div class="project-tech">${techs}</div>
            <p class="project-desc">${project.description || ''}</p>
            ${linkHTML}`;

        grid.appendChild(card);
    });

    // Wire edit/delete buttons
    grid.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => openProjectModal(btn.dataset.id));
    });
    grid.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => openDeleteConfirm(btn.dataset.id));
    });
}

// =====================================================================
//  DATA LOADING
// =====================================================================
async function loadPublicData() {
    try {
        // Fetch the admin's profile by email
        const { data: profile, error: profileError } = await db
            .from('profiles')
            .select('*')
            .eq('email', ADMIN_EMAIL)
            .maybeSingle();

        if (profileError) throw profileError;

        if (profile) {
            currentProfile = profile;
            renderProfile(profile);
            
            // Fetch admin's skills
            const { data: skills } = await db
                .from('skills')
                .select('*')
                .eq('user_id', profile.user_id)
                .order('created_at', { ascending: true });
            skillsCache = skills || [];
            renderSkills(skillsCache);

            // Fetch admin's projects
            const { data: projects } = await db
                .from('projects')
                .select('*')
                .eq('user_id', profile.user_id)
                .order('created_at', { ascending: false });
            projectsCache = projects || [];
            renderProjects(projectsCache);
        } else {
            // Fallback to defaults
            renderProfile(DEFAULT_PROFILE);
            renderSkills([]);
            renderProjects([]);
        }
    } catch (err) {
        console.error('Error loading data:', err);
        renderProfile(DEFAULT_PROFILE);
        renderSkills([]);
        renderProjects([]);
    }
}

async function loadUserData(userId) {
    try {
        // Profile
        const { data: profile } = await db.from('profiles').select('*').eq('user_id', userId).single();
        currentProfile = profile;
        renderProfile(profile || {});

        // Skills
        const { data: skills } = await db.from('skills').select('*').eq('user_id', userId).order('created_at', { ascending: true });
        skillsCache = skills || [];
        renderSkills(skillsCache);

        // Projects
        const { data: projects } = await db.from('projects').select('*').eq('user_id', userId).order('created_at', { ascending: false });
        projectsCache = projects || [];
        renderProjects(projectsCache);
    } catch (err) {
        console.error('Error loading user data:', err);
        showToast('Failed to load your data. Please refresh.', 'error');
    }
}

// =====================================================================
//  AUTH & ADMIN ACCESS
// =====================================================================
function updateAuthUI(user) {
    const logoutBtn = document.getElementById('logout-btn');

    if (user) {
        // Enforce admin email strictly
        if (user.email !== ADMIN_EMAIL) {
            showToast('Access Denied: Not authorized to edit this page.', 'error');
            db.auth.signOut();
            return;
        }

        currentUser = user;
        logoutBtn.style.display = 'inline-flex';
        enterEditMode();
        loadUserData(user.id);
    } else {
        currentUser = null;
        logoutBtn.style.display = 'none';
        exitEditMode();
        loadPublicData();
    }
}

document.getElementById('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('auth-error');
    const btn = document.getElementById('auth-submit-btn');
    setBtnLoading(btn, true);

    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;

    try {
        if (email !== ADMIN_EMAIL) {
            throw new Error('Access Denied: Only the administrator can log in.');
        }

        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw error;
        
        showToast('Welcome back, Admin!', 'success');
        closeModal('auth-modal');
    } catch (err) {
        showError('auth-error', err.message || 'Authentication failed.');
    } finally {
        setBtnLoading(btn, false);
    }
});

document.getElementById('logout-btn').addEventListener('click', async () => {
    await db.auth.signOut();
    showToast('Logged out.', 'info');
});

// =====================================================================
//  EDIT MODE
// =====================================================================
function enterEditMode() {
    isEditMode = true;
    document.body.classList.add('edit-mode');
    document.getElementById('auth-banner').style.display = 'flex';
}

function exitEditMode() {
    isEditMode = false;
    document.body.classList.remove('edit-mode');
    document.getElementById('auth-banner').style.display = 'none';
}

// Click editable elements to trigger modals
document.querySelectorAll('.editable-element').forEach(el => {
    el.addEventListener('click', () => {
        if (!isEditMode) return;
        const target = el.dataset.editTarget;
        if (target === 'profile') openProfileModal();
        else if (target === 'skills') openSkillsModal();
    });
});

// =====================================================================
//  PROFILE MODAL
// =====================================================================
function openProfileModal() {
    const p = currentProfile || {};
    document.getElementById('input-name').value     = p.name          || '';
    document.getElementById('input-faculty').value  = p.faculty        || '';
    document.getElementById('input-headline').value = p.headline       || '';
    document.getElementById('input-email').value    = p.email          || '';
    document.getElementById('input-phone').value    = p.phone          || '';
    document.getElementById('input-linkedin').value = p.linkedin_url   || '';
    document.getElementById('input-bio').value      = p.bio            || '';
    hideError('profile-error');
    openModal('profile-modal');
}

document.getElementById('edit-profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('profile-error');
    const btn = document.getElementById('profile-save-btn');
    setBtnLoading(btn, true);

    const updated = {
        user_id:     currentUser.id,
        name:        document.getElementById('input-name').value.trim(),
        faculty:     document.getElementById('input-faculty').value.trim(),
        headline:    document.getElementById('input-headline').value.trim(),
        email:       document.getElementById('input-email').value.trim(),
        phone:       document.getElementById('input-phone').value.trim(),
        linkedin_url: document.getElementById('input-linkedin').value.trim(),
        bio:         document.getElementById('input-bio').value.trim(),
        updated_at:  new Date().toISOString()
    };

    try {
        const { error } = await db.from('profiles').upsert(updated, { onConflict: 'user_id' });
        if (error) throw error;
        currentProfile = { ...currentProfile, ...updated };
        renderProfile(currentProfile);
        closeModal('profile-modal');
        showToast('Profile saved successfully!', 'success');
    } catch (err) {
        showError('profile-error', err.message || 'Failed to save profile.');
    } finally {
        setBtnLoading(btn, false);
    }
});

// =====================================================================
//  SKILLS MODAL
// =====================================================================
async function openSkillsModal() {
    const tagsContainer = document.getElementById('skills-modal-tags');
    tagsContainer.innerHTML = '<span class="skeleton-line" style="width:100%;height:32px;border-radius:100px;"></span>';
    openModal('skills-modal');
    hideError('skills-error');
    
    // Refresh skills from DB
    const { data: skills } = await db.from('skills').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: true });
    skillsCache = skills || [];
    renderSkillsInModal(skillsCache);
}

function renderSkillsInModal(skills) {
    const container = document.getElementById('skills-modal-tags');
    container.innerHTML = '';
    if (skills.length === 0) {
        container.innerHTML = '<p style="color:var(--text-secondary); font-size:0.9rem;">No skills yet — add one below!</p>';
        return;
    }
    skills.forEach(skill => {
        const span = document.createElement('span');
        span.className = 'skill-tag removable';
        span.innerHTML = `${skill.skill_name} <button class="remove-skill" data-id="${skill.id}" title="Remove"><i class="ph ph-x"></i></button>`;
        span.querySelector('.remove-skill').addEventListener('click', () => removeSkill(skill.id));
        container.appendChild(span);
    });
}

async function removeSkill(skillId) {
    const { error } = await db.from('skills').delete().eq('id', skillId);
    if (error) { showToast('Failed to delete skill.', 'error'); return; }
    skillsCache = skillsCache.filter(s => s.id !== skillId);
    renderSkillsInModal(skillsCache);
    renderSkills(skillsCache); // update page
}



// =====================================================================
//  PROJECT MODAL (ADD / EDIT)
// =====================================================================
document.getElementById('add-project-btn').addEventListener('click', () => openProjectModal(null));

function openProjectModal(projectId) {
    const form = document.getElementById('project-form');
    form.reset();
    hideError('project-error');
    document.getElementById('project-id').value = '';

    if (projectId) {
        const data = projectsCache.find(p => p.id === projectId);
        if (!data) return;
        document.getElementById('project-modal-title').textContent = 'Edit Project';
        document.getElementById('project-id').value        = data.id;
        document.getElementById('project-title').value     = data.title || '';
        document.getElementById('project-desc').value      = data.description || '';
        document.getElementById('project-tech').value      = data.tech_tags || '';
        document.getElementById('project-link').value      = data.live_url || '';
        document.getElementById('project-save-text').textContent = 'Save Changes';
    } else {
        document.getElementById('project-modal-title').textContent = 'Add New Project';
        document.getElementById('project-save-text').textContent = 'Add Project';
    }
    openModal('project-modal');
}

document.getElementById('project-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('project-error');
    const btn = document.getElementById('project-save-btn');
    setBtnLoading(btn, true);

    const id    = document.getElementById('project-id').value;
    const payload = {
        user_id:      currentUser.id,
        title:        document.getElementById('project-title').value.trim(),
        description:  document.getElementById('project-desc').value.trim(),
        tech_tags:    document.getElementById('project-tech').value.trim(),
        live_url:     document.getElementById('project-link').value.trim(),
        updated_at:   new Date().toISOString()
    };

    try {
        let newId = id;
        if (id) {
            const { error } = await db.from('projects').update(payload).eq('id', id);
            if (error) throw error;
        } else {
            const { data, error } = await db.from('projects').insert(payload).select().single();
            if (error) throw error;
            newId = data.id;
        }

        // Re-fetch all projects and re-render
        const { data: projects } = await db.from('projects').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: false });
        projectsCache = projects || [];
        closeModal('project-modal');
        renderProjects(projectsCache);

        // Animate the new/edited card
        if (newId) {
            const card = document.getElementById(`card-${newId}`);
            if (card) { card.classList.add('adding'); setTimeout(() => card.classList.remove('adding'), 600); }
        }
        showToast(id ? 'Project updated!' : 'Project added!', 'success');
    } catch (err) {
        showError('project-error', err.message || 'Failed to save project.');
    } finally {
        setBtnLoading(btn, false);
    }
});

// =====================================================================
//  DELETE PROJECT
// =====================================================================
function openDeleteConfirm(projectId) {
    projectToDeleteId = projectId;
    openModal('delete-modal');
}

document.getElementById('confirm-delete-btn').addEventListener('click', async () => {
    if (!projectToDeleteId) return;
    const btn = document.getElementById('confirm-delete-btn');
    setBtnLoading(btn, true);

    // Animate card out
    const card = document.getElementById(`card-${projectToDeleteId}`);
    if (card) card.classList.add('removing');

    try {
        const { error } = await db.from('projects').delete().eq('id', projectToDeleteId);
        if (error) throw error;

        closeModal('delete-modal');
        showToast('Project deleted.', 'info');
        
        // Re-fetch
        const { data: projects } = await db.from('projects').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: false });
        projectsCache = projects || [];
        renderProjects(projectsCache);
    } catch (err) {
        showToast('Failed to delete project.', 'error');
        if (card) card.classList.remove('removing');
    } finally {
        setBtnLoading(btn, false);
        projectToDeleteId = null;
    }
});

// =====================================================================
//  MODAL CLOSE BUTTONS (universal)
// =====================================================================
document.querySelectorAll('.close-modal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const modalId = btn.dataset.modal;
        if (modalId) closeModal(modalId);
    });
});

document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal.id);
    });
});

// =====================================================================
//  SCROLL ANIMATIONS & NAVBAR
// =====================================================================
const fadeEls   = document.querySelectorAll('.fade-in');
const navLinks  = document.querySelectorAll('.nav-links a');
const sections  = document.querySelectorAll('section, header');

const scrollObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); obs.unobserve(entry.target); }
    });
}, { threshold: 0.15 });

fadeEls.forEach(el => scrollObs.observe(el));

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => { if (window.pageYOffset >= sec.offsetTop - 200) current = sec.id; });
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) link.classList.add('active');
    });
}, { passive: true });

// =====================================================================
//  INITIALIZATION & HASH ACCESS TRIGGER
// =====================================================================
document.getElementById('current-year').textContent = new Date().getFullYear();

// Check for existing session or setup auth state change listener
db.auth.onAuthStateChange((_event, session) => {
    updateAuthUI(session?.user || null);
});

(async () => {
    const { data: { user } } = await db.auth.getUser();
    
    // Check hash for admin login trigger on page load
    const isUrlAdminTrigger = window.location.hash === '#admin' || window.location.search.includes('admin');
    
    if (user) {
        updateAuthUI(user);
    } else {
        updateAuthUI(null);
        if (isUrlAdminTrigger) {
            // Automatically open login modal for admin URL
            openModal('auth-modal');
            
            // Clean browser address bar hash / query cleanly
            history.replaceState(null, null, window.location.pathname);
        }
    }
})();
