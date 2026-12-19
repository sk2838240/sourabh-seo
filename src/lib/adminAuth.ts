const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'SourabhSEO@2026';
const ADMIN_SESSION_KEY = 'sourabh_seo_admin_session_v1';

export function isAdminAuthenticated(): boolean {
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY) === 'active';
  } catch {
    return false;
  }
}

export function adminLogin(username: string, password: string): boolean {
  if (username.trim() !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    return false;
  }
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, 'active');
  } catch {
    // ignore storage errors
  }
  return true;
}

export function adminLogout(): void {
  try {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}