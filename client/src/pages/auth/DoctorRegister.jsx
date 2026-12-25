import { useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  AlertCircle,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Stethoscope,
  User,
  UserPlus,
} from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import { registerDoctorRequest } from '../../services/authService';
import {
  DOCTOR_SPECIALIZATIONS,
  evaluatePasswordStrength,
  validateDoctorRegistration,
} from '../../utils/authValidation';
import '../../styles/auth.css';

const INITIAL_DOCTOR_FORM = {
  fullName: '',
  email: '',
  phone: '',
  specialization: '',
  qualification: '',
  experienceYears: '',
  password: '',
  confirmPassword: '',
};

function DoctorRegister() {
  const [formData, setFormData] = useState(INITIAL_DOCTOR_FORM);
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
    const validationErrors = validateDoctorRegistration(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setApiError('');
      return;
    }

    setErrors({});
    setApiError('');
    setIsSubmitting(true);

    try {
      const response = await registerDoctorRequest({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        specialization: formData.specialization,
        qualification: formData.qualification.trim(),
        experience: formData.experienceYears,
        password: formData.password,
      });
      setFormData(INITIAL_DOCTOR_FORM);
      setSuccessMessage(
        response?.message ||
          'Doctor registration submitted. Administrator approval is required before you can log in.'
      );
      setIsSubmitted(true);
    } catch (error) {
      setApiError(
        error.response?.data?.message ||
          'Unable to submit doctor registration. Please check your details and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-section" aria-labelledby="doctor-register-heading">
      <div className="container container-wide">
        <div className="auth-single-card">
          <div className="auth-header auth-header--center">
            <div className="auth-logo-wrap auth-logo-wrap--center">
              <BrandLogo showTagline={false} />
            </div>
            <h1 id="doctor-register-heading" className="auth-title">
              Doctor Registration
            </h1>
            <p className="auth-subtitle">
              Submit your professional details to request access to the
              SmartCare doctor portal.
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

          <div className="auth-notice auth-notice--warning" role="note">
            <AlertCircle
              size={18}
              className="auth-notice-icon"
              aria-hidden="true"
            />
            <span>
              Doctor accounts require administrator approval before accessing
              the doctor dashboard.
            </span>
          </div>

          {isSubmitted ? (
            <div className="auth-result-card" role="status">
              <span
                className="auth-result-icon auth-result-icon--pending"
                aria-hidden="true"
              >
                <Clock size={28} />
              </span>
              <h2>Pending Administrator Approval</h2>
              <p>{successMessage}</p>
              <div className="auth-result-actions">
                <Link to="/login" className="btn btn-primary">
                  Return to Login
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
                  <label htmlFor="doctor-fullName" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="doctor-fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    className={`form-control${
                      errors.fullName ? ' form-control--error' : ''
                    }`}
                    placeholder="Dr. Full Name"
                    value={formData.fullName}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={
                      errors.fullName ? 'doctor-fullName-error' : undefined
                    }
                  />
                  {errors.fullName && (
                    <span id="doctor-fullName-error" className="form-error">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="doctor-email" className="form-label">
                    Email
                  </label>
                  <input
                    id="doctor-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className={`form-control${
                      errors.email ? ' form-control--error' : ''
                    }`}
                    placeholder="doctor@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? 'doctor-email-error' : undefined
                    }
                  />
                  {errors.email && (
                    <span id="doctor-email-error" className="form-error">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="doctor-phone" className="form-label">
                    Phone Number
                  </label>
                  <input
                    id="doctor-phone"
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
                      errors.phone ? 'doctor-phone-error' : undefined
                    }
                  />
                  {errors.phone && (
                    <span id="doctor-phone-error" className="form-error">
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="doctor-specialization" className="form-label">
                    Specialization
                  </label>
                  <select
                    id="doctor-specialization"
                    name="specialization"
                    className={`form-control${
                      errors.specialization ? ' form-control--error' : ''
                    }`}
                    value={formData.specialization}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.specialization)}
                    aria-describedby={
                      errors.specialization
                        ? 'doctor-specialization-error'
                        : undefined
                    }
                  >
                    <option value="">Select specialization</option>
                    {DOCTOR_SPECIALIZATIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  {errors.specialization && (
                    <span
                      id="doctor-specialization-error"
                      className="form-error"
                    >
                      {errors.specialization}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="doctor-qualification" className="form-label">
                    Qualification
                  </label>
                  <input
                    id="doctor-qualification"
                    name="qualification"
                    type="text"
                    className={`form-control${
                      errors.qualification ? ' form-control--error' : ''
                    }`}
                    placeholder="e.g. MBBS, MD (Cardiology)"
                    value={formData.qualification}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.qualification)}
                    aria-describedby={
                      errors.qualification
                        ? 'doctor-qualification-error'
                        : undefined
                    }
                  />
                  {errors.qualification && (
                    <span
                      id="doctor-qualification-error"
                      className="form-error"
                    >
                      {errors.qualification}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="doctor-experience" className="form-label">
                    Years of Experience
                  </label>
                  <input
                    id="doctor-experience"
                    name="experienceYears"
                    type="number"
                    min="0"
                    max="60"
                    step="1"
                    className={`form-control${
                      errors.experienceYears ? ' form-control--error' : ''
                    }`}
                    placeholder="e.g. 8"
                    value={formData.experienceYears}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.experienceYears)}
                    aria-describedby={
                      errors.experienceYears
                        ? 'doctor-experience-error'
                        : undefined
                    }
                  />
                  {errors.experienceYears && (
                    <span id="doctor-experience-error" className="form-error">
                      {errors.experienceYears}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="doctor-password" className="form-label">
                    Password
                  </label>
                  <div className="password-field">
                    <input
                      id="doctor-password"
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
                          ? 'doctor-password-error'
                          : 'doctor-password-helper'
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
                    <span id="doctor-password-helper" className="form-helper">
                      Use 8+ chars with upper/lowercase letters, numbers, or
                      symbols.
                    </span>
                  )}

                  {errors.password && (
                    <span id="doctor-password-error" className="form-error">
                      {errors.password}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label
                    htmlFor="doctor-confirmPassword"
                    className="form-label"
                  >
                    Confirm Password
                  </label>
                  <div className="password-field">
                    <input
                      id="doctor-confirmPassword"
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
                          ? 'doctor-confirmPassword-error'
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
                      id="doctor-confirmPassword-error"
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
                    Submitting Application...
                  </>
                ) : (
                  <>
                    <UserPlus size={18} aria-hidden="true" />
                    Submit Doctor Application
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
              Registering as a patient instead?{' '}
              <Link to="/register" className="auth-inline-link">
                Switch to Patient Registration
              </Link>
            </p>
          </div>
          <p className="auth-demo-note">
            Frontend UI only: passwords are never stored in browser storage and
            accounts are not auto-approved.
          </p>
        </div>
      </div>
    </section>
  );
}

export default DoctorRegister;
