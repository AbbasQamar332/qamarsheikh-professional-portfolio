# Qamar Abbas Professional Portfolio

## Quick Start

1. **Supabase Setup** (required):
   - Create free account at [supabase.com](https://supabase.com)
   - Create new project
   - Copy Project URL and anon/public key to `.env`
   - Run SQL to create tables:
     ```sql
     CREATE TABLE projects (
       id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
       title TEXT NOT NULL,
       description TEXT,
       link TEXT,
       image_url TEXT,
       created_at TIMESTAMP DEFAULT NOW()
     );

     CREATE TABLE contacts (
       id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
       name TEXT NOT NULL,
       email TEXT NOT NULL,
       message TEXT NOT NULL,
       created_at TIMESTAMP DEFAULT NOW()
     );

     CREATE TABLE admins (
       id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
       email TEXT UNIQUE NOT NULL,
       password_hash TEXT NOT NULL
     );

     -- Default admin (password: admin123 - CHANGE!)
     INSERT INTO admins (email, password_hash) VALUES ('admin@portfolio.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');
     ```
   - Create storage buckets: `profile-images` (public), `cvs` (public)
     - Set policies for public read

2. **Backend** (from pro/ dir):
   ```
   cd qamar/backend
   copy .env.example .env
   # Edit .env: add SUPABASE_URL, SUPABASE_ANON_KEY
   npm install
   npm start
   ```
   Visit http://localhost:3000 to check (auto-seeds projects if empty).
   Backend runs on http://localhost:3000

3. **Frontend**:
   Open `qamar/frontend/index.html` in browser

4. **Admin**:
   - Open `frontend/admin.html`
- Login: admin@portfolio.com / admin123 **(works even without Supabase!)**

## Features
- Responsive dark portfolio
- Contact form (saves to DB)
- Admin CRUD projects/contacts/files
- Profile/CV upload to Supabase storage

## Default Projects Data (add via admin)
Title: Personal Portfolio Website, etc.

Enjoy your portfolio!

