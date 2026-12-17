import { siteRootPrefix } from '../utils/auth';

export function Footer({ full = false }) {
  const root = siteRootPrefix();

  if (!full) {
    return (
      <footer className="site-footer">
        <div className="container">
          <div className="footer-bottom">
            &copy; 2026 WheelHouse. A university front-end engineering group project.
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a href={`${root}index.html`} className="nav-logo" style={{ color: '#fff' }}>
              <span className="wheel-icon" style={{ borderColor: '#fff' }} />
              WheelHouse
            </a>
            <p style={{ marginTop: '1rem', maxWidth: '320px' }}>
              Motorcycle rentals for every kind of ride &mdash; by the hour, by the day, by the city.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><a href={`${root}pages/browse.html`}>Browse bikes</a></li>
              <li><a href={`${root}index.html#how-it-works`}>How it works</a></li>
            </ul>
          </div>
          <div>
            <h4>Account</h4>
            <ul>
              <li><a href={`${root}pages/login.html`}>Log in</a></li>
              <li><a href={`${root}pages/signup.html`}>Sign up</a></li>
              <li><a href={`${root}pages/dashboard.html`}>Dashboard</a></li>
            </ul>
          </div>
          <div>
            <h4>Team</h4>
            <ul>
              <li><a href="#">About this project</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          &copy; 2026 WheelHouse. A university front-end engineering group project.
        </div>
      </div>
    </footer>
  );
}
