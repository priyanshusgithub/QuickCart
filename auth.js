// Authentication functions

function showRegister() {
  document.getElementById('login-form').parentElement.style.display = 'none';
  document.getElementById('register-card').style.display = 'block';
}

function showLogin() {
  document.getElementById('register-card').style.display = 'none';
  document.getElementById('login-form').parentElement.style.display = 'block';
}

function handleLogin(event) {
  event.preventDefault();
  
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  
  // Get users from localStorage
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    // Save current user
    localStorage.setItem('currentUser', JSON.stringify({
      name: user.name,
      email: user.email,
      phone: user.phone
    }));
    
    alert('Login successful! Welcome back, ' + user.name);
    window.location.href = 'index.html';
  } else {
    alert('Invalid email or password!');
  }
}

function handleRegister(event) {
  event.preventDefault();
  
  const name = document.getElementById('reg-name').value;
  const email = document.getElementById('reg-email').value;
  const phone = document.getElementById('reg-phone').value;
  const password = document.getElementById('reg-password').value;
  const confirmPassword = document.getElementById('reg-confirm-password').value;
  
  // Validation
  if (password !== confirmPassword) {
    alert('Passwords do not match!');
    return;
  }
  
  // Get existing users
  const users = JSON.parse(localStorage.getItem('users')) || [];
  
  // Check if email already exists
  if (users.find(u => u.email === email)) {
    alert('Email already registered!');
    return;
  }
  
  // Add new user
  users.push({ name, email, phone, password });
  localStorage.setItem('users', JSON.stringify(users));
  
  alert('Registration successful! Please login.');
  showLogin();
  
  // Clear form
  document.getElementById('register-form').reset();
}

function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('currentUser');
    alert('Logged out successfully!');
    window.location.href = 'index.html';
  }
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('currentUser'));
}

function isLoggedIn() {
  return getCurrentUser() !== null;
}

// Update navigation based on login status
document.addEventListener('DOMContentLoaded', function() {
  const userNavLink = document.getElementById('user-nav-link');
  if (userNavLink) {
    if (isLoggedIn()) {
      const user = getCurrentUser();
      userNavLink.textContent = user.name;
      userNavLink.href = 'orders.html';
    } else {
      userNavLink.textContent = 'Login';
      userNavLink.href = 'login.html';
    }
  }
});