import express from 'express';
import {
  approveDoctor,
  cancelAppointment,
  createDepartment,
  getAllAppointments,
  getAllDoctors,
  getAllPatients,
  getDashboardStats,
  getDepartments,
  getPendingDoctors,
  getReports,
  rejectDoctor,
  updateDepartment,
  updateDepartmentStatus,
  updateDoctorStatus,
  updatePatientStatus,
} from '../controllers/adminController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All admin routes require a valid JWT with the 'admin' role
router.use(protect, authorizeRoles('admin'));

// Dashboard & Reports
router.get('/stats', getDashboardStats);
router.get('/reports', getReports);

// Doctor Management (includes Phase 6 approval endpoints)
router.get('/doctors', getAllDoctors);
router.get('/doctors/pending', getPendingDoctors);
router.patch('/doctors/:id/approve', approveDoctor);
router.patch('/doctors/:id/reject', rejectDoctor);
router.patch('/doctors/:id/status', updateDoctorStatus);

// Patient Management
router.get('/patients', getAllPatients);
router.patch('/patients/:id/status', updatePatientStatus);

// Department Management
router.get('/departments', getDepartments);
router.post('/departments', createDepartment);
router.put('/departments/:id', updateDepartment);
router.patch('/departments/:id/status', updateDepartmentStatus);

// Appointment Management
router.get('/appointments', getAllAppointments);
router.patch('/appointments/:id/cancel', cancelAppointment);

export default router;
