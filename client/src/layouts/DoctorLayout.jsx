import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import DoctorSidebar from '../components/doctor/DoctorSidebar';
import DoctorHeader from '../components/doctor/DoctorHeader';
import { useAuth } from '../context/AuthContext';
import { getMyDoctorProfile } from '../services/doctorService';

const PAGE_META = {
  '/doctor/dashboard': {
    title: 'Doctor Dashboard',
    subtitle: 'Overview of appointments, patients, and schedule',
  },
  '/doctor/appointments': {
    title: 'My Appointments',
    subtitle: 'Review requests and update consultation statuses',
  },
  '/doctor/patients': {
    title: 'My Patients',
    subtitle: 'Patients linked to your consultations',
  },
  '/doctor/availability': {
    title: 'Manage Availability',
    subtitle: 'Configure weekly consultation days and time slots',
  },
  '/doctor/profile': {
    title: 'My Profile',
    subtitle: 'Update your professional details and biography',
  },
};

function DoctorLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [doctorData, setDoctorData] = useState({ user: null, profile: null });
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  const meta = PAGE_META[pathname] || {
    title: 'Doctor Portal',
    subtitle: 'SmartCare Hospital Management System',
  };

  const refreshDoctorProfile = useCallback(async () => {
    setIsProfileLoading(true);
    setProfileError('');
    try {
      const data = await getMyDoctorProfile();
      setDoctorData(data);
    } catch (err) {
      setProfileError(
        err.response?.data?.message ||
          'Unable to load your doctor profile details.'
      );
    } finally {
      setIsProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshDoctorProfile();
  }, [refreshDoctorProfile]);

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

  const doctorName = doctorData.user?.name || user?.name || 'Doctor';
  const specialization = doctorData.profile?.specialization || '';

  return (
    <div className="dashboard-shell">
      <a href="#doctor-main" className="skip-link">
        Skip to dashboard content
      </a>
      <DoctorSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        doctorName={doctorName}
        specialization={specialization}
      />
      <div className="dashboard-main">
        <DoctorHeader
          title={meta.title}
          subtitle={meta.subtitle}
          doctorName={doctorName}
          specialization={specialization}
          isSidebarOpen={isSidebarOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />
        <main id="doctor-main" className="dashboard-content">
          <Outlet
            context={{
              doctorData,
              setDoctorData,
              refreshDoctorProfile,
              isProfileLoading,
              profileError,
            }}
          />
        </main>
      </div>
    </div>
  );
}

export default DoctorLayout;
