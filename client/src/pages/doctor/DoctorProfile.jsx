import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Save } from 'lucide-react';
import { getDoctorInitials } from '../../components/doctor/DoctorSidebar';
import { DOCTOR_SPECIALIZATIONS } from '../../utils/authValidation';
import { updateMyDoctorProfile } from '../../services/doctorService';
import { useAuth } from '../../context/AuthContext';

const PHONE_PATTERN = /^[+\d\s\-()]{7,20}$/;

function validateDoctorProfile(values) {
  const errors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  if (values.phone.trim() && !PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!values.specialization.trim()) {
    errors.specialization = 'Please select your specialization.';
  }

  if (!values.qualification.trim()) {
    errors.qualification = 'Qualification is required.';
  }

  const years = Number(values.experience);
  if (
    values.experience === '' ||
    Number.isNaN(years) ||
    years < 0 ||
    years > 60
  ) {
    errors.experience = 'Years of experience must be between 0 and 60.';
  }

  if (values.bio.length > 1000) {
    errors.bio = 'Professional description cannot exceed 1000 characters.';
  }

  return errors;
}

function DoctorProfile() {
  const { refreshUser } = useAuth();
  const { doctorData, setDoctorData, isProfileLoading, profileError } =
    useOutletContext();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    specialization: '',
    qualification: '',
    experience: '',
    bio: '',
  });
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  useEffect(() => {
    const user = doctorData?.user;
    const profile = doctorData?.profile;
    if (!user) return;

    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      specialization: profile?.specialization || '',
      qualification: profile?.qualification || '',
      experience:
        profile?.experience !== undefined && profile?.experience !== null
          ? String(profile.experience)
          : '',
      bio: profile?.bio || '',
    });
  }, [doctorData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (saveSuccess) setSaveSuccess('');
    if (saveError) setSaveError('');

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
    const validationErrors = validateDoctorProfile(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSaveError('');
    setSaveSuccess('');
    setIsSaving(true);

    try {
      const response = await updateMyDoctorProfile(formData);
      if (response?.data) {
        setDoctorData(response.data);
      }
      await refreshUser();
      setSaveSuccess('Your doctor profile has been updated successfully.');
    } catch (err) {
      setSaveError(
        err.response?.data?.message ||
          'Unable to save profile changes right now.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isProfileLoading) {
    return (
      <section className="panel-card">
        <div className="dashboard-loading" role="status">
          <Loader2 size={22} className="spin-icon" aria-hidden="true" />
          <span>Loading your doctor profile from /api/doctors/me...</span>
        </div>
      </section>
    );
  }

  return (
    <div className="profile-layout">
      <aside className="profile-summary-card" aria-label="Doctor account summary">
        <span
          className="profile-avatar-lg sidebar-avatar--blue"
          aria-hidden="true"
        >
          {getDoctorInitials(formData.name)}
        </span>
        <h2 className="profile-summary-name">{formData.name || 'Doctor'}</h2>
        <p className="profile-summary-email">{formData.email}</p>
        <div className="profile-badges-row">
          <span className="badge badge-blue">Doctor</span>
          <span className="badge badge-success">
            {doctorData?.user?.approvalStatus || 'approved'}
          </span>
        </div>
        <p className="form-helper profile-summary-note">
          Role and approval status are managed by administrators and cannot be
          changed here.
        </p>
      </aside>

      <section className="panel-card" aria-labelledby="doctor-profile-heading">
        <div className="panel-header">
          <div>
            <h1 id="doctor-profile-heading" className="panel-title">
              My Profile
            </h1>
            <p className="panel-subtitle">
              Connected live to `/api/doctors/me`. Profile image upload will be
              added when file storage is configured.
            </p>
          </div>
        </div>

        {(profileError || saveError) && (
          <div className="dashboard-alert dashboard-alert--error" role="alert">
            <AlertCircle size={18} className="dashboard-alert-icon" aria-hidden="true" />
            <span>{saveError || profileError}</span>
          </div>
        )}

        {saveSuccess && (
          <div className="dashboard-alert dashboard-alert--success" role="status">
            <CheckCircle2 size={18} className="dashboard-alert-icon" aria-hidden="true" />
            <span>{saveSuccess}</span>
          </div>
        )}

        <form className="profile-form" onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="doc-name" className="form-label">
                Full Name
              </label>
              <input
                id="doc-name"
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
              <label htmlFor="doc-email" className="form-label">
                Email Address
              </label>
              <input
                id="doc-email"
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
              <label htmlFor="doc-phone" className="form-label">
                Phone Number
              </label>
              <input
                id="doc-phone"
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
              <label htmlFor="doc-specialization" className="form-label">
                Specialization
              </label>
              <select
                id="doc-specialization"
                name="specialization"
                className={`form-control${
                  errors.specialization ? ' form-control--error' : ''
                }`}
                value={formData.specialization}
                onChange={handleChange}
                aria-invalid={Boolean(errors.specialization)}
              >
                <option value="">Select specialization</option>
                {DOCTOR_SPECIALIZATIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {errors.specialization && (
                <span className="form-error">{errors.specialization}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="doc-qualification" className="form-label">
                Qualification
              </label>
              <input
                id="doc-qualification"
                name="qualification"
                type="text"
                className={`form-control${
                  errors.qualification ? ' form-control--error' : ''
                }`}
                placeholder="e.g. MBBS, MD"
                value={formData.qualification}
                onChange={handleChange}
                aria-invalid={Boolean(errors.qualification)}
              />
              {errors.qualification && (
                <span className="form-error">{errors.qualification}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="doc-experience" className="form-label">
                Years of Experience
              </label>
              <input
                id="doc-experience"
                name="experience"
                type="number"
                min="0"
                max="60"
                className={`form-control${
                  errors.experience ? ' form-control--error' : ''
                }`}
                value={formData.experience}
                onChange={handleChange}
                aria-invalid={Boolean(errors.experience)}
              />
              {errors.experience && (
                <span className="form-error">{errors.experience}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="doc-bio" className="form-label">
              Professional Description
            </label>
            <textarea
              id="doc-bio"
              name="bio"
              className={`form-control profile-bio-textarea${
                errors.bio ? ' form-control--error' : ''
              }`}
              placeholder="Briefly describe your clinical focus and experience..."
              value={formData.bio}
              onChange={handleChange}
              aria-invalid={Boolean(errors.bio)}
            />
            <span className="form-helper">
              {formData.bio.length} / 1000 characters
            </span>
            {errors.bio && <span className="form-error">{errors.bio}</span>}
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

export default DoctorProfile;
