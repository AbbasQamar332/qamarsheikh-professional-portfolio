// Frontend Script for Portfolio & Admin
// API Base URL
const API_BASE = 'http://localhost:3000/api';

// Smooth scrolling & nav
document.addEventListener('DOMContentLoaded', () => {
  // Nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      target.scrollIntoView({ behavior: 'smooth' });
      setActiveNav(link);
    });
  });

  // Scroll animations
  window.addEventListener('scroll', () => {
    document.querySelectorAll('section').forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        section.classList.add('animate');
      }
    });
    updateHeaderOnScroll();
  });

  // Load projects
  if (document.getElementById('projectsGrid')) loadProjects();

  // Contact form
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', handleContactSubmit);
  }

  // Admin init (if on admin page)
  if (window.adminInit) window.adminInit();

  // Update profile/CV URLs from localStorage (set by admin)
  updateProfileAssets();
});

function setActiveNav(activeLink) {
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  activeLink.classList.add('active');
}

function updateHeaderOnScroll() {
  const header = document.querySelector('header');
  if (window.scrollY > 100) {
    header.style.background = 'rgba(18,18,30,0.98)';
  } else {
    header.style.background = 'rgba(18,18,30,0.95)';
  }
}

// Load Projects
async function loadProjects() {
  try {
    const res = await fetch(`${API_BASE}/projects`);
    const projects = await res.json();
    
    const grid = document.getElementById('projectsGrid');
    grid.innerHTML = projects.map(p => `
      <div class="project-card">
        <img src="${p.image_url || 'https://via.placeholder.com/350x200/1a1a2e/00d4ff?text=Project'}" alt="${p.title}" class="project-image">
        <div class="project-content">
          <h3>${p.title}</h3>
          <p>${p.description || 'No description'}</p>
          ${p.link ? `<a href="${p.link}" class="btn" target="_blank" style="margin-top:1rem;">View Project</a>` : ''}
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading projects:', error);
    document.getElementById('projectsGrid').innerHTML = '<p style="text-align:center;color:#b0b0b0;">Projects coming soon...</p>';
  }
}

// Contact Form
async function handleContactSubmit(e) {
  e.preventDefault();
  const formData = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    message: document.getElementById('message').value
  };

  try {
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    if (data.success) {
      alert('Message sent successfully!');
      e.target.reset();
    } else {
      alert('Error: ' + data.error);
    }
  } catch (error) {
    alert('Error sending message. Is backend running?');
  }
}

// Update Profile/CV from localStorage (updated by admin)
function updateProfileAssets() {
  const profileImg = localStorage.getItem('profileUrl');
  const cvUrl = localStorage.getItem('cvUrl');
  
  if (profileImg && document.getElementById('profileImg')) {
    document.getElementById('profileImg').src = profileImg;
  }
  if (cvUrl && document.getElementById('cvDownload')) {
    document.getElementById('cvDownload').href = cvUrl;
  }
}

// ADMIN FUNCTIONS (global for both pages)
window.adminInit = async function() {
  const loginSection = document.getElementById('loginSection');
  const dashboard = document.getElementById('dashboard');
  const token = localStorage.getItem('adminToken');

  if (token) {
    // Check valid token
    try {
      // Simple check - prod: validate with backend
      loginSection.style.display = 'none';
      dashboard.style.display = 'block';
      loadAdminData(token);
    } catch {
      localStorage.removeItem('adminToken');
    }
  }
};

async function adminLogin(email, password) {
  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem('adminToken', data.token);
      document.getElementById('loginSection').style.display = 'none';
      document.getElementById('dashboard').style.display = 'block';
      loadAdminData(data.token);
    } else {
      alert('Login failed: ' + data.error);
    }
  } catch (error) {
    alert('Backend not running?');
  }
}

async function loadAdminData(token) {
  // Load projects
  const projRes = await fetch(`${API_BASE}/projects`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const projects = await projRes.json();
  document.getElementById('projectsList').innerHTML = projects.map(p => `
    <div style="background:rgba(255,255,255,0.05);padding:1rem;margin:1rem 0;border-radius:10px;">
      <h4>${p.title}</h4>
      <p>${p.description}</p>
      <button onclick="deleteProject('${p.id}', '${token}')">Delete</button>
    </div>
  `).join('');

  // Load contacts
  const contactsRes = await fetch(`${API_BASE}/contacts`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const contacts = await contactsRes.json();
  const tbody = document.getElementById('contactsTable');
  tbody.innerHTML = contacts.map(c => `
    <tr>
      <td>${c.name}</td>
      <td>${c.email}</td>
      <td>${c.message}</td>
      <td>${new Date(c.created_at).toLocaleDateString()}</td>
    </tr>
  `).join('');
}

// Event listeners for admin forms (attach after load)
function attachAdminListeners(token) {
  // Login
  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('adminEmail').value;
    const pass = document.getElementById('adminPassword').value;
    adminLogin(email, pass);
  });

  // Project form
  document.getElementById('projectForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = {
      title: document.getElementById('projTitle').value,
      description: document.getElementById('projDesc').value,
      link: document.getElementById('projLink').value,
      image_url: document.getElementById('projImage').value
    };
    await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formData)
    });
    loadAdminData(token);
    e.target.reset();
  });

  // Upload form
  document.getElementById('uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const profileFile = document.getElementById('profileFile').files[0];
    const cvFile = document.getElementById('cvFile').files[0];

    if (profileFile) {
      const formData = new FormData();
      formData.append('file', profileFile);
      const res = await fetch(`${API_BASE}/upload-profile`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('profileUrl', data.url);
        updateProfileAssets();
      }
    }

    if (cvFile) {
      const formData = new FormData();
      formData.append('file', cvFile);
      const res = await fetch(`${API_BASE}/upload-cv`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('cvUrl', data.url);
        updateProfileAssets();
      }
    }

    document.getElementById('uploadStatus').textContent = 'Upload successful! Refresh portfolio.';
  });

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('adminToken');
    location.reload();
  });
}

window.deleteProject = async (id, token) => {
  if (confirm('Delete project?')) {
    await fetch(`${API_BASE}/projects/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    loadAdminData(token);
  }
};

// Login form listener (always attach)
if (document.getElementById('loginForm')) {
  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('adminEmail').value;
    const pass = document.getElementById('adminPassword').value;
    adminLogin(email, pass);
  });
}

// Other admin listeners after login success (attach after dashboard shows)
if (document.getElementById('dashboard')) {
  const token = localStorage.getItem('adminToken');
  if (token) attachAdminListeners(token);
}
