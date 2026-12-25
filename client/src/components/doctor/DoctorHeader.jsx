import { Link } from 'react-router-dom';
import { Home, Menu } from 'lucide-react';
import { getDoctorInitials } from './DoctorSidebar';

function DoctorHeader({
  title,
  subtitle,
  doctorName,
  specialization,
  onOpenSidebar,
  isSidebarOpen,
}) {
  return (
    <header className="dashboard-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          aria-label="Open sidebar menu"
          aria-expanded={isSidebarOpen}
          aria-controls="doctor-sidebar"
          onClick={onOpenSidebar}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <div>
          <p className="topbar-title">{title}</p>
          {subtitle && <p className="topbar-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-right">
        <Link to="/" className="btn btn-ghost btn-sm topbar-home-link">
          <Home size={15} aria-hidden="true" />
          Public Site
        </Link>

        <Link to="/doctor/profile" className="topbar-user-pill">
          <span className="topbar-avatar topbar-avatar--blue" aria-hidden="true">
            {getDoctorInitials(doctorName)}
          </span>
          <span className="topbar-user-name">
            {doctorName || 'Doctor'}
            {specialization ? ` · ${specialization}` : ''}
          </span>
        </Link>
      </div>
    </header>
  );
}

export default DoctorHeader;
