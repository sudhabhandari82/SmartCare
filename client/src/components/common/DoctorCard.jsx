import { Link } from 'react-router-dom';
import { BriefcaseMedical, CalendarPlus, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function getInitials(name) {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function DoctorCard({ doctor, onViewProfile }) {
  const { isAuthenticated } = useAuth();
  const appointmentPath = isAuthenticated ? '/patient/dashboard' : '/login';

  return (
    <article className="doctor-card">
      <div className="doctor-image-wrap">
        {doctor.image ? (
          <img
            src={doctor.image}
            alt={doctor.alt}
            className="doctor-image"
          />
        ) : (
          <div
            className={`doctor-avatar-placeholder${
              doctor.avatarTone === 'blue' ? ' doctor-avatar-placeholder--blue' : ''
            }`}
            aria-label={doctor.alt}
          >
            <span className="doctor-avatar-initials" aria-hidden="true">
              {getInitials(doctor.name)}
            </span>
            <span className="doctor-avatar-caption">{doctor.specialization}</span>
          </div>
        )}
        <span
          className="doctor-rating-badge"
          aria-label={`Rated ${doctor.rating} out of 5`}
        >
          <Star size={13} className="doctor-rating-star" aria-hidden="true" />
          {doctor.rating}
        </span>
      </div>

      <div className="doctor-body">
        <span className="doctor-specialty">{doctor.specialization}</span>
        <h2 className="doctor-name">{doctor.name}</h2>
        <p className="doctor-qualification">{doctor.qualification}</p>

        <div className="doctor-meta">
          <BriefcaseMedical
            size={15}
            className="doctor-meta-icon"
            aria-hidden="true"
          />
          <span>{doctor.experience}</span>
        </div>

        <div className="doctor-card-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onViewProfile(doctor)}
          >
            View Profile
          </button>
          <Link to={appointmentPath} className="btn btn-primary btn-sm">
            <CalendarPlus size={14} aria-hidden="true" />
            Book
          </Link>
        </div>
      </div>
    </article>
  );
}

export default DoctorCard;
