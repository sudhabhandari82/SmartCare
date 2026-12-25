import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/admin/doctors', label: 'Manage Doctors', Icon: Stethoscope },
  { to: '/admin/patients', label: 'Manage Patients', Icon: Users },
  { to: '/admin/departments', label: 'Manage Departments', Icon: Building2 },
  { to: '/admin/appointments', label: 'Manage Appointments', Icon: CalendarDays },
  { to: '/admin/reports', label: 'Reports', Icon: BarChart3 },
];

export function getAdminInitials(name) {
  if (!name) return 'AD';
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function AdminSidebar({ isOpen, onClose }) {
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
        id="admin-sidebar"
        className={`dashboard-sidebar${isOpen ? ' dashboard-sidebar--open' : ''}`}
        aria-label="Admin dashboard navigation"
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
          <span className="sidebar-avatar sidebar-avatar--admin" aria-hidden="true">
            {getAdminInitials(user?.name)}
          </span>
          <div className="sidebar-user-meta">
            <p className="sidebar-user-name">{user?.name || 'Administrator'}</p>
            <p className="sidebar-user-email">Hospital Admin</p>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Admin portal links">
          {ADMIN_NAV_ITEMS.map(({ to, label, Icon }) => (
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

export default AdminSidebar;
