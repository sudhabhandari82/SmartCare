import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import generateToken from '../utils/generateToken.js';
import {
  isValidEmail,
  isValidPhone,
  sanitizeUser,
} from '../utils/validation.js';

const SALT_ROUNDS = 12;
const VALID_GENDERS = ['female', 'male', 'other', 'prefer-not-to-say'];

/**
 * POST /api/auth/register/patient
 * Public patient self-registration. Role is always forced to 'patient'.
 */
export async function registerPatient(req, res, next) {
  try {
    const { name, email, phone, password, dateOfBirth, gender, address } =
      req.body || {};

    if (
      !name?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !password ||
      !dateOfBirth ||
      !gender?.trim() ||
      !address?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'All patient registration fields are required.',
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (!isValidPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number.',
      });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
    }

    const parsedDob = new Date(dateOfBirth);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(parsedDob.getTime()) || parsedDob > today) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid date of birth not in the future.',
      });
    }

    const normalizedGender = gender.trim().toLowerCase();
    if (!VALID_GENDERS.includes(normalizedGender)) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid gender option.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role: 'patient',
      isActive: true,
      approvalStatus: 'approved',
    });

    let profile;
    try {
      profile = await Patient.create({
        userId: user._id,
        dateOfBirth: parsedDob,
        gender: normalizedGender,
        address: address.trim(),
      });
    } catch (profileError) {
      await User.findByIdAndDelete(user._id);
      throw profileError;
    }

    return res.status(201).json({
      success: true,
      message: 'Patient account registered successfully.',
      data: {
        user: sanitizeUser(user),
        profile: {
          id: profile._id,
          userId: profile.userId,
          dateOfBirth: profile.dateOfBirth,
          gender: profile.gender,
          address: profile.address,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/register/doctor
 * Public doctor application. Role is forced to 'doctor' and approvalStatus to 'pending'.
 */
export async function registerDoctor(req, res, next) {
  try {
    const {
      name,
      email,
      phone,
      specialization,
      qualification,
      experience,
      password,
    } = req.body || {};

    if (
      !name?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !specialization?.trim() ||
      !qualification?.trim() ||
      experience === undefined ||
      experience === null ||
      experience === '' ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'All doctor registration fields are required.',
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (!isValidPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number.',
      });
    }

    const numericExperience = Number(experience);
    if (
      Number.isNaN(numericExperience) ||
      numericExperience < 0 ||
      numericExperience > 60
    ) {
      return res.status(400).json({
        success: false,
        message: 'Years of experience must be a number between 0 and 60.',
      });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role: 'doctor',
      isActive: true,
      approvalStatus: 'pending',
    });

    let profile;
    try {
      profile = await Doctor.create({
        userId: user._id,
        specialization: specialization.trim(),
        qualification: qualification.trim(),
        experience: numericExperience,
      });
    } catch (profileError) {
      await User.findByIdAndDelete(user._id);
      throw profileError;
    }

    return res.status(201).json({
      success: true,
      message:
        'Doctor registration submitted. Administrator approval is required before you can log in.',
      data: {
        user: sanitizeUser(user),
        profile: {
          id: profile._id,
          userId: profile.userId,
          specialization: profile.specialization,
          qualification: profile.qualification,
          experience: profile.experience,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticates patients, approved doctors, and admins and issues a JWT.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+password'
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is inactive. Please contact the administrator.',
      });
    }

    if (user.role === 'doctor') {
      if (user.approvalStatus === 'pending') {
        return res.status(403).json({
          success: false,
          message:
            'Your doctor account is pending administrator approval. Please wait until it is approved.',
        });
      }

      if (user.approvalStatus === 'rejected') {
        return res.status(403).json({
          success: false,
          message:
            'Your doctor account application was rejected. Please contact the administrator.',
        });
      }
    }

    const token = generateToken({ userId: user._id, role: user.role });

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns basic profile for the currently authenticated user.
 */
export function getMe(req, res) {
  return res.status(200).json({
    success: true,
    data: sanitizeUser(req.user),
  });
}
