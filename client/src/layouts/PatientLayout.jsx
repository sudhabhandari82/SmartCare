import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import PatientSidebar from '../components/patient/PatientSidebar';
import PatientHeader from '../components/patient/PatientHeader';

const PAGE_META = {
  '/patient/dashboard': {
    title: 'Patient Dashboard',
    subtitle: 'Overview of your care and upcoming visits',
  },
  '/patient/book-appointment': {
    title: 'Book Appointment',
    subtitle: 'Get doctor recommendations and choose an available slot',
  },
  '/patient/doctors': {
    title: 'Find Doctors',
    subtitle: 'Search approved specialists by name or department',
  },
  '/patient/appointments': {
    title: 'My Appointments',
    subtitle: 'Track upcoming and previous consultations',
  },
  '/patient/medical-history': {
    title: 'Medical History',
    subtitle: 'Review past diagnoses and consultation notes',
  },
  '/patient/prescriptions': {
    title: 'Prescriptions',
    subtitle: 'View issued medications and dosage instructions',
  },
  '/patient/profile': {
    title: 'My Profile',
    subtitle: 'View and manage your patient account details',
  },
};

function PatientLayout() {
  const { pathname } = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const meta = PAGE_META[pathname] || {
    title: 'Patient Portal',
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
      <a href="#patient-main" className="skip-link">
        Skip to dashboard content
      </a>
      <PatientSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <div className="dashboard-main">
        <PatientHeader
          title={meta.title}
          subtitle={meta.subtitle}
          isSidebarOpen={isSidebarOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />
        <main id="patient-main" className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default PatientLayout;
