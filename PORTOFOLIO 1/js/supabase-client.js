/* ============================================================
   supabase-client.js — DB Init + Query Helpers
   الاتصال بقاعدة البيانات
   ============================================================ */

import { SUPABASE_URL, SUPABASE_ANON_KEY, ADMIN_EMAIL } from './config.js';

const STORAGE_KEYS = {
    profile: 'portfolio-admin-profile',
    skills: 'portfolio-admin-skills',
    projects: 'portfolio-admin-projects',
    messages: 'portfolio-admin-messages',
};

const MOCK_PROFILE = {
    id: 'mock-1',
    name: 'Marwan Dardeer',
    full_name: 'Marwan',
    headline: 'Information Systems Student & Web Developer',
    faculty: 'Faculty of Computers and Information - Assiut University',
    email: 'marwan1168@gmail.com',
    phone: '+201028638303',
    bio: 'A dedicated Information Systems student at Assiut University. Highly interested in database management, systems analysis, and full-stack development. Passionate about solving business challenges through technology and data-driven solutions.',
    profile_image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400&h=400',
    profile_image_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400&h=400',
    linkedin_url: 'https://www.linkedin.com/in/marwan-dardeer-6203ba411',
    cv_url: '#'
};


function readStored(key, fallback = null) {
    if (typeof window === 'undefined') return fallback;
    try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function writeStored(key, value) {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch { }
}

function createLocalId(prefix = 'local') {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return `${prefix}-${crypto.randomUUID()}`;
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function withStorageFallback(operation, fallbackValue) {
    return async (...args) => {
        try {
            const result = await operation(...args);
            if (result?.error) throw result.error;
            return result;
        } catch (error) {
            return fallbackValue(error, ...args);
        }
    };
}

// Initialize Supabase client using the CDN global
// Guard: if CDN hasn't loaded, create a stub so app doesn't crash
let db;
// FORCE DISCONNECT: Removed 'false && ' to enable Supabase connection
if (window.supabase && typeof window.supabase.createClient === 'function') {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} else {
    console.warn('Supabase CDN not loaded. Falling back to local storage for admin actions.');
    const noop = async () => ({ data: null, error: { message: 'Supabase not loaded' } });
    let mockSession = null;
    db = {
        from: () => ({
            select: () => ({ order: () => ({ data: null, error: null }), limit: () => ({ maybeSingle: noop }), eq: () => ({ single: noop }), data: null, error: null }),
            insert: () => ({ select: () => ({ single: noop }) }),
            update: () => ({ eq: () => ({ select: () => ({ single: noop }) }) }),
            delete: () => ({ eq: noop }),
        }),
        auth: {
            signInWithPassword: async ({ email, password }) => {
                if (email === ADMIN_EMAIL) {
                    mockSession = { user: { email } };
                    // Trigger auth change callbacks if any
                    window.dispatchEvent(new CustomEvent('mock-auth-change', { detail: mockSession }));
                    return { data: { user: mockSession.user, session: mockSession }, error: null };
                }
                return { data: null, error: { message: 'Invalid offline credentials. Use your admin email.' } };
            },
            signOut: async () => {
                mockSession = null;
                window.dispatchEvent(new CustomEvent('mock-auth-change', { detail: null }));
                return { error: null };
            },
            getSession: async () => ({ data: { session: mockSession } }),
            getUser: async () => ({ data: { user: mockSession?.user || null } }),
            onAuthStateChange: (cb) => {
                const listener = (e) => cb(e.detail ? 'SIGNED_IN' : 'SIGNED_OUT', e.detail);
                window.addEventListener('mock-auth-change', listener);
                return { data: { subscription: { unsubscribe: () => window.removeEventListener('mock-auth-change', listener) } } };
            },
        },
    };
}
export { db };

// ── Auth Helpers ──────────────────────────────────────────
export const auth = {
    signIn: (email, password) =>
        db.auth.signInWithPassword({ email, password }),

    signOut: () => db.auth.signOut(),

    getSession: () => db.auth.getSession(),

    onAuthChange: (cb) => db.auth.onAuthStateChange(cb),
};

// ── Storage ───────────────────────────────────────────────
export const storageApi = {
    uploadImage: async (file, bucket = 'portfolio-images', path = '') => {
        if (!db.storage) {
            return { data: null, error: { message: 'Storage not available in offline mode.' } };
        }
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
        const filePath = path ? `${path}/${fileName}` : fileName;

        const { data, error } = await db.storage
            .from(bucket)
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false
            });

        if (error) return { data: null, error };

        const { data: { publicUrl } } = db.storage
            .from(bucket)
            .getPublicUrl(filePath);

        return { data: publicUrl, error: null };
    }
};

// ── Profile ───────────────────────────────────────────────
export const profileApi = {
    get: async () => {
        // Fetch the profile for visitors (no auth required for SELECT if RLS allows)
        const { data, error } = await db
            .from('profiles')
            .select('*')
            .limit(1)
            .maybeSingle();

        return { data, error };
    },

    upsert: async (payload) => {
        const { data: userData } = await db.auth.getUser();
        if (!userData?.user) return { data: null, error: { message: 'Not authenticated' } };

        // Clean up payload (remove mock IDs if any leaked through)
        const cleanPayload = { ...payload };
        delete cleanPayload.id; // Let Supabase handle the PK

        const { data, error } = await db
            .from('profiles')
            .upsert({ 
                ...cleanPayload, 
                user_id: userData.user.id,
                updated_at: new Date().toISOString()
            }, { onConflict: 'user_id' })
            .select()
            .single();

        return { data, error };
    }
};

// ── Skills ────────────────────────────────────────────────
export const skillsApi = {
    getAll: async () => {
        const { data, error } = await db
            .from('skills')
            .select('*')
            .order('created_at', { ascending: true });
        return { data: data || [], error };
    },

    add: async (name, icon, category = '', proficiency = '') => {
        const { data: userData } = await db.auth.getUser();
        if (!userData?.user) return { data: null, error: { message: 'User not authenticated' } };

        const payload = {
            user_id: userData.user.id,
            skill_name: name.trim(),
            icon: icon?.trim() || '',
            category: category?.trim() || '',
        };

        const { data, error } = await db
            .from('skills')
            .insert(payload)
            .select()
            .single();
        return { data, error };
    },

    delete: async (id) => {
        console.log("Deleting skill id:", id);
        const { error } = await db
            .from('skills')
            .delete()
            .eq('id', id);
        return { error };
    },
};

// ── Projects ──────────────────────────────────────────────
export const projectsApi = {
    getAll: async () => {
        const { data, error } = await db
            .from('projects')
            .select('*')
            .order('created_at', { ascending: false });
        return { data: data || [], error };
    },

    getById: async (id) => {
        const { data, error } = await db
            .from('projects')
            .select('*')
            .eq('id', id)
            .single();
        return { data, error };
    },

    create: async (payload) => {
        const { data: userData } = await db.auth.getUser();
        if (!userData?.user) return { data: null, error: { message: 'User not authenticated' } };
        
        payload.user_id = userData.user.id;

        const { data, error } = await db
            .from('projects')
            .insert(payload)
            .select()
            .single();
        return { data, error };
    },

    update: async (id, payload) => {
        const { data, error } = await db
            .from('projects')
            .update(payload)
            .eq('id', id)
            .select()
            .single();
        return { data, error };
    },

    delete: async (id) => {
        console.log("Deleting project id:", id);
        const { error } = await db
            .from('projects')
            .delete()
            .eq('id', id);
        return { error };
    },
};

// ── Education ──────────────────────────────────────────────
export const educationApi = {
    getAll: async () => {
        const { data, error } = await db
            .from('education')
            .select('*')
            .order('order_index', { ascending: true })
            .order('start_date', { ascending: false });
        return { data: data || [], error };
    },

    add: async (payload) => {
        const { data: userData } = await db.auth.getUser();
        if (!userData?.user) return { data: null, error: { message: 'Not authenticated' } };

        const { data, error } = await db
            .from('education')
            .insert({ ...payload, user_id: userData.user.id })
            .select()
            .single();
        return { data, error };
    },

    update: async (id, payload) => {
        const { data, error } = await db
            .from('education')
            .update(payload)
            .eq('id', id)
            .select()
            .single();
        return { data, error };
    },

    delete: async (id) => {
        console.log("Deleting education id:", id);
        const { error } = await db.from('education').delete().eq('id', id);
        return { error };
    },

    updateOrder: async (updates) => {
        const { error } = await db.from('education').upsert(updates);
        return { error };
    },
};

// ── Contact Messages ──────────────────────────────────────
export const messageApi = {
    getAll: async () => readStored(STORAGE_KEYS.messages, []),
    add: async (message) => {
        const list = readStored(STORAGE_KEYS.messages, []);
        const entry = { id: createLocalId('message'), ...message, created_at: new Date().toISOString(), is_read: false };
        const next = [entry, ...list];
        writeStored(STORAGE_KEYS.messages, next);
        return entry;
    },
    update: async (id, updates) => {
        const list = readStored(STORAGE_KEYS.messages, []);
        const next = list.map(item => String(item.id) === String(id) ? { ...item, ...updates } : item);
        writeStored(STORAGE_KEYS.messages, next);
        return next.find(item => String(item.id) === String(id)) || null;
    },
    delete: async (id) => {
        const list = readStored(STORAGE_KEYS.messages, []);
        const next = list.filter(item => String(item.id) !== String(id));
        writeStored(STORAGE_KEYS.messages, next);
        return next;
    },
};
