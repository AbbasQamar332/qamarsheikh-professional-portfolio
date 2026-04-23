require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Demo mode in-memory data
let projects = [];
let contacts = [];

// Supabase optional client
let supabase = null;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
let useSupabase = false;

if (supabaseUrl && supabaseKey) {
  try {
    const { createClient } = require('@supabase/supabase-js');
    supabase = createClient(supabaseUrl, supabaseKey);
    useSupabase = true;
    console.log('✅ Supabase connected');
  } catch (e) {
    console.log('⚠️ Supabase config invalid, using demo mode');
  }
} else {
  console.log('ℹ️ No Supabase env vars, using demo mode (in-memory data)');
}

// Multer for temp file uploads
const upload = multer({ dest: 'uploads/' });

// Simple admin session
let adminSession = null;

// Default admin (email: admin@portfolio.com, pass: admin123)
const DEFAULT_ADMIN = { 
  email: 'admin@portfolio.com', 
  password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' // hash of 'admin123'
};

// Routes

// Public: Get projects
app.get('/api/projects', async (req, res) => {
  try {
    if (useSupabase && supabase) {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      res.json(data || []);
    } else {
      res.json(projects);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Public: Contact form
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (useSupabase && supabase) {
      const { data, error } = await supabase
        .from('contacts')
        .insert([{ name, email, message, created_at: new Date().toISOString() }]);
      if (error) throw error;
    } else {
      contacts.push({ name, email, message, created_at: new Date().toISOString() });
    }
    res.json({ success: true, message: 'Message sent!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin login (always works)
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = null;
    // Supabase admin check if available
    if (useSupabase && supabase) {
      const { data: admins } = await supabase.from('admins').select('*').eq('email', email).single();
      if (admins && bcrypt.compareSync(password, admins.password_hash)) {
        user = admins;
      }
    }
    // Fallback default (demo plain text for reliability)
    if (!user && email === 'admin@portfolio.com' && password === 'admin123') {
      user = { email, id: 'default' };
    }
    if (user) {
      adminSession = { email, token: 'admin-token-' + Date.now() };
      res.json({ success: true, token: adminSession.token });
    } else {
      res.status(401).json({ error: 'Invalid credentials. Use admin@portfolio.com / admin123' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Middleware to check admin
const checkAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (adminSession && adminSession.token === token) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Protected: CRUD Projects
app.post('/api/projects', checkAdmin, async (req, res) => {
  try {
    const project = { ...req.body, created_at: new Date().toISOString(), id: Date.now().toString() };
    if (useSupabase && supabase) {
      const { data, error } = await supabase.from('projects').insert([project]);
      if (error) throw error;
      res.json(data[0]);
    } else {
      projects.unshift(project);
      res.json(project);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/projects', checkAdmin, async (req, res) => {
  checkAdmin(req, res, async () => {
    if (useSupabase && supabase) {
      const { data, error } = await supabase.from('projects').select('*');
      if (error) return res.status(500).json({ error });
      res.json(data);
    } else {
      res.json(projects);
    }
  });
});

app.delete('/api/projects/:id', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (useSupabase && supabase) {
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) throw error;
    } else {
      projects = projects.filter(p => p.id !== id);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/projects/:id', checkAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    if (useSupabase && supabase) {
      const { data, error } = await supabase.from('projects').update(updateData).eq('id', id);
      if (error) throw error;
      res.json(data[0]);
    } else {
      const index = projects.findIndex(p => p.id === id);
      if (index > -1) {
        projects[index] = { ...projects[index], ...updateData };
        res.json(projects[index]);
      } else {
        res.status(404).json({ error: 'Project not found' });
      }
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get contacts (admin)
app.get('/api/contacts', checkAdmin, async (req, res) => {
  try {
    if (useSupabase && supabase) {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      res.json(data);
    } else {
      res.json(contacts);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// File uploads (demo: return dummy URL)
app.post('/api/upload-profile', checkAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    fs.unlinkSync(req.file.path); // cleanup
    const dummyUrl = `https://via.placeholder.com/200?text=Profile`;
    localStorage.setItem = dummyUrl; // Frontend script uses localStorage
    res.json({ url: dummyUrl, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/upload-cv', checkAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    fs.unlinkSync(req.file.path);
    const dummyUrl = `https://via.placeholder.com/210x297?text=CV.pdf`;
    res.json({ url: dummyUrl, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Logout
app.post('/api/logout', (req, res) => {
  adminSession = null;
  res.json({ success: true });
});

// Health check & seed demo data
app.get('/', (req, res) => {
  if (projects.length === 0) {
    projects = [
      { id: '1', title: 'Personal Portfolio Website', description: 'Full-stack responsive portfolio with Node, Supabase.', link: '#', image_url: 'https://via.placeholder.com/350x200/1a1a2e/00d4ff?text=Portfolio', created_at: new Date().toISOString() },
      { id: '2', title: 'Business Websites', description: 'Custom business sites for clients.', link: '#', image_url: 'https://via.placeholder.com/350x200/2e1a2e/cc0099?text=Business', created_at: new Date().toISOString() },
      { id: '3', title: 'Basic Web Dev Projects', description: 'Learning projects.', link: '#', image_url: 'https://via.placeholder.com/350x200/16213e/99cc00?text=WebDev', created_at: new Date().toISOString() }
    ];
    console.log('✅ Seeded demo projects');
  }
  res.json({ status: 'Portfolio Backend Running (Demo Mode)', port: PORT, projects_count: projects.length, admin_login: 'admin@portfolio.com/admin123' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Admin login: admin@portfolio.com / admin123 (works always)');
});

