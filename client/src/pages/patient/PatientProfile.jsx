import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, Save } from 'lucide-react';
import { getUserInitials } from '../../components/patient/PatientSidebar';
import {
  getPatientProfile,
  updatePatientProfile,
} from '../../services/patientService';

const PHONE_PATTERN = /^[+\d\s\-()]{7,20}$/;

function validateProfile(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Full name is required.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  if (values.phone.trim() && !PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (values.dateOfBirth) {
    const selected = new Date(values.dateOfBirth);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selected > today) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.';
    }
  }

  if (values.address.trim() && values.address.trim().length < 5) {
    errors.address = 'Please enter a complete address.';
  }

  return errors;
}

function formatDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

function PatientProfile() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
  });
  const [errors, setErrors] = useState({});
  const [profileEndpointAvailable, setProfileEndpointAvailable] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusTone, setStatusTone] = useState('info');

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const result = await getPatientProfile();
        if (!isMounted) return;

        const user = result.user || {};
        const profile = result.profile || {};

        setProfileEndpointAvailable(result.profileEndpointAvailable);
        setFormData({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          dateOfBirth: formatDateInput(profile.dateOfBirth),
          gender: profile.gender || '',
          address: profile.address || '',
        });
      } catch (err) {
        if (!isMounted) return;
        setErrorMessage(
          err.response?.data?.message ||
            'Unable to fetch your profile from the server.'
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (statusMessage) setStatusMessage('');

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
    const validationErrors = validateProfile(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatusMessage('');
      return;
    }

    setErrors({});
    setErrorMessage('');
    setStatusMessage('');
    setIsSaving(true);

    try {
      const result = await updatePatientProfile({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: formData.gender || undefined,
        address: formData.address.trim() || undefined,
      });

      if (!result.available) {
        setStatusTone('info');
        setStatusMessage(result.message);
      } else {
        setStatusTone('success');
        setStatusMessage('Your profile has been updated successfully.');
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message ||
          'Unable to save profile changes right now.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <section className="panel-card">
        <div className="dashboard-loading" role="status">
          <Loader2 size={22} className="spin-icon" aria-hidden="true" />
          <span>Loading your profile from /api/auth/me...</span>
        </div>
      </section>
    );
  }

  return (
    <div className="profile-layout">
      <aside className="profile-summary-card" aria-label="Account summary">
        <span className="profile-avatar-lg" aria-hidden="true">
          {getUserInitials(formData.name)}
        </span>
        <h2 className="profile-summary-name">{formData.name || 'Patient'}</h2>
        <p className="profile-summary-email">{formData.email}</p>
        <span className="badge badge-teal">Patient Account</span>
      </aside>

      <section className="panel-card" aria-labelledby="profile-heading">
        <div className="panel-header">
          <div>
            <h1 id="profile-heading" className="panel-title">
              My Profile
            </h1>
            <p className="panel-subtitle">
              Account identity is retrieved from `/api/auth/me`. Password
              information is never exposed.
            </p>
          </div>
        </div>

        {!profileEndpointAvailable && (
          <div className="dashboard-alert dashboard-alert--info" role="status">
            <Info size={18} className="dashboard-alert-icon" aria-hidden="true" />
            <span>
              Extended patient fields (Date of Birth, Gender, Address) and
              profile saving await `/api/patients/profile` on the backend.
            </span>
          </div>
        )}

        {errorMessage && (
          <div className="dashboard-alert dashboard-alert--error" role="alert">
            <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {statusMessage && (
          <div
            className={`dashboard-alert dashboard-alert--${statusTone}`}
            role="status"
          >
            {statusTone === 'success' ? (
              <CheckCircle2 size={18} className="dashboard-alert-icon" aria-hidden="true" />
            ) : (
              <Info size={18} className="dashboard-alert-icon" aria-hidden="true" />
            )}
            <span>{statusMessage}</span>
          </div>
        )}

        <form className="profile-form" onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="profile-name" className="form-label">
                Full Name
              </label>
              <input
                id="profile-name"
                name="name"
                type="text"
                className={`form-control${
                  errors.name ? ' form-control--error' : ''
                }`}
                value={formData.name}
                onChange={handleChange}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="profile-email" className="form-label">
                Email Address
              </label>
              <input
                id="profile-email"
                name="email"
                type="email"
                className="form-control profile-readonly"
                value={formData.email}
                readOnly
                aria-readonly="true"
              />
              <span className="form-helper">Email address cannot be changed.</span>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="profile-phone" className="form-label">
                Phone Number
              </label>
              <input
                id="profile-phone"
                name="phone"
                type="tel"
                className={`form-control${
                  errors.phone ? ' form-control--error' : ''
                }`}
                placeholder="+977 980-000-0000"
                value={formData.phone}
                onChange={handleChange}
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="profile-dob" className="form-label">
                Date of Birth
              </label>
              <input
                id="profile-dob"
                name="dateOfBirth"
                type="date"
                className={`form-control${
                  errors.dateOfBirth ? ' form-control--error' : ''
                }`}
                value={formData.dateOfBirth}
                onChange={handleChange}
                aria-invalid={Boolean(errors.dateOfBirth)}
              />
              {errors.dateOfBirth && (
                <span className="form-error">{errors.dateOfBirth}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="profile-gender" className="form-label">
                Gender
              </label>
              <select
                id="profile-gender"
                name="gender"
                className="form-control"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Not specified</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="profile-address" className="form-label">
                Address
              </label>
              <input
                id="profile-address"
                name="address"
                type="text"
                className={`form-control${
                  errors.address ? ' form-control--error' : ''
                }`}
                placeholder="Enter your address"
                value={formData.address}
                onChange={handleChange}
                aria-invalid={Boolean(errors.address)}
              />
              {errors.address && (
                <span className="form-error">{errors.address}</span>
              )}
            </div>
          </div>

          <div className="profile-actions">
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 size={16} className="spin-icon" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} aria-hidden="true" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default PatientProfile;
