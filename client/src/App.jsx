import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import PatientLayout from './layouts/PatientLayout';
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

        {/* Role-protected placeholders for future Doctor & Admin dashboards */}
        <Route
          path="/doctor/dashboard"
          element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <PhasePlaceholder
                phase="Scheduled for Future Phase"
                title="Doctor Dashboard"
                description="You are authenticated as an approved doctor. The doctor dashboard will be implemented in the next phase."
              />
            </ProtectedRoute>
          }
        />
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
