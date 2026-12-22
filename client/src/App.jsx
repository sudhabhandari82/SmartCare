import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import FoundationPreview from './components/common/FoundationPreview';
import PhasePlaceholder from './components/common/PhasePlaceholder';

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<FoundationPreview />} />
        <Route
          path="/about"
          element={
            <PhasePlaceholder
              phase="Scheduled for Phase 2"
              title="About Us"
              description="The About Us page with SmartCare's mission, vision, core values, and hospital statistics will be built in Phase 2."
            />
          }
        />
        <Route
          path="/departments"
          element={
            <PhasePlaceholder
              phase="Scheduled for Phase 2"
              title="Departments"
              description="Responsive department cards for Cardiology, Neurology, Orthopedics, Pediatrics, Dermatology, General Medicine, Dentistry, and Gynecology will be built in Phase 2."
            />
          }
        />
        <Route
          path="/doctors"
          element={
            <PhasePlaceholder
              phase="Scheduled for Phase 2"
              title="Our Doctors"
              description="The searchable and filterable doctor directory with profiles and booking actions will be built in Phase 2."
            />
          }
        />
        <Route
          path="/contact"
          element={
            <PhasePlaceholder
              phase="Scheduled for Phase 2"
              title="Contact Us"
              description="Hospital contact details, working hours, contact form, and location section will be built in Phase 2."
            />
          }
        />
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
