import { useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Stethoscope,
  User,
  UserPlus,
} from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import { registerPatientRequest } from '../../services/authService';
import {
  evaluatePasswordStrength,
  validatePatientRegistration,
} from '../../utils/authValidation';
import '../../styles/auth.css';

const INITIAL_PATIENT_FORM = {
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
  address: '',
  password: '',
  confirmPassword: '',
};

function Register() {
  const [formData, setFormData] = useState(INITIAL_PATIENT_FORM);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(formData.password),
    [formData.password]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validatePatientRegistration(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setApiError('');
      return;
    }

    setErrors({});
    setApiError('');
    setIsSubmitting(true);

    try {
      const response = await registerPatientRequest({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        address: formData.address.trim(),
      });
      setFormData(INITIAL_PATIENT_FORM);
      setSuccessMessage(
        response?.message ||
          'Patient account registered successfully. You can now log in.'
      );
      setIsSubmitted(true);
    } catch (error) {
      setApiError(
        error.response?.data?.message ||
          'Unable to complete registration. Please check your details and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-section" aria-labelledby="patient-register-heading">
      <div className="container container-wide">
        <div className="auth-single-card">
          <div className="auth-header auth-header--center">
            <div className="auth-logo-wrap auth-logo-wrap--center">
              <BrandLogo showTagline={false} />
            </div>
            <h1 id="patient-register-heading" className="auth-title">
              Create Your Account
            </h1>
            <p className="auth-subtitle">
              Register as a patient to prepare for online appointments and
              organized health records.
            </p>
          </div>

          <nav className="auth-role-tabs" aria-label="Registration account type">
            <NavLink
              to="/register"
              end
              className={({ isActive }) =>
                `auth-role-tab${isActive ? ' auth-role-tab--active' : ''}`
              }
            >
              <User size={16} aria-hidden="true" />
              Patient Registration
            </NavLink>
            <NavLink
              to="/doctor/register"
              className={({ isActive }) =>
                `auth-role-tab${isActive ? ' auth-role-tab--active' : ''}`
              }
            >
              <Stethoscope size={16} aria-hidden="true" />
              Doctor Registration
            </NavLink>
          </nav>

          {isSubmitted ? (
            <div className="auth-result-card" role="status">
              <span
                className="auth-result-icon auth-result-icon--success"
                aria-hidden="true"
              >
                <CheckCircle2 size={28} />
              </span>
              <h2>Registration Complete</h2>
              <p>{successMessage}</p>
              <div className="auth-result-actions">
                <Link to="/login" className="btn btn-primary">
                  Go to Login
                </Link>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsSubmitted(false)}
                >
                  Back to Form
                </button>
              </div>
            </div>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {apiError && (
                <div className="auth-notice auth-notice--error" role="alert">
                  <AlertCircle
                    size={18}
                    className="auth-notice-icon"
                    aria-hidden="true"
                  />
                  <span>{apiError}</span>
                </div>
              )}
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="patient-fullName" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="patient-fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    className={`form-control${
                      errors.fullName ? ' form-control--error' : ''
                    }`}
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={
                      errors.fullName ? 'patient-fullName-error' : undefined
                    }
                  />
                  {errors.fullName && (
                    <span id="patient-fullName-error" className="form-error">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="patient-email" className="form-label">
                    Email Address
                  </label>
                  <input
                    id="patient-email"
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
                      errors.email ? 'patient-email-error' : undefined
                    }
                  />
                  {errors.email && (
                    <span id="patient-email-error" className="form-error">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="patient-phone" className="form-label">
                    Phone Number
                  </label>
                  <input
                    id="patient-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    className={`form-control${
                      errors.phone ? ' form-control--error' : ''
                    }`}
                    placeholder="+977 980-000-0000"
                    value={formData.phone}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? 'patient-phone-error' : undefined
                    }
                  />
                  {errors.phone && (
                    <span id="patient-phone-error" className="form-error">
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="patient-dob" className="form-label">
                    Date of Birth
                  </label>
                  <input
                    id="patient-dob"
                    name="dateOfBirth"
                    type="date"
                    className={`form-control${
                      errors.dateOfBirth ? ' form-control--error' : ''
                    }`}
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.dateOfBirth)}
                    aria-describedby={
                      errors.dateOfBirth ? 'patient-dob-error' : undefined
                    }
                  />
                  {errors.dateOfBirth && (
                    <span id="patient-dob-error" className="form-error">
                      {errors.dateOfBirth}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="patient-gender" className="form-label">
                    Gender
                  </label>
                  <select
                    id="patient-gender"
                    name="gender"
                    className={`form-control${
                      errors.gender ? ' form-control--error' : ''
                    }`}
                    value={formData.gender}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.gender)}
                    aria-describedby={
                      errors.gender ? 'patient-gender-error' : undefined
                    }
                  >
                    <option value="">Select gender</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                  {errors.gender && (
                    <span id="patient-gender-error" className="form-error">
                      {errors.gender}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="patient-address" className="form-label">
                    Address
                  </label>
                  <input
                    id="patient-address"
                    name="address"
                    type="text"
                    autoComplete="street-address"
                    className={`form-control${
                      errors.address ? ' form-control--error' : ''
                    }`}
                    placeholder="Street, city, postal code"
                    value={formData.address}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={
                      errors.address ? 'patient-address-error' : undefined
                    }
                  />
                  {errors.address && (
                    <span id="patient-address-error" className="form-error">
                      {errors.address}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="patient-password" className="form-label">
                    Password
                  </label>
                  <div className="password-field">
                    <input
                      id="patient-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`form-control${
                        errors.password ? ' form-control--error' : ''
                      }`}
                      placeholder="Minimum 8 characters"
                      value={formData.password}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password
                          ? 'patient-password-error'
                          : 'patient-password-helper'
                      }
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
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

                  {passwordStrength.score > 0 ? (
                    <div className="password-strength" aria-live="polite">
                      <div className="password-strength-bars" aria-hidden="true">
                        {[1, 2, 3, 4].map((step) => (
                          <span
                            key={step}
                            className={`password-strength-segment${
                              step <= passwordStrength.score
                                ? ` password-strength-segment--${passwordStrength.level}`
                                : ''
                            }`}
                          />
                        ))}
                      </div>
                      <span className="password-strength-label">
                        Password strength:{' '}
                        <strong>{passwordStrength.label}</strong>
                      </span>
                    </div>
                  ) : (
                    <span id="patient-password-helper" className="form-helper">
                      Use 8+ chars with upper/lowercase letters, numbers, or
                      symbols.
                    </span>
                  )}

                  {errors.password && (
                    <span id="patient-password-error" className="form-error">
                      {errors.password}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label
                    htmlFor="patient-confirmPassword"
                    className="form-label"
                  >
                    Confirm Password
                  </label>
                  <div className="password-field">
                    <input
                      id="patient-confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`form-control${
                        errors.confirmPassword ? ' form-control--error' : ''
                      }`}
                      placeholder="Re-enter your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.confirmPassword)}
                      aria-describedby={
                        errors.confirmPassword
                          ? 'patient-confirmPassword-error'
                          : undefined
                      }
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={
                        showConfirmPassword
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                      aria-pressed={showConfirmPassword}
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <span
                      id="patient-confirmPassword-error"
                      className="form-error"
                    >
                      {errors.confirmPassword}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg auth-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="spin-icon" aria-hidden="true" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    <UserPlus size={18} aria-hidden="true" />
                    Register as Patient
                  </>
                )}
              </button>
            </form>
          )}

          <div className="auth-footer-links">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-inline-link">
                Sign in here
              </Link>
            </p>
            <p>
              Are you a medical practitioner?{' '}
              <Link to="/doctor/register" className="auth-inline-link">
                Switch to Doctor Registration
              </Link>
            </p>
          </div>
          <p className="auth-demo-note">
            Frontend UI only: passwords are never stored in browser storage.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Register;
