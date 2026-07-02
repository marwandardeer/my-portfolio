/* ============================================================
   config.js — App Constants
   الإعدادات والمفاتيح
   ============================================================ */

export const SUPABASE_URL = 'https://cjfacrevvyieccmrwgvn.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNqZmFjcmV2dnlpZWNjbXJ3Z3ZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3MzgwOTQsImV4cCI6MjA5ODMxNDA5NH0.hcZnzXLbCJiodkQslAx43DgXnPiSE8EmGyhvRaCDT_c';
export const ADMIN_EMAIL = 'marwan1168@gmail.com';

// Typing animation phrases — edit to customize
export const TYPING_PHRASES = [
    'Business Information System Student',
    'Data Analyst( i lying )',
    'good AI user',
    'quick learner',
];

// Skill category definitions — skills matching keywords go into that category
export const SKILL_CATEGORIES = [
    {
        name: 'Finance & Accounting',
        icon: 'ph-chart-line-up',
        keywords: ['finance', 'accounting', 'excel', 'financial', 'budget', 'tax', 'audit', 'cost', 'managerial', 'economic'],
    },
    {
        name: 'Data & Analytics',
        icon: 'ph-chart-bar',
        keywords: ['power bi', 'powerbi', 'data', 'analytics', 'tableau', 'sql', 'statistics', 'analysis', 'reporting'],
    },
    {
        name: 'Technology',
        icon: 'ph-code',
        keywords: ['python', 'html', 'css', 'javascript', 'js', 'programming', 'coding', 'software', 'web', 'database'],
    },
    {
        name: 'Business & Management',
        icon: 'ph-briefcase',
        keywords: ['management', 'marketing', 'strategy', 'leadership', 'business', 'project', 'communication', 'teamwork', 'presentation'],
    },
    {
        name: 'Tools & Software',
        icon: 'ph-wrench',
        keywords: ['microsoft', 'word', 'powerpoint', 'office', 'google', 'sheets', 'erp', 'sap', 'quickbooks'],
    },
];
