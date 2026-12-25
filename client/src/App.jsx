import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import PatientLayout from './layouts/PatientLayout';
import DoctorLayout from './layouts/DoctorLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import PhasePlaceholder from './components/common/PhasePlaceholder';
import Home from './pages/public/Home';
import About from './pages/public/About';
import Departments from './pages/public/Departments';
import Doctors from './pages/public/Doctors';
import Contact from './pages/public/Contact';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DoctorRegister from './pages/auth/DoctorRegister';
import PatientDashboard from './pages/patient/PatientDashboard';
import FindDoctors from './pages/patient/FindDoctors';
import MyAppointments from './pages/patient/MyAppointments';
import MedicalHistory from './pages/patient/MedicalHistory';
import Prescriptions from './pages/patient/Prescriptions';
import PatientProfile from './pages/patient/PatientProfile';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorPatients from './pages/doctor/DoctorPatients';
import DoctorAvailability from './pages/doctor/DoctorAvailability';
import DoctorProfile from './pages/doctor/DoctorProfile';

function App() {
  return (
    <Routes>
      {/* Public & Auth Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/doctor/register" element={<DoctorRegister />} />
        <Route
          path="/privacy-policy"
          element={
            <PhasePlaceholder
              phase="Legal Notice"
              title="Privacy Policy"
              description="SmartCare's privacy policy details will be published here."
            />
          }
        />
        <Route
          path="/terms-and-conditions"
          element={
            <PhasePlaceholder
              phase="Legal Notice"
              title="Terms and Conditions"
              description="SmartCare's terms and conditions will be published here."
            />
          }
        />

        {/* Role-protected placeholder for future Admin dashboard */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <PhasePlaceholder
                phase="Scheduled for Future Phase"
                title="Admin Dashboard"
                description="You are authenticated as an administrator. The admin dashboard will be implemented in a future phase."
              />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Protected Doctor Dashboard Routes (approved doctors only) */}
      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/doctor/dashboard" replace />} />
        <Route path="dashboard" element={<DoctorDashboard />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="patients" element={<DoctorPatients />} />
        <Route path="availability" element={<DoctorAvailability />} />
        <Route path="profile" element={<DoctorProfile />} />
      </Route>

      {/* Protected Patient Dashboard Routes */}
      <Route
        path="/patient"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/patient/dashboard" replace />} />
        <Route path="dashboard" element={<PatientDashboard />} />
        <Route path="doctors" element={<FindDoctors />} />
        <Route path="appointments" element={<MyAppointments />} />
        <Route path="medical-history" element={<MedicalHistory />} />
        <Route path="prescriptions" element={<Prescriptions />} />
        <Route path="profile" element={<PatientProfile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
