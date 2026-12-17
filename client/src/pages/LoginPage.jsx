import { useEffect, useState } from 'react';
import { api, getStoredUser, saveSessionAsync } from '../services/api';
import { useSplash } from '../utils/splash';
import { Navbar } from '../components/Navbar';
import { WheelLoader } from '../components/WheelLoader';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getRedirectTarget() {
  const params = new URLSearchParams(window.location.search);
  return params.get('redirect') || 'dashboard.html';
}

export function LoginPage() {
  useSplash();

  const [existingUser] = useState(() => getStoredUser());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (existingUser) {
      window.location.href = 'dashboard.html';
    }
  }, [existingUser]);

  if (existingUser) return null;

  function handleForgotPassword(e) {
    e.preventDefault();
    setFormError(
      "Password reset isn't available in this demo yet — try the demo account instead (demo@wheelhouse.app / password123)."
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    const trimmedEmail = email.trim();
    const emailValid = EMAIL_RE.test(trimmedEmail);
    const nextErrors = {
      email: emailValid ? '' : 'Enter a valid email address.',
      password: password ? '' : 'Password is required.',
    };
    setFieldErrors(nextErrors);

    if (nextErrors.email || nextErrors.password) return;

    setSubmitting(true);
    try {
      const { token, user } = await api.post('/auth/login', {
        email: trimmedEmail,
        password,
      });
      // Wait until the session write resolves before redirecting.
      await saveSessionAsync(token, user, rememberMe);
      window.location.href = getRedirectTarget();
    } catch (err) {
      setFormError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="auth-page">
        <div className="container auth-container">
          <div className="card auth-card">
            <div className="card-body">
              <h1>Welcome back</h1>
              <p>Log in to book a bike and manage your rentals.</p>

              <div
                className={`form-error-banner${formError ? ' visible' : ''}`}
                id="form-error"
              >
                {formError}
              </div>

              <form id="login-form" noValidate onSubmit={handleSubmit}>
                <div
                  className={`field${fieldErrors.email ? ' has-error' : ''}`}
                  id="field-email"
                >
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <div className="error-text">
                    {fieldErrors.email || 'Enter a valid email address.'}
                  </div>
                </div>

                <div
                  className={`field${fieldErrors.password ? ' has-error' : ''}`}
                  id="field-password"
                >
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <div className="error-text">
                    {fieldErrors.password || 'Password is required.'}
                  </div>
                </div>

                <div className="flex-between mb-lg">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      id="remember-me"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    Remember me
                  </label>
                  <a href="#" id="forgot-password-link" onClick={handleForgotPassword}>
                    Forgot password?
                  </a>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block"
                  id="submit-btn"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <WheelLoader size="sm" />
                      Logging in...
                    </>
                  ) : (
                    'Log in'
                  )}
                </button>
              </form>

              <p className="auth-switch">
                Don&apos;t have an account? <a href="signup.html">Sign up</a>
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
