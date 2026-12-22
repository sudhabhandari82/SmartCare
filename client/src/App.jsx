import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import Home from './pages/public/Home';
import About from './pages/public/About';
import Departments from './pages/public/Departments';
import Doctors from './pages/public/Doctors';
import Contact from './pages/public/Contact';
import PhasePlaceholder from './components/common/PhasePlaceholder';

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/contact" element={<Contact />} />
        <Route
          path="/login"
          element={
            <PhasePlaceholder
              phase="Scheduled for Phase 3"
              title="Login"
              description="The JWT-ready login interface will be built in Phase 3."
            />
          }
        />
        <Route
          path="/register"
          element={
            <PhasePlaceholder
              phase="Scheduled for Phase 3"
              title="Registration"
              description="Separate Patient and Doctor registration interfaces will be built in Phase 3."
            />
          }
        />
        <Route
          path="/patient/dashboard"
          element={
            <PhasePlaceholder
              phase="Scheduled for Phase 4"
              title="Patient Dashboard"
              description="The patient dashboard and appointment booking tools will be built in Phase 4."
            />
          }
        />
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
