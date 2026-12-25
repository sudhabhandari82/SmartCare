import mongoose from 'mongoose';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Department from '../models/Department.js';
import Appointment from '../models/Appointment.js';
import { sanitizeUser } from '../utils/validation.js';

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatAppointmentAdmin(appointment) {
  return {
    id: appointment._id,
    patientId: appointment.patientId?._id || appointment.patientId,
    patientName: appointment.patientId?.name || 'Unknown Patient',
    patientEmail: appointment.patientId?.email || '',
    doctorId: appointment.doctorId?._id || appointment.doctorId,
    doctorName: appointment.doctorId?.name || 'Unknown Doctor',
    doctorEmail: appointment.doctorId?.email || '',
    department: appointment.department,
    date: appointment.date,
    timeSlot: appointment.timeSlot,
    priority: appointment.priority,
    status: appointment.status,
    reason: appointment.reason || '',
    cancellationReason: appointment.cancellationReason || '',
    cancelledAt: appointment.cancelledAt || null,
    createdAt: appointment.createdAt,
  };
}

/**
 * GET /api/admin/stats
 * Returns real aggregate counts, recent activity, and chart datasets.
 */
export async function getDashboardStats(_req, res, next) {
  try {
    const [
      totalPatients,
      totalDoctors,
      approvedDoctors,
      pendingDoctors,
      totalAppointments,
      pendingAppointments,
      acceptedAppointments,
      completedAppointments,
      cancelledAppointments,
      rejectedAppointments,
      recentPatientsRaw,
      recentAppointmentsRaw,
      pendingDoctorAlertsRaw,
      patientTrendRaw,
    ] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      User.countDocuments({ role: 'doctor' }),
      User.countDocuments({ role: 'doctor', approvalStatus: 'approved' }),
      User.countDocuments({ role: 'doctor', approvalStatus: 'pending' }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'accepted' }),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.countDocuments({ status: 'rejected' }),
      User.find({ role: 'patient' })
        .select('name email isActive createdAt role')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Appointment.find()
        .populate('patientId', 'name email')
        .populate('doctorId', 'name email')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      User.find({ role: 'doctor', approvalStatus: 'pending' })
        .select('name email createdAt role approvalStatus isActive')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      User.aggregate([
        { $match: { role: 'patient' } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
    ]);

    const pendingDoctorIds = pendingDoctorAlertsRaw.map((item) => item._id);
    const pendingProfiles = await Doctor.find({
      userId: { $in: pendingDoctorIds },
    }).lean();
    const pendingProfileMap = new Map(
      pendingProfiles.map((p) => [p.userId.toString(), p])
    );

    const pendingDoctorAlerts = pendingDoctorAlertsRaw.map((doc) => ({
      id: doc._id,
      name: doc.name,
      email: doc.email,
      specialization:
        pendingProfileMap.get(doc._id.toString())?.specialization || 'General',
      createdAt: doc.createdAt,
    }));

    const appointmentsByStatus = [
      { status: 'Pending', count: pendingAppointments },
      { status: 'Accepted', count: acceptedAppointments },
      { status: 'Completed', count: completedAppointments },
      { status: 'Cancelled', count: cancelledAppointments },
      { status: 'Rejected', count: rejectedAppointments },
    ];

    const patientRegistrations = patientTrendRaw.map((entry) => ({
      label: `${MONTH_LABELS[(entry._id.month || 1) - 1]} ${entry._id.year}`,
      patients: entry.count,
    }));

    return res.status(200).json({
      success: true,
      data: {
        counts: {
          totalPatients,
          totalDoctors,
          approvedDoctors,
          pendingDoctors,
          totalAppointments,
          pendingAppointments,
          acceptedAppointments,
          completedAppointments,
          cancelledAppointments,
        },
        appointmentsByStatus,
        patientRegistrations,
        recentPatients: recentPatientsRaw.map((p) => ({
          id: p._id,
          name: p.name,
          email: p.email,
          isActive: p.isActive,
          createdAt: p.createdAt,
        })),
        recentAppointments: recentAppointmentsRaw.map(formatAppointmentAdmin),
        pendingDoctorAlerts,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/admin/doctors
 * Lists all registered doctors with optional search, specialization, and status filters.
 */
export async function getAllDoctors(req, res, next) {
  try {
    const { search = '', specialization = '', approvalStatus = '' } = req.query;

    const userFilter = { role: 'doctor' };
    if (['pending', 'approved', 'rejected'].includes(approvalStatus)) {
      userFilter.approvalStatus = approvalStatus;
    }
    if (search.trim()) {
      userFilter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const doctors = await User.find(userFilter)
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    const userIds = doctors.map((d) => d._id);
    const profiles = await Doctor.find({ userId: { $in: userIds } }).lean();
    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

    let data = doctors.map((user) => {
      const profile = profileMap.get(user._id.toString());
      return {
        ...sanitizeUser(user),
        profile: profile
          ? {
              id: profile._id,
              specialization: profile.specialization,
              qualification: profile.qualification,
              experience: profile.experience,
              bio: profile.bio || '',
            }
          : null,
      };
    });

    if (specialization && specialization !== 'All') {
      data = data.filter(
        (item) => item.profile?.specialization === specialization
      );
    }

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
 * GET /api/admin/doctors/pending (Phase 6 endpoint preserved)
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

export function approveDoctor(req, res, next) {
  return updateDoctorApproval(req, res, next, 'approved');
}

export function rejectDoctor(req, res, next) {
  return updateDoctorApproval(req, res, next, 'rejected');
}

/**
 * PATCH /api/admin/doctors/:id/status
 * Activates or deactivates a doctor account without deleting records.
 */
export async function updateDoctorStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor user ID.',
      });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive boolean value is required.',
      });
    }

    const doctorUser = await User.findById(id).select('-password');
    if (!doctorUser || doctorUser.role !== 'doctor') {
      return res.status(404).json({
        success: false,
        message: 'Doctor account not found.',
      });
    }

    doctorUser.isActive = isActive;
    await doctorUser.save();

    return res.status(200).json({
      success: true,
      message: isActive
        ? 'Doctor account activated successfully.'
        : 'Doctor account deactivated successfully.',
      data: sanitizeUser(doctorUser),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/admin/patients
 * Lists registered patients with administrative info and basic appointment summary.
 * Never exposes passwords or private medical notes.
 */
export async function getAllPatients(req, res, next) {
  try {
    const { search = '' } = req.query;
    const filter = { role: 'patient' };

    if (search.trim()) {
      const regex = { $regex: escapeRegex(search.trim()), $options: 'i' };
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const patients = await User.find(filter)
      .select('name email phone role isActive createdAt')
      .sort({ createdAt: -1 })
      .lean();

    const patientIds = patients.map((p) => p._id);
    const appointmentSummaries = await Appointment.find({
      patientId: { $in: patientIds },
    })
      .select('patientId doctorId department date timeSlot status')
      .populate('doctorId', 'name')
      .sort({ date: -1 })
      .lean();

    const historyMap = new Map();
    for (const appt of appointmentSummaries) {
      const key = appt.patientId.toString();
      if (!historyMap.has(key)) historyMap.set(key, []);
      historyMap.get(key).push({
        id: appt._id,
        doctorName: appt.doctorId?.name || 'Doctor',
        department: appt.department,
        date: appt.date,
        timeSlot: appt.timeSlot,
        status: appt.status,
      });
    }

    const data = patients.map((patient) => {
      const history = historyMap.get(patient._id.toString()) || [];
      return {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone || '',
        isActive: patient.isActive,
        createdAt: patient.createdAt,
        appointmentCount: history.length,
        appointmentHistory: history.slice(0, 10),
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
 * PATCH /api/admin/patients/:id/status
 * Activates or deactivates a patient account.
 */
export async function updatePatientStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid patient user ID.',
      });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive boolean value is required.',
      });
    }

    const patientUser = await User.findById(id).select('-password');
    if (!patientUser || patientUser.role !== 'patient') {
      return res.status(404).json({
        success: false,
        message: 'Patient account not found.',
      });
    }

    patientUser.isActive = isActive;
    await patientUser.save();

    return res.status(200).json({
      success: true,
      message: isActive
        ? 'Patient account activated successfully.'
        : 'Patient account deactivated successfully.',
      data: sanitizeUser(patientUser),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/admin/departments
 */
export async function getDepartments(_req, res, next) {
  try {
    const departments = await Department.find().sort({ name: 1 }).lean();
    return res.status(200).json({
      success: true,
      count: departments.length,
      data: departments.map((dept) => ({
        id: dept._id,
        name: dept.name,
        description: dept.description,
        icon: dept.icon,
        isActive: dept.isActive,
        createdAt: dept.createdAt,
        updatedAt: dept.updatedAt,
      })),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/admin/departments
 */
export async function createDepartment(req, res, next) {
  try {
    const { name, description, icon } = req.body || {};

    if (!name?.trim() || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Department name must be at least 2 characters.',
      });
    }

    if (!description?.trim() || description.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Department description must be at least 5 characters.',
      });
    }

    const normalized = name.trim().toLowerCase();
    const duplicate = await Department.findOne({ nameLower: normalized });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: `A department named "${name.trim()}" already exists.`,
      });
    }

    const department = await Department.create({
      name: name.trim(),
      description: description.trim(),
      icon: icon?.trim() || 'Stethoscope',
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Department created successfully.',
      data: {
        id: department._id,
        name: department.name,
        description: department.description,
        icon: department.icon,
        isActive: department.isActive,
        createdAt: department.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/admin/departments/:id
 */
export async function updateDepartment(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, icon } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid department ID.',
      });
    }

    if (!name?.trim() || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Department name must be at least 2 characters.',
      });
    }

    if (!description?.trim() || description.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Department description must be at least 5 characters.',
      });
    }

    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found.',
      });
    }

    const normalized = name.trim().toLowerCase();
    const duplicate = await Department.findOne({
      nameLower: normalized,
      _id: { $ne: id },
    });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: `Another department named "${name.trim()}" already exists.`,
      });
    }

    department.name = name.trim();
    department.description = description.trim();
    department.icon = icon?.trim() || department.icon;
    await department.save();

    return res.status(200).json({
      success: true,
      message: 'Department updated successfully.',
      data: {
        id: department._id,
        name: department.name,
        description: department.description,
        icon: department.icon,
        isActive: department.isActive,
        updatedAt: department.updatedAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/admin/departments/:id/status
 */
export async function updateDepartmentStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid department ID.',
      });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive boolean value is required.',
      });
    }

    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found.',
      });
    }

    department.isActive = isActive;
    await department.save();

    return res.status(200).json({
      success: true,
      message: isActive
        ? 'Department activated successfully.'
        : 'Department deactivated successfully.',
      data: {
        id: department._id,
        name: department.name,
        description: department.description,
        icon: department.icon,
        isActive: department.isActive,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/admin/appointments
 */
export async function getAllAppointments(req, res, next) {
  try {
    const { search = '', doctorId = '', patientId = '', status = '', date = '' } =
      req.query;

    const filter = {};
    if (
      ['pending', 'accepted', 'rejected', 'completed', 'cancelled'].includes(
        status
      )
    ) {
      filter.status = status;
    }

    if (doctorId && mongoose.isValidObjectId(doctorId)) {
      filter.doctorId = doctorId;
    }

    if (patientId && mongoose.isValidObjectId(patientId)) {
      filter.patientId = patientId;
    }

    if (date) {
      const start = new Date(date);
      if (!Number.isNaN(start.getTime())) {
        start.setUTCHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setUTCDate(end.getUTCDate() + 1);
        filter.date = { $gte: start, $lt: end };
      }
    }

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name email')
      .sort({ date: -1, createdAt: -1 })
      .lean();

    let data = appointments.map(formatAppointmentAdmin);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      data = data.filter(
        (item) =>
          item.patientName.toLowerCase().includes(q) ||
          item.doctorName.toLowerCase().includes(q) ||
          item.department.toLowerCase().includes(q)
      );
    }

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
 * PATCH /api/admin/appointments/:id/cancel
 */
export async function cancelAppointment(req, res, next) {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID.',
      });
    }

    if (!reason?.trim() || reason.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a cancellation reason (minimum 5 characters).',
      });
    }

    const appointment = await Appointment.findById(id)
      .populate('patientId', 'name email')
      .populate('doctorId', 'name email');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.status === 'cancelled') {
      return res.status(409).json({
        success: false,
        message: 'Appointment is already cancelled.',
      });
    }

    if (appointment.status === 'completed') {
      return res.status(409).json({
        success: false,
        message: 'Completed appointments cannot be cancelled.',
      });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = reason.trim();
    appointment.cancelledBy = req.user._id;
    appointment.cancelledAt = new Date();
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      data: formatAppointmentAdmin(appointment),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/admin/reports
 * Basic real MongoDB aggregation reports for doctors and departments.
 */
export async function getReports(_req, res, next) {
  try {
    const [
      total,
      completed,
      cancelled,
      pending,
      accepted,
      rejected,
      doctorAgg,
      departmentAgg,
    ] = await Promise.all([
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'accepted' }),
      Appointment.countDocuments({ status: 'rejected' }),
      Appointment.aggregate([
        { $group: { _id: '$doctorId', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'doctor',
          },
        },
        { $unwind: { path: '$doctor', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            doctorId: '$_id',
            name: { $ifNull: ['$doctor.name', 'Unknown Doctor'] },
            count: 1,
          },
        },
        { $sort: { count: -1 } },
      ]),
      Appointment.aggregate([
        { $group: { _id: '$department', count: { $sum: 1 } } },
        {
          $project: {
            _id: 0,
            department: { $ifNull: ['$_id', 'Unspecified'] },
            count: 1,
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          total,
          completed,
          cancelled,
          pending,
          accepted,
          rejected,
        },
        doctorWise: doctorAgg,
        departmentWise: departmentAgg,
      },
    });
  } catch (error) {
    return next(error);
  }
}
