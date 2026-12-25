import express from 'express';
import {
  approveDoctor,
  getPendingDoctors,
  rejectDoctor,
} from '../controllers/adminController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All admin routes require a valid JWT with the 'admin' role
router.use(protect, authorizeRoles('admin'));

router.get('/doctors/pending', getPendingDoctors);
router.patch('/doctors/:id/approve', approveDoctor);
router.patch('/doctors/:id/reject', rejectDoctor);

export default router;
