import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  CalendarPlus,
  FileText,
  LayoutDashboard,
  LogOut,
  Pill,
  Stethoscope,
  UserRound,
  X,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const PATIENT_NAV_ITEMS = [
  { to: '/patient/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/patient/book-appointment', label: 'Book Appointment', Icon: CalendarPlus },
  { to: '/patient/doctors', label: 'Find Doctors', Icon: Stethoscope },
  { to: '/patient/appointments', label: 'My Appointments', Icon: CalendarDays },
  { to: '/patient/medical-history', label: 'Medical History', Icon: FileText },
  { to: '/patient/prescriptions', label: 'Prescriptions', Icon: Pill },
  { to: '/patient/profile', label: 'My Profile', Icon: UserRound },
];

export function getUserInitials(name) {
  if (!name) return 'P';
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function PatientSidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <div
        className={`sidebar-backdrop${isOpen ? ' sidebar-backdrop--open' : ''}`}
        aria-hidden="true"
        onClick={onClose}
      />

      <aside
        id="patient-sidebar"
        className={`dashboard-sidebar${isOpen ? ' dashboard-sidebar--open' : ''}`}
        aria-label="Patient dashboard navigation"
      >
        <div className="sidebar-brand-row">
          <BrandLogo showTagline={false} onClick={onClose} />
          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Close sidebar menu"
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="sidebar-user-card">
          <span className="sidebar-avatar" aria-hidden="true">
            {getUserInitials(user?.name)}
          </span>
          <div className="sidebar-user-meta">
            <p className="sidebar-user-name">{user?.name || 'Patient'}</p>
            <p className="sidebar-user-email">{user?.email || ''}</p>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Patient portal links">
          {PATIENT_NAV_ITEMS.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-nav-link${isActive ? ' sidebar-nav-link--active' : ''}`
              }
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default PatientSidebar;
