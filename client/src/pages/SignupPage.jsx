import { useEffect, useState } from 'react';
import { api, getStoredUser, saveSessionAsync } from '../services/api';
import { useSplash } from '../utils/splash';
import { Navbar } from '../components/Navbar';
import { WheelLoader } from '../components/WheelLoader';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignupPage() {
  useSplash();

  const [existingUser] = useState(() => getStoredUser());
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (existingUser) {
      window.location.href = 'dashboard.html';
    }
  }, [existingUser]);

  if (existingUser) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const emailValid = EMAIL_RE.test(trimmedEmail);
    const passwordValid = password.length >= 6;
    const confirmValid = passwordValid && password === confirmPassword;

    const nextErrors = {
      name: trimmedName ? '' : 'Enter your full name.',
      email: emailValid ? '' : 'Enter a valid email address.',
      password: passwordValid ? '' : 'Password must be at least 6 characters.',
      confirmPassword: confirmValid ? '' : 'Passwords do not match.',
    };
    setFieldErrors(nextErrors);

    if (
      nextErrors.name ||
      nextErrors.email ||
      nextErrors.password ||
      nextErrors.confirmPassword
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const { token, user } = await api.post('/auth/signup', {
        name: trimmedName,
        email: trimmedEmail,
        password,
      });
      await saveSessionAsync(token, user, true);
      window.location.href = 'dashboard.html';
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
              <h1>Create your account</h1>
              <p>Sign up to start booking bikes across the city.</p>

              <div
                className={`form-error-banner${formError ? ' visible' : ''}`}
                id="form-error"
              >
                {formError}
              </div>

              <form id="signup-form" noValidate onSubmit={handleSubmit}>
                <div
                  className={`field${fieldErrors.name ? ' has-error' : ''}`}
                  id="field-name"
                >
                  <label htmlFor="name">Full name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <div className="error-text">
                    {fieldErrors.name || 'Enter your full name.'}
                  </div>
                </div>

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
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <div className="error-text">
                    {fieldErrors.password || 'Password must be at least 6 characters.'}
                  </div>
                </div>

                <div
                  className={`field${fieldErrors.confirmPassword ? ' has-error' : ''}`}
                  id="field-confirm-password"
                >
                  <label htmlFor="confirm-password">Confirm password</label>
                  <input
                    type="password"
                    id="confirm-password"
                    name="confirm-password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <div className="error-text">
                    {fieldErrors.confirmPassword || 'Passwords do not match.'}
                  </div>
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
                      Creating account...
                    </>
                  ) : (
                    'Create account'
                  )}
                </button>
              </form>

              <p className="auth-switch">
                Already have an account? <a href="login.html">Log in</a>
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
