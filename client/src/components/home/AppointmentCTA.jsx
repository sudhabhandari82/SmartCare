import { Link } from 'react-router-dom';
import { CalendarPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function AppointmentCTA() {
  const { isAuthenticated } = useAuth();
  const appointmentPath = isAuthenticated ? '/patient/dashboard' : '/login';

  return (
    <section className="cta-section" aria-labelledby="cta-heading">
      <div className="container container-wide">
        <div className="cta-banner">
          <div className="cta-content">
            <h2 id="cta-heading" className="cta-title">
              Your Health Deserves the Best Care.
            </h2>
            <p className="cta-description">
              Take the first step towards better healthcare. Find the right
              doctor and schedule your appointment with ease.
            </p>
            <Link to={appointmentPath} className="btn btn-lg cta-button">
              <CalendarPlus size={19} aria-hidden="true" />
              Book Your Appointment
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AppointmentCTA;
