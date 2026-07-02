-- =====================================================
-- SUPABASE DATABASE SETUP
-- Run this SQL in your Supabase SQL Editor
-- (Project → SQL Editor → New Query → Paste → Run)
-- =====================================================

-- -----------------------------------------------
-- 1. CREATE THE profiles TABLE
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    name VARCHAR(255),
    faculty VARCHAR(255),
    headline VARCHAR(500),
    email VARCHAR(255),
    phone VARCHAR(20),
    bio TEXT,
    profile_image VARCHAR(500),
    linkedin_url VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------
-- 2. CREATE THE projects TABLE
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    technologies TEXT,
    project_link VARCHAR(500),
    project_image VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------
-- 3. CREATE THE skills TABLE
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    skill_name VARCHAR(100) NOT NULL,
    icon VARCHAR(100),
    category VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Note: If you already created the table, run these:
-- ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS icon VARCHAR(100);
-- ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS category VARCHAR(100);

-- -----------------------------------------------
-- 4. ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- -----------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills  ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------
-- 5. RLS POLICIES: profiles
-- -----------------------------------------------
-- Allow anyone to read profiles (for public view)
CREATE POLICY "Public profiles are viewable by everyone"
    ON public.profiles FOR SELECT
    USING (true);

-- Only owner can insert their own profile
CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Only owner can update their own profile
CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = user_id);

-- -----------------------------------------------
-- 6. RLS POLICIES: projects
-- -----------------------------------------------
-- Allow anyone to read projects (public portfolio view)
CREATE POLICY "Public projects are viewable by everyone"
    ON public.projects FOR SELECT
    USING (true);

-- Only owner can insert
CREATE POLICY "Users can insert their own projects"
    ON public.projects FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Only owner can update
CREATE POLICY "Users can update their own projects"
    ON public.projects FOR UPDATE
    USING (auth.uid() = user_id);

-- Only owner can delete
CREATE POLICY "Users can delete their own projects"
    ON public.projects FOR DELETE
    USING (auth.uid() = user_id);

-- -----------------------------------------------
-- 7. RLS POLICIES: skills
-- -----------------------------------------------
-- Allow anyone to read skills
CREATE POLICY "Public skills are viewable by everyone"
    ON public.skills FOR SELECT
    USING (true);

-- Only owner can insert
CREATE POLICY "Users can insert their own skills"
    ON public.skills FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Only owner can delete
CREATE POLICY "Users can delete their own skills"
    ON public.skills FOR DELETE
    USING (auth.uid() = user_id);

-- -----------------------------------------------
-- 8. FUNCTION: Auto-create profile on signup
-- -----------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, email)
    VALUES (NEW.id, NEW.email)
    ON CONFLICT (user_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop old trigger if exists, then re-create
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------
-- DONE! Your database is ready.
-- -----------------------------------------------
