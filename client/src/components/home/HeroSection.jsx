import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarPlus,
  HeartHandshake,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import heroImage from '../../assets/hero-healthcare.jpg';

function HeroSection() {
  const { isAuthenticated } = useAuth();
  const appointmentPath = isAuthenticated ? '/patient/dashboard' : '/login';

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container container-wide hero-grid">
        <div className="hero-content">
          <span className="hero-badge">
            <ShieldCheck size={14} aria-hidden="true" />
            Your Health, Our Priority
          </span>

          <h1 id="hero-heading" className="hero-title">
            Quality Healthcare,{' '}
            <span className="hero-title-accent">Made Simple.</span>
          </h1>

          <p className="hero-description">
            SmartCare connects patients, doctors, and hospital teams in one
            calm, organized platform—making it effortless to discover
            specialists, book appointments, and stay informed about your care.
          </p>

          <div className="hero-actions">
            <Link to={appointmentPath} className="btn btn-primary btn-lg">
              <CalendarPlus size={18} aria-hidden="true" />
              Book an Appointment
            </Link>
            <Link to="/doctors" className="btn btn-outline btn-lg">
              Explore Our Doctors
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>

          <div className="hero-trust-row">
            <span className="hero-trust-item">
              <Stethoscope size={17} className="hero-trust-icon" aria-hidden="true" />
              Experienced Specialists
            </span>
            <span className="hero-trust-item">
              <HeartHandshake size={17} className="hero-trust-icon" aria-hidden="true" />
              Patient-Focused Care
            </span>
            <span className="hero-trust-item">
              <ShieldCheck size={17} className="hero-trust-icon" aria-hidden="true" />
              Organized Records
            </span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-frame">
            <img
              src={heroImage}
              alt="Doctor consulting warmly with a patient in a bright modern clinic"
              className="hero-image"
            />
          </div>

          <div className="hero-floating-card">
            <span className="hero-floating-icon" aria-hidden="true">
              <ShieldCheck size={22} />
            </span>
            <div>
              <p className="hero-floating-title">Expert Medical Care</p>
              <p className="hero-floating-subtitle">
                Trusted Healthcare Professionals
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
