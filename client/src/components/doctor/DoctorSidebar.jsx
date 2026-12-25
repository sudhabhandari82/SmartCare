import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const DOCTOR_NAV_ITEMS = [
  { to: '/doctor/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/doctor/appointments', label: 'My Appointments', Icon: CalendarDays },
  { to: '/doctor/patients', label: 'My Patients', Icon: Users },
  { to: '/doctor/availability', label: 'Manage Availability', Icon: CalendarClock },
  { to: '/doctor/profile', label: 'My Profile', Icon: UserRound },
];

export function getDoctorInitials(name) {
  if (!name) return 'DR';
  return name
    .replace(/^Dr\.\s*/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function DoctorSidebar({ isOpen, onClose, doctorName, specialization }) {
  const { logout } = useAuth();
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
        id="doctor-sidebar"
        className={`dashboard-sidebar${isOpen ? ' dashboard-sidebar--open' : ''}`}
        aria-label="Doctor dashboard navigation"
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
          <span className="sidebar-avatar sidebar-avatar--blue" aria-hidden="true">
            {getDoctorInitials(doctorName)}
          </span>
          <div className="sidebar-user-meta">
            <p className="sidebar-user-name">{doctorName || 'Doctor'}</p>
            <p className="sidebar-user-email">
              {specialization || 'Specialist'}
            </p>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Doctor portal links">
          {DOCTOR_NAV_ITEMS.map(({ to, label, Icon }) => (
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

export default DoctorSidebar;
