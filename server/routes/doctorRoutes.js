import express from 'express';
import {
  getMyDoctorProfile,
  updateMyDoctorProfile,
} from '../controllers/doctorController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All doctor self-service routes require an authenticated, approved doctor JWT
router.use(protect, authorizeRoles('doctor'));

router.get('/me', getMyDoctorProfile);
router.put('/me', updateMyDoctorProfile);

export default router;
