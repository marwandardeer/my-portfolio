-- =====================================================
-- POPULATE SAMPLE DATA FOR MARWAN'S PORTFOLIO
-- Run this in your Supabase SQL Editor
-- (Project -> SQL Editor -> New Query -> Paste -> Run)
-- =====================================================

-- -----------------------------------------------------
-- 0. Add missing columns to skills table if they do not exist
-- -----------------------------------------------------
ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS icon VARCHAR(100);
ALTER TABLE public.skills ADD COLUMN IF NOT EXISTS category VARCHAR(100);


-- -----------------------------------------------------
-- 1. Insert Profile (Make sure to replace USER_ID with your actual Supabase auth user ID)
-- -----------------------------------------------------
-- Note: Replace '00000000-0000-0000-0000-000000000000' with your actual user UID if needed,
-- or edit this via the Admin Panel once logged in.
INSERT INTO public.profiles (
    user_id, name, faculty, headline, email, phone, bio, profile_image, linkedin_url
) VALUES (
    (SELECT id FROM auth.users LIMIT 1), -- fallback to first user
    'Marwan',
    'Faculty of Computers and Information - Assiut University',
    'Information Systems Student & Web Developer',
    'marwan1168@gmail.com',
    '+201028638303',
    'A dedicated Information Systems student at Assiut University. Highly interested in database management, systems analysis, and full-stack development. Passionate about solving business challenges through technology and data-driven solutions.',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400&h=400',
    'https://www.linkedin.com/in/marwan'
) ON CONFLICT (user_id) DO UPDATE SET
    name = EXCLUDED.name,
    faculty = EXCLUDED.faculty,
    headline = EXCLUDED.headline,
    email = EXCLUDED.email,
    phone = EXCLUDED.phone,
    bio = EXCLUDED.bio,
    profile_image = EXCLUDED.profile_image,
    linkedin_url = EXCLUDED.linkedin_url;


-- -----------------------------------------------------
-- 2. Insert Skills (Information Systems & Tech focus)
-- -----------------------------------------------------
INSERT INTO public.skills (user_id, skill_name, icon, category) VALUES
-- Tech Skills
((SELECT id FROM auth.users LIMIT 1), 'JavaScript (ES6+)', 'ph-code', 'Technology'),
((SELECT id FROM auth.users LIMIT 1), 'HTML5 & CSS3', 'ph-browsers', 'Technology'),
((SELECT id FROM auth.users LIMIT 1), 'React.js', 'ph-atom', 'Technology'),
((SELECT id FROM auth.users LIMIT 1), 'Python', 'ph-file-py', 'Technology'),
-- Data & Analytics Skills
((SELECT id FROM auth.users LIMIT 1), 'PostgreSQL / SQL', 'ph-database', 'Data & Analytics'),
((SELECT id FROM auth.users LIMIT 1), 'Power BI', 'ph-chart-bar', 'Data & Analytics'),
((SELECT id FROM auth.users LIMIT 1), 'Data Visualization', 'ph-presentation-chart', 'Data & Analytics'),
-- Business & Management
((SELECT id FROM auth.users LIMIT 1), 'Systems Analysis', 'ph-git-fork', 'Business & Management'),
((SELECT id FROM auth.users LIMIT 1), 'Database Design', 'ph-layout', 'Business & Management'),
-- Tools & Software
((SELECT id FROM auth.users LIMIT 1), 'Git & GitHub', 'ph-github-logo', 'Tools & Software'),
((SELECT id FROM auth.users LIMIT 1), 'Microsoft Excel', 'ph-microsoft-excel-logo', 'Tools & Software');


-- -----------------------------------------------------
-- Also add missing columns to projects table that the JS code uses
-- (The original schema used 'project_image', 'technologies', 'project_link' 
--  but the JS code reads 'image_url', 'tech_tags', 'live_url', 'code_url')
-- -----------------------------------------------------
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS image_url VARCHAR(500);
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS tech_tags TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS live_url VARCHAR(500);
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS code_url VARCHAR(500);


-- -----------------------------------------------------
-- 3. Insert Projects
-- -----------------------------------------------------
INSERT INTO public.projects (
    user_id, title, description, tech_tags, live_url, code_url, image_url
) VALUES 
(
    (SELECT id FROM auth.users LIMIT 1),
    'Assiut University Portal Upgrade',
    'A prototype modernization of the university enrollment portal. Enhances student management UX and optimizes database querying times.',
    'HTML5, CSS3, JavaScript, PostgreSQL',
    '',
    'https://github.com/marwan/assiut-portal',
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=800'
),
(
    (SELECT id FROM auth.users LIMIT 1),
    'Hospital Resource Allocation Engine',
    'A backend scheduling algorithm using Python and SQL to optimally distribute emergency staff and room availability during peak hours.',
    'Python, SQL, Matplotlib',
    '',
    'https://github.com/marwan/hospital-scheduler',
    'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800'
),
(
    (SELECT id FROM auth.users LIMIT 1),
    'E-Commerce Sales Insights Dashboard',
    'A Power BI interactive report analyzing monthly sales data, customer demographics, and product revenue trends.',
    'Power BI, Excel, Data Modeling',
    '',
    'https://github.com/marwan/sales-dashboard',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800'
);
