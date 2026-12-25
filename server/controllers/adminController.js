import mongoose from 'mongoose';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import { sanitizeUser } from '../utils/validation.js';

/**
 * GET /api/admin/doctors/pending
 * Retrieves all doctor accounts awaiting administrator approval.
 */
export async function getPendingDoctors(_req, res, next) {
  try {
    const pendingUsers = await User.find({
      role: 'doctor',
      approvalStatus: 'pending',
    })
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    const userIds = pendingUsers.map((user) => user._id);
    const profiles = await Doctor.find({ userId: { $in: userIds } }).lean();
    const profileMap = new Map(
      profiles.map((profile) => [profile.userId.toString(), profile])
    );

    const data = pendingUsers.map((user) => {
      const profile = profileMap.get(user._id.toString());
      return {
        ...sanitizeUser(user),
        profile: profile
          ? {
              id: profile._id,
              specialization: profile.specialization,
              qualification: profile.qualification,
              experience: profile.experience,
            }
          : null,
      };
    });

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * Helper to transition a doctor's approval status safely.
 */
async function updateDoctorApproval(req, res, next, targetStatus) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor user ID.',
      });
    }

    const doctorUser = await User.findById(id).select('-password');

    if (!doctorUser || doctorUser.role !== 'doctor') {
      return res.status(404).json({
        success: false,
        message: 'Doctor account not found.',
      });
    }

    if (doctorUser.approvalStatus === targetStatus) {
      return res.status(409).json({
        success: false,
        message: `Doctor account is already ${targetStatus}.`,
      });
    }

    doctorUser.approvalStatus = targetStatus;
    await doctorUser.save();

    return res.status(200).json({
      success: true,
      message:
        targetStatus === 'approved'
          ? 'Doctor account approved successfully.'
          : 'Doctor account rejected successfully.',
      data: sanitizeUser(doctorUser),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/admin/doctors/:id/approve
 */
export function approveDoctor(req, res, next) {
  return updateDoctorApproval(req, res, next, 'approved');
}

/**
 * PATCH /api/admin/doctors/:id/reject
 */
export function rejectDoctor(req, res, next) {
  return updateDoctorApproval(req, res, next, 'rejected');
}
