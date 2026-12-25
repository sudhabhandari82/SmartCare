import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';

const PAGE_META = {
  '/admin/dashboard': {
    title: 'Admin Dashboard',
    subtitle: 'Hospital overview, approvals, and live statistics',
  },
  '/admin/doctors': {
    title: 'Manage Doctors',
    subtitle: 'Approve, reject, and manage registered doctor accounts',
  },
  '/admin/patients': {
    title: 'Manage Patients',
    subtitle: 'Review registered patient accounts and status',
  },
  '/admin/departments': {
    title: 'Manage Departments',
    subtitle: 'Create, edit, and activate hospital departments',
  },
  '/admin/appointments': {
    title: 'Manage Appointments',
    subtitle: 'Search, filter, and oversee hospital appointments',
  },
  '/admin/reports': {
    title: 'Reports',
    subtitle: 'Doctor-wise and department-wise appointment summaries',
  },
};

function AdminLayout() {
  const { pathname } = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const meta = PAGE_META[pathname] || {
    title: 'Admin Portal',
    subtitle: 'SmartCare Hospital Management System',
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isSidebarOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen]);

  return (
    <div className="dashboard-shell">
      <a href="#admin-main" className="skip-link">
        Skip to dashboard content
      </a>
      <AdminSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <div className="dashboard-main">
        <AdminHeader
          title={meta.title}
          subtitle={meta.subtitle}
          isSidebarOpen={isSidebarOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />
        <main id="admin-main" className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
