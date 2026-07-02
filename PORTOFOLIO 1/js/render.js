/* ============================================================
   render.js — DOM Rendering Functions
   دوال رسم البيانات على الصفحة
   ============================================================ */

import { escHtml, formatDate } from './utils.js';
import { SKILL_CATEGORIES } from './config.js';

// ── Cached DOM refs ───────────────────────────────────────
const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

// ── App State (shared) ────────────────────────────────────
export const state = {
    allProjects: [],
    allSkills: [],
    allEducation: [],
    searchQuery: '',
    activeFilter: 'all',
    sortOrder: 'newest',
    isAdmin: false,
};

// ══════════════════════════════════════════════════════════
//  PROFILE
// ══════════════════════════════════════════════════════════
export function renderProfile(profile) {
    if (!profile) return;

    const set = (id, val) => {
        const el = $(id);
        if (el) el.textContent = val || '';
    };
    const setAttr = (id, attr, val) => {
        const el = $(id);
        if (el && val) el.setAttribute(attr, val);
    };
    const setHtml = (id, html) => {
        const el = $(id);
        if (el) el.innerHTML = html || '';
    };

    // Hero
    set('hero-name',    profile.full_name  || profile.name || 'Your Name');
    set('hero-headline',profile.headline   || '');
    set('hero-faculty', profile.faculty    || '');

    // About
    set('about-name',  profile.full_name   || profile.name || '');
    set('about-bio',   profile.bio         || '');
    set('about-email', profile.email       || '');
    set('about-phone', profile.phone       || '');

    // Phone links
    const phoneLinks = $$('.contact-phone-link');
    phoneLinks.forEach(a => {
        if (profile.phone) a.href = `tel:${profile.phone.replace(/[\s-]/g, '')}`;
    });

    // WhatsApp links
    const waLinks = $$('.contact-whatsapp-link');
    waLinks.forEach(a => {
        if (profile.phone) {
            let waPhone = profile.phone.replace(/[\s-]/g, '').replace('+', '');
            // Auto-append Egypt country code if number starts with local 01
            if (waPhone.startsWith('01')) {
                waPhone = '20' + waPhone.substring(1);
            }
            a.href = `https://wa.me/${waPhone}`;
        }
    });
    set('about-faculty', profile.faculty   || '');

    // Contact section
    const emailLinks = $$('.contact-email-link');
    emailLinks.forEach(a => {
        // Skip footer social icon buttons — they should show only the icon
        if (a.closest('.footer-socials')) {
            if (profile.email) a.href = `mailto:${profile.email}`;
            return;
        }
        a.textContent = profile.email || '';
        if (profile.email) a.href = `mailto:${profile.email}`;
    });

    const linkedinLinks = $$('.contact-linkedin-link');
    linkedinLinks.forEach(a => {
        // Skip footer social icon buttons — they should show only the icon
        if (a.closest('.footer-socials')) {
            if (profile.linkedin_url) a.href = profile.linkedin_url;
            return;
        }
        a.textContent = profile.linkedin_url
            ? 'LinkedIn Profile'
            : 'Not set';
        if (profile.linkedin_url) a.href = profile.linkedin_url;
    });

    // Social links
    const linkedinBtns = $$('.social-linkedin');
    linkedinBtns.forEach(a => {
        if (profile.linkedin_url) {
            a.href = profile.linkedin_url;
            a.removeAttribute('tabindex');
        } else {
            a.style.display = 'none';
        }
    });

    const emailBtns = $$('.social-email');
    emailBtns.forEach(a => {
        if (profile.email) {
            a.href = `mailto:${profile.email}`;
        }
    });

    // Profile image — support both field names
    renderProfileImage(profile.profile_image_url || profile.profile_image);

    // CV download button
    if (profile.cv_url) {
        $$('.cv-download-btn').forEach(btn => {
            btn.href = profile.cv_url;
            btn.removeAttribute('style');
        });
    }

    // Footer name
    const footerName = $('footer-name');
    if (footerName) footerName.textContent = profile.full_name || profile.name || 'Marwan';
}

export function renderProfileImage(url) {
    $$('.profile-img-el').forEach(el => {
        if (url) {
            el.src = url;
            el.style.display = 'block';
            el.onerror = () => {
                el.style.display = 'none';
                const placeholder = el.parentElement.querySelector('.profile-placeholder-el');
                if (placeholder) placeholder.style.display = 'flex';
            };
        } else {
            el.style.display = 'none';
        }
    });

    $$('.profile-placeholder-el').forEach(el => {
        el.style.display = url ? 'none' : 'flex';
    });
}

// ══════════════════════════════════════════════════════════
//  SKILLS
// ══════════════════════════════════════════════════════════
export function renderSkills(skills) {
    state.allSkills = skills || [];
    const container = $('skills-container');
    if (!container) return;

    // Clear skeleton loaders
    container.querySelectorAll('.skeleton-card').forEach(el => el.remove());

    if (!skills || skills.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="ph ph-star"></i>
                <h4>No skills yet</h4>
                <p>Add your first skill via the admin panel</p>
            </div>`;
        return;
    }

    // Categorize skills
    const categorized = categorizeSkills(skills);
    const html = categorized.map(cat => `
        <div class="skill-category-block reveal delay-${Math.min(cat.index + 1, 8)}">
            <div class="category-header">
                <div class="category-icon"><i class="ph ${cat.icon}"></i></div>
                <span class="category-name">${escHtml(cat.name)}</span>
            </div>
            <div class="skills-tags">
                ${cat.skills.map(s => renderSkillTag(s)).join('')}
            </div>
        </div>
    `).join('');

    container.innerHTML = html;

    // Re-trigger scroll reveal for newly added elements
    if (window._revealObserver) {
        container.querySelectorAll('.reveal').forEach(el =>
            window._revealObserver.observe(el)
        );
    }
}

function renderSkillTag(skill) {
    const isAdmin = state.isAdmin && document.body.classList.contains('edit-mode');
    const removeBtn = isAdmin
        ? `<button class="remove-skill" data-id="${skill.id}" title="Remove" onclick="window.deleteSkill('${skill.id}')">
               <i class="ph ph-x" style="font-size:0.7rem"></i>
           </button>`
        : '';

    const iconHtml = skill.icon ? `<i class="${escHtml(skill.icon)}" style="margin-right:6px; font-size:1.1em;"></i>` : '';
    return `<span class="skill-tag${isAdmin ? ' removable' : ''}">
        ${iconHtml}${escHtml(skill.skill_name)}
        ${removeBtn}
    </span>`;
}

function categorizeSkills(skills) {
    const categoryMap = new Map();
    const result = [];

    // Group by category string
    skills.forEach(s => {
        const catName = s.category || 'Other Skills';
        if (!categoryMap.has(catName)) {
            categoryMap.set(catName, []);
        }
        categoryMap.get(catName).push(s);
    });

    // Convert map to array with icons
    let index = 0;
    for (const [name, catSkills] of categoryMap.entries()) {
        let icon = 'ph-star'; // Default icon
        if (name.toLowerCase().includes('programm')) icon = 'ph-code';
        else if (name.toLowerCase().includes('front')) icon = 'ph-layout';
        else if (name.toLowerCase().includes('back')) icon = 'ph-database';
        else if (name.toLowerCase().includes('tool')) icon = 'ph-wrench';
        else if (name.toLowerCase().includes('soft')) icon = 'ph-users';

        result.push({
            name,
            icon,
            skills: catSkills,
            index: index++
        });
    }

    return result;
}

// ══════════════════════════════════════════════════════════
//  PROJECTS
// ══════════════════════════════════════════════════════════
export function renderProjects(projects) {
    state.allProjects = projects || [];
    buildFilterPills(projects);
    applyFiltersAndRender();
}

export function applyFiltersAndRender() {
    const { allProjects, searchQuery, activeFilter, sortOrder } = state;
    let filtered = [...allProjects];

    // Search filter
    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(p =>
            p.title.toLowerCase().includes(q) ||
            (p.description || '').toLowerCase().includes(q) ||
            (p.tech_tags || '').toLowerCase().includes(q)
        );
    }

    // Tag filter
    if (activeFilter !== 'all') {
        filtered = filtered.filter(p =>
            (p.tech_tags || '').toLowerCase().split(',')
                .map(t => t.trim()).includes(activeFilter)
        );
    }

    // Sort
    if (sortOrder === 'newest') {
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } else if (sortOrder === 'oldest') {
        filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    } else if (sortOrder === 'az') {
        filtered.sort((a, b) => a.title.localeCompare(b.title));
    }

    renderProjectsGrid(filtered);
}

function buildFilterPills(projects) {
    const container = $('filter-pills');
    if (!container) return;

    // Collect all unique tags
    const tagSet = new Set();
    (projects || []).forEach(p => {
        if (p.tech_tags) {
            p.tech_tags.split(',').forEach(t => {
                const clean = t.trim();
                if (clean) tagSet.add(clean);
            });
        }
    });

    const tags = [...tagSet].sort();
    const pills = [`<button class="filter-pill active" data-filter="all">All</button>`];
    tags.forEach(tag => {
        pills.push(`<button class="filter-pill" data-filter="${escHtml(tag.toLowerCase())}">${escHtml(tag)}</button>`);
    });

    container.innerHTML = pills.join('');

    // Re-wire pill events
    container.querySelectorAll('.filter-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            container.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            state.activeFilter = pill.dataset.filter;
            applyFiltersAndRender();
        });
    });
}

function renderProjectsGrid(projects) {
    const grid = $('projects-grid');
    const noResults = $('no-results');
    if (!grid) return;

    // Clear skeleton loaders AND existing project cards (keep add-project-card)
    grid.querySelectorAll('.project-card, .empty-state, .skeleton-card').forEach(el => el.remove());

    if (projects.length === 0) {
        if (noResults) noResults.classList.add('visible');
        const el = document.createElement('div');
        el.className = 'empty-state';
        el.innerHTML = `
            <i class="ph ph-folder-open"></i>
            <h4>No projects found</h4>
            <p>${state.searchQuery || state.activeFilter !== 'all'
                ? 'Try a different search or filter'
                : 'No projects yet.'}</p>
        `;
        grid.insertAdjacentElement('afterbegin', el);
        return;
    }

    if (noResults) noResults.classList.remove('visible');

    const fragment = document.createDocumentFragment();
    projects.forEach((p, i) => {
        const card = createProjectCard(p, i);
        fragment.appendChild(card);
    });

    // Insert before the add-project-card button
    const addCard = grid.querySelector('.add-project-card');
    if (addCard) {
        grid.insertBefore(fragment, addCard);
    } else {
        grid.appendChild(fragment);
    }

    // Observe new cards
    if (window._revealObserver) {
        grid.querySelectorAll('.project-card.reveal').forEach(el =>
            window._revealObserver.observe(el)
        );
    }
}

function createProjectCard(project, index) {
    const div = document.createElement('div');
    div.className = `project-card reveal`;
    div.dataset.id = project.id;
    div.style.transitionDelay = `${Math.min(index * 0.08, 0.6)}s`;

    const tags = (project.tech_tags || '').split(',')
        .map(t => t.trim())
        .filter(Boolean)
        .slice(0, 5);

    const imageHtml = project.image_url
        ? `<img src="${escHtml(project.image_url)}" alt="${escHtml(project.title)}" loading="lazy">`
        : `<div class="image-placeholder"><i class="ph ph-folder-open"></i></div>`;

    const liveBtn = project.live_url
        ? `<a href="${escHtml(project.live_url)}" target="_blank" rel="noopener" class="project-link-btn">
               <i class="ph ph-arrow-square-out"></i> Live
           </a>` : '';

    const codeBtn = project.code_url
        ? `<a href="${escHtml(project.code_url)}" target="_blank" rel="noopener" class="project-link-btn">
               <i class="ph ph-github-logo"></i> Code
           </a>` : '';

    const actionsHtml = state.isAdmin ? `
        <div class="project-card-actions">
            <button class="btn-icon edit" onclick="window.openEditProject('${project.id}')" title="Edit">
                <i class="ph ph-pencil"></i>
            </button>
            <button class="btn-icon delete" onclick="window.confirmDeleteProject('${project.id}', '${escHtml(project.title.replace(/'/g, "\\'"))}')" title="Delete">
                <i class="ph ph-trash"></i>
            </button>
        </div>
    ` : '';

    div.innerHTML = `
        <div class="project-card-image">
            ${imageHtml}
            <div class="tech-tags-overlay">
                ${tags.map(t => `<span class="tech-tag">${escHtml(t)}</span>`).join('')}
            </div>
        </div>
        <div class="project-card-body">
            <div class="project-card-header">
                <h3 class="project-card-title">${escHtml(project.title)}</h3>
                ${actionsHtml}
            </div>
            <p class="project-card-desc">${escHtml(project.description || '')}</p>
        </div>
        <div class="project-card-footer">
            <div class="project-links">${liveBtn}${codeBtn}</div>
            <span style="font-size:var(--text-xs);color:var(--text-muted)">${formatDate(project.created_at)}</span>
        </div>`;

    return div;
}

// ══════════════════════════════════════════════════════════
//  EDUCATION TIMELINE
// ══════════════════════════════════════════════════════════
export function renderEducation(items) {
    const container = document.getElementById('education-timeline');
    if (!container) return;

    if (!items || items.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="ph ph-graduation-cap"></i><p>No education records yet.</p></div>';
        return;
    }

    container.innerHTML = items.map(item => {
        const startYear = item.start_date ? new Date(item.start_date).getFullYear() : '';
        const endYear   = item.current
            ? 'Present'
            : item.end_date ? new Date(item.end_date).getFullYear() : '';

        const dateRange = startYear && endYear
            ? `${startYear} — ${endYear}`
            : startYear || endYear || '';

        const title = [item.degree, item.field_of_study].filter(Boolean).join(' in ');

        return `
        <div class="timeline-item" data-edu-id="${escHtml(String(item.id))}">
            <div class="timeline-date">${escHtml(dateRange)}</div>
            <div class="timeline-title">${escHtml(title || item.school)}</div>
            <div class="timeline-subtitle">${escHtml(item.school)}</div>
            ${item.description ? `<div class="timeline-desc">${escHtml(item.description)}</div>` : ''}
            ${state.isAdmin
                ? `<div class="timeline-admin-actions">
                    <button onclick="window.openEditEducation('${escHtml(String(item.id))}')" title="Edit">
                        <i class="ph ph-pencil-simple"></i>
                    </button>
                    <button onclick="window.deleteEducation('${escHtml(String(item.id))}')" title="Delete" style="color:var(--error)">
                        <i class="ph ph-trash"></i>
                    </button>
                  </div>`
                : ''}
        </div>`;
    }).join('');
}

// ══════════════════════════════════════════════════════════
//  STATS
// ══════════════════════════════════════════════════════════
export function updateStats() {
    const projCount = $('stat-projects');
    const skillCount = $('stat-skills');
    if (projCount) projCount.textContent = state.allProjects.length;
    if (skillCount) skillCount.textContent = state.allSkills.length;
}
