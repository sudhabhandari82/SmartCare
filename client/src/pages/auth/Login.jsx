import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Eye,
  EyeOff,
  Info,
  LogIn,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import { validateLoginForm } from '../../utils/authValidation';
import '../../styles/auth.css';

const INITIAL_LOGIN_FORM = {
  email: '',
  password: '',
  rememberMe: false,
};

function Login() {
  const [formData, setFormData] = useState(INITIAL_LOGIN_FORM);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNotice, setShowForgotNotice] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleChange = (event) => {
    const { name, type, value, checked } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    if (submittedNotice) setSubmittedNotice(false);

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateLoginForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmittedNotice(false);
      return;
    }

    // Frontend-only phase: clear password in memory, do not store credentials
    // and do not simulate authenticated JWT state.
    setErrors({});
    setFormData((prev) => ({ ...prev, password: '' }));
    setSubmittedNotice(true);
  };

  return (
    <section className="auth-section" aria-labelledby="login-heading">
      <div className="container container-wide">
        <div className="auth-split-card">
          {/* Brand Side Panel */}
          <aside className="auth-brand-panel" aria-label="SmartCare overview">
            <div>
              <BrandLogo inverse />
              <div className="auth-brand-copy">
                <h2>Streamlined Access to Better Healthcare</h2>
                <p>
                  Manage appointments, browse specialist schedules, and keep
                  consultation details organized from one secure platform.
                </p>
              </div>

              <ul className="auth-brand-points">
                <li className="auth-brand-point">
                  <span className="auth-brand-point-icon" aria-hidden="true">
                    <CalendarCheck size={16} />
                  </span>
                  <span>Simple appointment scheduling &amp; tracking</span>
                </li>
                <li className="auth-brand-point">
                  <span className="auth-brand-point-icon" aria-hidden="true">
                    <Stethoscope size={16} />
                  </span>
                  <span>Connected patients, doctors &amp; hospital staff</span>
                </li>
                <li className="auth-brand-point">
                  <span className="auth-brand-point-icon" aria-hidden="true">
                    <ShieldCheck size={16} />
                  </span>
                  <span>Prepared for JWT-based backend authentication</span>
                </li>
              </ul>
            </div>

            <p className="auth-brand-footnote">
              SmartCare Hospital Management System – Frontend Authentication UI
            </p>
          </aside>

          {/* Login Form Panel */}
          <div className="auth-form-panel">
            <div className="auth-header">
              <div className="auth-logo-wrap auth-logo-wrap--mobile-only">
                <BrandLogo showTagline={false} />
              </div>
              <h1 id="login-heading" className="auth-title">
                Welcome Back
              </h1>
              <p className="auth-subtitle">
                Enter your email address and password to sign in to SmartCare.
              </p>
            </div>

            {submittedNotice && (
              <div className="auth-notice auth-notice--info" role="status">
                <Info
                  size={18}
                  className="auth-notice-icon"
                  aria-hidden="true"
                />
                <span>
                  Your credentials passed frontend validation. Backend
                  authentication is not connected yet, so you have not been
                  signed in and your password was not stored.
                </span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className={`form-control${
                    errors.email ? ' form-control--error' : ''
                  }`}
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? 'login-email-error' : undefined
                  }
                />
                {errors.email && (
                  <span id="login-email-error" className="form-error">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="login-password" className="form-label">
                  Password
                </label>
                <div className="password-field">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className={`form-control${
                      errors.password ? ' form-control--error' : ''
                    }`}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'login-password-error' : undefined
                    }
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? (
                      <EyeOff size={18} aria-hidden="true" />
                    ) : (
                      <Eye size={18} aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <span id="login-password-error" className="form-error">
                    {errors.password}
                  </span>
                )}
              </div>

              <div className="auth-options-row">
                <label htmlFor="login-remember" className="checkbox-label">
                  <input
                    id="login-remember"
                    name="rememberMe"
                    type="checkbox"
                    className="checkbox-input"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="auth-inline-link"
                  onClick={() => setShowForgotNotice((prev) => !prev)}
                >
                  Forgot password?
                </button>
              </div>

              {showForgotNotice && (
                <div
                  className="auth-notice auth-notice--info auth-notice--compact"
                  role="status"
                >
                  <Info
                    size={15}
                    className="auth-notice-icon"
                    aria-hidden="true"
                  />
                  <span>
                    Password reset will be enabled once backend email services
                    are integrated.
                  </span>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg auth-submit-btn"
              >
                <LogIn size={18} aria-hidden="true" />
                Login
              </button>
            </form>

            <div className="auth-footer-links">
              <p>
                New patient?{' '}
                <Link to="/register" className="auth-inline-link">
                  Create a patient account
                </Link>
              </p>
              <p>
                Are you a doctor?{' '}
                <Link to="/doctor/register" className="auth-inline-link">
                  Register as a doctor
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Login;
