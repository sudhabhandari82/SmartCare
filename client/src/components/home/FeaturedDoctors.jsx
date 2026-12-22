import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseMedical, Star } from 'lucide-react';
import { FEATURED_DOCTORS } from '../../data/homeData';

function FeaturedDoctors() {
  return (
    <section
      className="section section-subtle"
      aria-labelledby="doctors-heading"
    >
      <div className="container container-wide">
        <div className="section-header section-header-center">
          <span className="section-eyebrow">Medical Team</span>
          <h2 id="doctors-heading" className="section-title">
            Meet Our Experienced Doctors
          </h2>
          <p className="section-subtitle">
            Browse sample specialist profiles across our key departments to see
            experience, qualifications, and patient ratings.
          </p>
        </div>

        <div className="doctors-grid">
          {FEATURED_DOCTORS.map((doctor) => (
            <article key={doctor.id} className="doctor-card">
              <div className="doctor-image-wrap">
                <img
                  src={doctor.image}
                  alt={doctor.alt}
                  className="doctor-image"
                />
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
                <h3 className="doctor-name">{doctor.name}</h3>
                <p className="doctor-qualification">{doctor.qualification}</p>

                <div className="doctor-meta">
                  <BriefcaseMedical
                    size={15}
                    className="doctor-meta-icon"
                    aria-hidden="true"
                  />
                  <span>{doctor.experience}</span>
                </div>

                <Link
                  to={`/doctors?doctor=${encodeURIComponent(doctor.id)}`}
                  className="btn btn-outline btn-sm doctor-profile-btn"
                >
                  View Profile
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="home-data-note">
          Sample doctor profiles are fictional demonstration entries created for
          this frontend preview.
        </p>

        <div className="home-section-footer">
          <Link to="/doctors" className="btn btn-primary btn-lg">
            View All Doctors
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default FeaturedDoctors;
