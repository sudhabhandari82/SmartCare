import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import { isValidPhone, sanitizeUser } from '../utils/validation.js';

/**
 * GET /api/doctors/me
 * Returns the authenticated doctor's safe User details and Doctor profile.
 * Authorization is scoped strictly to req.user._id from the verified JWT.
 */
export async function getMyDoctorProfile(req, res, next) {
  try {
    const profile = await Doctor.findOne({ userId: req.user._id }).lean();

    return res.status(200).json({
      success: true,
      data: {
        user: sanitizeUser(req.user),
        profile: profile
          ? {
              id: profile._id,
              userId: profile.userId,
              specialization: profile.specialization,
              qualification: profile.qualification,
              experience: profile.experience,
              bio: profile.bio || '',
              updatedAt: profile.updatedAt,
            }
          : null,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/doctors/me
 * Updates ONLY editable profile fields for the authenticated doctor.
 * Role, approvalStatus, isActive, email, and other doctors' IDs are ignored.
 */
export async function updateMyDoctorProfile(req, res, next) {
  try {
    const { name, phone, specialization, qualification, experience, bio } =
      req.body || {};

    if (!name?.trim() || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be at least 2 characters.',
      });
    }

    if (phone !== undefined && phone.trim() !== '' && !isValidPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number.',
      });
    }

    if (!specialization?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Specialization is required.',
      });
    }

    if (!qualification?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Qualification is required.',
      });
    }

    const numericExperience = Number(experience);
    if (
      experience === '' ||
      experience === undefined ||
      experience === null ||
      Number.isNaN(numericExperience) ||
      numericExperience < 0 ||
      numericExperience > 60
    ) {
      return res.status(400).json({
        success: false,
        message: 'Years of experience must be a number between 0 and 60.',
      });
    }

    if (typeof bio === 'string' && bio.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Professional description cannot exceed 1000 characters.',
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          name: name.trim(),
          phone: phone !== undefined ? phone.trim() : req.user.phone || '',
        },
      },
      { new: true, runValidators: true }
    ).select('-password');

    const updatedProfile = await Doctor.findOneAndUpdate(
      { userId: req.user._id },
      {
        $set: {
          specialization: specialization.trim(),
          qualification: qualification.trim(),
          experience: numericExperience,
          bio: typeof bio === 'string' ? bio.trim() : '',
        },
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.status(200).json({
      success: true,
      message: 'Doctor profile updated successfully.',
      data: {
        user: sanitizeUser(updatedUser),
        profile: {
          id: updatedProfile._id,
          userId: updatedProfile.userId,
          specialization: updatedProfile.specialization,
          qualification: updatedProfile.qualification,
          experience: updatedProfile.experience,
          bio: updatedProfile.bio || '',
          updatedAt: updatedProfile.updatedAt,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}
