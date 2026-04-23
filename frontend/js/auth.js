// =====================
// REGISTER
// =====================
async function registerUser() {
  const name     = document.getElementById('name').value.trim();
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const role     = document.getElementById('role').value;

  if (!name || !email || !password) {
    showError('Please fill in all fields!');
    return;
  }

  try {
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ name, email, password, role })
    });
    const data = await res.json();
    if (res.ok) {
      showSuccess('Account created! Redirecting to login...');
      setTimeout(() => window.location.href = 'login-client.html', 2000);
    } else {
      showError(data.message || 'Registration failed!');
    }
  } catch (err) {
    showError('Cannot connect to server. Make sure backend is running!');
  }
}

// =====================
// LOGIN
// =====================
async function loginUser() {
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!email || !password) {
    showError('Please fill in all fields!');
    return;
  }

  try {
    const res = await fetch('http://localhost:5000/api/auth/login', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user',  JSON.stringify(data.user));
      const currentEmail = localStorage.getItem('loggedEmail');
      if (currentEmail !== data.user.email) {
        localStorage.removeItem('userProfile');
        localStorage.setItem('loggedEmail', data.user.email);
      }
      showSuccess('Login successful! Redirecting...');
      setTimeout(() => {
        if (data.user.role === 'trainer') {
          window.location.href = 'pages/dashboard-trainer.html';
        } else if (data.user.role === 'admin') {
          window.location.href = 'pages/admin.html';
        } else {
          window.location.href = 'pages/dashboard-client.html';
        }
      }, 1500);
    } else {
      showError(data.message || 'Login failed!');
    }
  } catch (err) {
    showError('Cannot connect to server. Make sure backend is running!');
  }
}

// =====================
// LOGOUT
// =====================
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('userProfile');
  localStorage.removeItem('loggedEmail');
  window.location.href = '../login-client.html';
}

// =====================
// CHECK AUTH
// =====================
function checkAuth() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = '../login-client.html';
    return null;
  }
  return JSON.parse(localStorage.getItem('user'));
}

// =====================
// SHOW MESSAGES
// =====================
function showError(msg) {
  const el = document.getElementById('error-msg');
  if (el) {
    el.textContent   = msg;
    el.style.display = 'block';
  }
  const s = document.getElementById('success-msg');
  if (s) s.style.display = 'none';
}

function showSuccess(msg) {
  const el = document.getElementById('success-msg');
  if (el) {
    el.textContent   = msg;
    el.style.display = 'block';
  }
  const e = document.getElementById('error-msg');
  if (e) e.style.display = 'none';
}