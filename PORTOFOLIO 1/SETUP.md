# Portfolio Site — Setup Guide

## Prerequisites
- Node.js & npm (or a local server like Live Server in VS Code)
- Supabase project (free tier works fine)

---

## Step 1: Supabase Database

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Open your project → **SQL Editor** → **New Query**
3. Copy the entire contents of **`schema.sql`** and paste it
4. Click **Run** — this creates all tables, RLS policies, and sample data

---

## Step 2: Environment Variables

The project reads Supabase credentials from **`js/config.js`**.

Open `js/config.js` and update these two lines:
```javascript
export const SUPABASE_URL    = 'https://YOUR_PROJECT_REF.supabase.co';
export const SUPABASE_ANON_KEY = 'your-anon-key-here';
export const ADMIN_EMAIL     = 'your@email.com';
```

Find these values in Supabase: **Project Settings → API**

---

## Step 3: Enable Supabase Connection

In `js/supabase-client.js`, line ~53, change:
```javascript
// FROM (disconnected):
if (false && window.supabase && typeof window.supabase.createClient === 'function') {

// TO (connected):
if (window.supabase && typeof window.supabase.createClient === 'function') {
```

---

## Step 4: Run Locally

Simply open `index.html` in your browser (using VS Code Live Server or any local HTTP server).

Or deploy to Vercel:
1. Push to GitHub
2. Import the repo in Vercel
3. No build step needed — it's a static site

---

## Admin Access

1. Create a user in Supabase: **Authentication → Users → Add User**
2. Use email: `marwan1168@gmail.com` (or whatever is set in `ADMIN_EMAIL`)
3. On the portfolio site, go to `yoursite.com/#admin`
4. Login with your credentials
5. The Admin Dashboard will open

---

## File Structure

```
PORTOFOLIO 1/
├── index.html              # Main HTML (single page)
├── styles.css              # Global styles (imported by HTML)
├── schema.sql              # ✅ UNIFIED database schema (run this in Supabase)
├── .env.example            # Environment variables template
├── css/
│   ├── variables.css       # CSS custom properties / design tokens
│   ├── base.css            # Reset + base element styles
│   ├── animations.css      # Keyframe animations
│   ├── components.css      # Reusable UI components
│   ├── layout.css          # Section layouts
│   └── responsive.css      # Media queries
└── js/
    ├── config.js           # ⚙️ Supabase keys + constants (edit this!)
    ├── supabase-client.js  # DB connection + API helpers + Mock data
    ├── main.js             # App bootstrap / entry point
    ├── render.js           # DOM rendering functions
    ├── admin.js            # Admin CRUD handlers
    ├── animations.js       # Scroll reveal, typing effect, navbar
    ├── dark-mode.js        # Theme toggle
    └── utils.js            # Toast, modal, validation helpers
```

---

## Troubleshooting

| Problem | Solution |
|---|---|
| Blank page / nothing loads | Check browser console for errors |
| Data not showing | Make sure Supabase is connected (see Step 3) |
| Admin banner showing to everyone | Fixed — it now only shows on admin login |
| Skills/Projects not rendering | Check `schema.sql` was run successfully |
| Login not working | Verify `ADMIN_EMAIL` in `js/config.js` matches your Supabase user |
