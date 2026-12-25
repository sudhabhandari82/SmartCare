import { Link } from 'react-router-dom';
import { Home, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAdminInitials } from './AdminSidebar';

function AdminHeader({ title, subtitle, onOpenSidebar, isSidebarOpen }) {
  const { user } = useAuth();

  return (
    <header className="dashboard-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          aria-label="Open sidebar menu"
          aria-expanded={isSidebarOpen}
          aria-controls="admin-sidebar"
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

        <div className="topbar-user-pill">
          <span className="topbar-avatar topbar-avatar--admin" aria-hidden="true">
            {getAdminInitials(user?.name)}
          </span>
          <span className="topbar-user-name">
            {user?.name || 'Administrator'}
          </span>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
