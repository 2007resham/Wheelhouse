import { getStoredUser } from '../services/api';

export function initialsFor(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

// Pages live either at /index.html (or /) or one level down in /pages/,
// so nav links need a prefix that resolves correctly from either location.
export function siteRootPrefix() {
  return window.location.pathname.includes('/pages/') ? '../' : '';
}

// Guard for pages that require an authenticated session; bounces guests to login.
export function requireLoggedIn() {
  const user = getStoredUser();
  if (!user) {
    window.location.href = `login.html?redirect=${encodeURIComponent(window.location.pathname.split('/').pop())}`;
    return null;
  }
  return user;
}

// Guard for admin-only pages; bounces guests to login and non-admins to dashboard.
export function requireAdmin() {
  const user = requireLoggedIn();
  if (user && user.role !== 'admin') {
    window.location.href = 'dashboard.html';
    return null;
  }
  return user;
}
