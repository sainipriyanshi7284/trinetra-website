/**
 * TRINETRA — Mock Authentication Module
 * Swap localStorage for real API calls when backend is ready.
 */

const AUTH_KEY   = 'trinetra_session';
const USERS_KEY  = 'trinetra_users';

// ── Seed mock users ──────────────────────────────────────
const MOCK_USERS = [
  {
    id:       'usr_demo',
    name:     'Demo User',
    email:    'demo@trinetra.io',
    password: 'demo1234',
    role:     'admin',
    org:      'TRINETRA Security',
    avatar:   'D',
  },
  {
    id:       'usr_admin',
    name:     'Priyanshi Saini',
    email:    'admin@trinetra.io',
    password: 'admin123',
    role:     'admin',
    org:      'TRINETRA HQ',
    avatar:   'P',
  },
];

function _getStoredUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [...MOCK_USERS];
  } catch { return [...MOCK_USERS]; }
}

function _saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function _getSession() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function _saveSession(user) {
  const session = {
    userId:    user.id,
    name:      user.name,
    email:     user.email,
    role:      user.role,
    org:       user.org,
    avatar:    user.avatar,
    loginTime: Date.now(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24h
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  return session;
}

// ── Public API ───────────────────────────────────────────

/**
 * Authenticate with email + password.
 * @returns {{ ok: boolean, session?: object, error?: string }}
 */
function authLogin(email, password) {
  const users = _getStoredUsers();
  const user  = users.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!user) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  const session = _saveSession(user);
  return { ok: true, session };
}

/**
 * Register a new user.
 * @returns {{ ok: boolean, session?: object, error?: string }}
 */
function authSignup(name, email, password) {
  const users = _getStoredUsers();
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, error: 'An account with this email already exists.' };
  }
  const user = {
    id:       'usr_' + Math.random().toString(36).slice(2, 10),
    name,
    email,
    password,
    role:     'user',
    org:      'My Organization',
    avatar:   name.charAt(0).toUpperCase(),
  };
  users.push(user);
  _saveUsers(users);
  const session = _saveSession(user);
  return { ok: true, session };
}

/**
 * Get current session (null if not logged in or expired).
 */
function authGetSession() {
  const session = _getSession();
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    localStorage.removeItem(AUTH_KEY);
    return null;
  }
  return session;
}

/**
 * Log out and clear session.
 */
function authLogout() {
  localStorage.removeItem(AUTH_KEY);
}

/**
 * Guard: redirect to login if not authenticated.
 * Call at top of dashboard pages.
 */
function requireAuth() {
  const session = authGetSession();
  if (!session) {
    window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.href);
    return null;
  }
  return session;
}

/**
 * Guard: redirect to dashboard if already logged in.
 * Call at top of login/signup pages.
 */
function redirectIfAuthed() {
  const session = authGetSession();
  if (session) {
    window.location.href = 'dashboard.html';
  }
}
