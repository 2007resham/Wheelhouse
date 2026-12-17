import { useState } from 'react';
import { clearSession, getStoredUser } from '../services/api';
import { initialsFor, siteRootPrefix } from '../utils/auth';

export function Navbar({ showHowItWorks = false, user: controlledUser }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const user = controlledUser !== undefined ? controlledUser : getStoredUser();
  const root = siteRootPrefix();

  function handleLogout() {
    clearSession();
    window.location.href = `${root}index.html`;
  }

  return (
    <header className="navbar">
      <div className="container">
        <a href={`${root}index.html`} className="nav-logo">
          <span className="wheel-icon" />
          WheelHouse
        </a>
        <nav className={`nav-links${menuOpen ? ' open' : ''}`}>
          <a href={`${root}index.html`} onClick={() => setMenuOpen(false)}>Home</a>
          <a href={`${root}pages/browse.html`} onClick={() => setMenuOpen(false)}>Browse Bikes</a>
          {showHowItWorks && (
            <a href={`${root}index.html#how-it-works`} onClick={() => setMenuOpen(false)}>
              How it works
            </a>
          )}
        </nav>
        <div className="nav-actions" id="nav-auth-slot">
          {!user ? (
            <>
              <a href={`${root}pages/login.html`} className="btn btn-outline">Log in</a>
              <a href={`${root}pages/signup.html`} className="btn btn-primary">Sign up</a>
            </>
          ) : (
            <>
              {user.role === 'admin' && (
                <a href={`${root}pages/admin.html`} className="btn btn-outline">Admin</a>
              )}
              <a href={`${root}pages/dashboard.html`} className="nav-user-chip">
                <span className="nav-avatar">{initialsFor(user.name)}</span>
                <span>{user.name.split(' ')[0]}</span>
              </a>
              <button type="button" className="btn btn-outline" id="logout-btn" onClick={handleLogout}>
                Log out
              </button>
            </>
          )}
        </div>
        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
