-- ═══════════════════════════════════════════════════════════
-- PORTFOLIO DATABASE SCHEMA (UNIFIED & CONSOLIDATED)
-- Run this ONCE in your Supabase SQL Editor
-- Project → SQL Editor → New Query → Paste → Run
-- ═══════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════
-- 1. PROFILES TABLE
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.profiles (
    id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    -- Use 'name' as primary column (JS reads this), full_name is alias
    name       VARCHAR(255),
    headline   VARCHAR(500),
    faculty    VARCHAR(255),
    email      VARCHAR(255),
    phone      VARCHAR(20),
    bio        TEXT,
    profile_image     VARCHAR(500),  -- Primary image field
    cover_image_url   VARCHAR(500),
    linkedin_url      VARCHAR(500),
    github_url        VARCHAR(500),
    cv_url            VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════
-- 2. PROJECTS TABLE
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.projects (
    id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    tech_tags   TEXT,              -- comma-separated e.g. "React, Node.js, Python"
    image_url   VARCHAR(500),
    live_url    VARCHAR(500),
    code_url    VARCHAR(500),      -- GitHub or source code URL
    github_url  VARCHAR(500),      -- alias for code_url
    status      VARCHAR(50) DEFAULT 'published',  -- draft, published, archived
    featured    BOOLEAN DEFAULT FALSE,
    views_count INTEGER DEFAULT 0,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════
-- 3. SKILLS TABLE
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.skills (
    id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    skill_name       VARCHAR(100) NOT NULL,
    category         VARCHAR(100),          -- Technology, Soft Skills, Languages, Tools
    proficiency_level VARCHAR(50),          -- Beginner, Intermediate, Advanced, Expert
    icon             VARCHAR(100),          -- Phosphor icon class e.g. "ph-code"
    featured         BOOLEAN DEFAULT FALSE,
    order_index      INTEGER DEFAULT 0,
    created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════
-- 4. EDUCATION TABLE
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.education (
    id             UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id        UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    school         VARCHAR(255) NOT NULL,
    degree         VARCHAR(100),
    field_of_study VARCHAR(255),
    start_date     DATE,
    end_date       DATE,
    current        BOOLEAN DEFAULT FALSE,
    description    TEXT,
    order_index    INTEGER DEFAULT 0,
    created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════
-- 5. CONTACT MESSAGES TABLE
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    email       VARCHAR(255) NOT NULL,
    subject     VARCHAR(255),
    message     TEXT NOT NULL,
    is_read     BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════
-- 6. PAGE VIEWS TABLE (Analytics)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.page_views (
    id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id      UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    page_viewed  VARCHAR(255),
    visitor_ip   VARCHAR(45),
    user_agent   TEXT,
    referrer     VARCHAR(500),
    viewed_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS)
-- ═══════════════════════════════════════════════════════════

ALTER TABLE public.profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_views       ENABLE ROW LEVEL SECURITY;

-- Drop existing policies first (to avoid conflicts on re-run)
DROP POLICY IF EXISTS "Allow public read on profiles"    ON public.profiles;
DROP POLICY IF EXISTS "Allow owner update on profiles"   ON public.profiles;
DROP POLICY IF EXISTS "Allow owner insert on profiles"   ON public.profiles;
DROP POLICY IF EXISTS "Allow public read on projects"    ON public.projects;
DROP POLICY IF EXISTS "Allow owner all on projects"      ON public.projects;
DROP POLICY IF EXISTS "Allow public read on skills"      ON public.skills;
DROP POLICY IF EXISTS "Allow owner all on skills"        ON public.skills;
DROP POLICY IF EXISTS "Allow public read on education"   ON public.education;
DROP POLICY IF EXISTS "Allow owner all on education"     ON public.education;
DROP POLICY IF EXISTS "Allow public insert on contact_messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Allow owner read on contact_messages"    ON public.contact_messages;
DROP POLICY IF EXISTS "Allow owner delete on contact_messages"  ON public.contact_messages;
DROP POLICY IF EXISTS "Allow insert on page_views"       ON public.page_views;

-- Profiles
CREATE POLICY "Allow public read on profiles"
    ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Allow owner update on profiles"
    ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Allow owner insert on profiles"
    ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Projects
CREATE POLICY "Allow public read on projects"
    ON public.projects FOR SELECT USING (true);

CREATE POLICY "Allow owner all on projects"
    ON public.projects FOR ALL USING (auth.uid() = user_id);

-- Skills
CREATE POLICY "Allow public read on skills"
    ON public.skills FOR SELECT USING (true);

CREATE POLICY "Allow owner all on skills"
    ON public.skills FOR ALL USING (auth.uid() = user_id);

-- Education
CREATE POLICY "Allow public read on education"
    ON public.education FOR SELECT USING (true);

CREATE POLICY "Allow owner all on education"
    ON public.education FOR ALL USING (auth.uid() = user_id);

-- Contact Messages: public can insert, only auth users can read/delete
CREATE POLICY "Allow public insert on contact_messages"
    ON public.contact_messages FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow owner read on contact_messages"
    ON public.contact_messages FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow owner delete on contact_messages"
    ON public.contact_messages FOR DELETE USING (auth.role() = 'authenticated');

-- Page Views
CREATE POLICY "Allow insert on page_views"
    ON public.page_views FOR INSERT WITH CHECK (true);

-- ═══════════════════════════════════════════════════════════
-- AUTO-CREATE PROFILE ON SIGNUP
-- ═══════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, email)
    VALUES (NEW.id, NEW.email)
    ON CONFLICT (user_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ═══════════════════════════════════════════════════════════
-- PERFORMANCE INDEXES
-- ═══════════════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_profiles_user_id    ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_user_id    ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_featured   ON public.projects(featured);
CREATE INDEX IF NOT EXISTS idx_skills_user_id      ON public.skills(user_id);
CREATE INDEX IF NOT EXISTS idx_education_user_id   ON public.education(user_id);
CREATE INDEX IF NOT EXISTS idx_page_views_user_id  ON public.page_views(user_id);

-- ═══════════════════════════════════════════════════════════
-- SAMPLE DATA (Optional - run after schema is created)
-- ═══════════════════════════════════════════════════════════
-- Replace (SELECT id FROM auth.users LIMIT 1) with your actual user_id
-- Or just log into the admin panel to add data through the UI

INSERT INTO public.profiles (user_id, name, faculty, headline, email, phone, bio, profile_image, linkedin_url)
SELECT
    id,
    'Marwan',
    'Faculty of Computers and Information - Assiut University',
    'Information Systems Student & Web Developer',
    email,
    '+201028638303',
    'A dedicated Information Systems student at Assiut University. Highly interested in database management, systems analysis, and full-stack development. Passionate about solving business challenges through technology and data-driven solutions.',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400&h=400',
    'https://www.linkedin.com/in/marwan'
FROM auth.users
LIMIT 1
ON CONFLICT (user_id) DO UPDATE SET
    name         = EXCLUDED.name,
    faculty      = EXCLUDED.faculty,
    headline     = EXCLUDED.headline,
    phone        = EXCLUDED.phone,
    bio          = EXCLUDED.bio,
    profile_image = EXCLUDED.profile_image,
    linkedin_url = EXCLUDED.linkedin_url;

-- Sample Skills
INSERT INTO public.skills (user_id, skill_name, icon, category)
SELECT u.id, s.skill_name, s.icon, s.category FROM auth.users u
CROSS JOIN (VALUES
    ('JavaScript (ES6+)',    'ph-code',                 'Technology'),
    ('HTML5 & CSS3',         'ph-browsers',             'Technology'),
    ('React.js',             'ph-atom',                 'Technology'),
    ('Python',               'ph-file-py',              'Technology'),
    ('PostgreSQL / SQL',     'ph-database',             'Data & Analytics'),
    ('Power BI',             'ph-chart-bar',            'Data & Analytics'),
    ('Data Visualization',   'ph-presentation-chart',   'Data & Analytics'),
    ('Systems Analysis',     'ph-git-fork',             'Business & Management'),
    ('Database Design',      'ph-layout',               'Business & Management'),
    ('Git & GitHub',         'ph-github-logo',          'Tools & Software'),
    ('Microsoft Excel',      'ph-table',                'Tools & Software')
) AS s(skill_name, icon, category)
LIMIT 1
ON CONFLICT DO NOTHING;
