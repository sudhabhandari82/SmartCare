import api from './api';

async function fetchOptionalCollection(endpoint, params) {
  try {
    const { data } = await api.get(endpoint, { params });
    const items = Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data)
        ? data
        : [];
    return { available: true, data: items };
  } catch (error) {
    if (error.response?.status === 404) {
      return { available: false, data: [] };
    }
    throw error;
  }
}

/**
 * Retrieves the authenticated doctor's User record and Doctor profile (live API).
 */
export async function getMyDoctorProfile() {
  const { data } = await api.get('/doctors/me');
  return data?.data || { user: null, profile: null };
}

/**
 * Updates editable fields on the authenticated doctor's profile (live API).
 */
export async function updateMyDoctorProfile(payload) {
  const { data } = await api.put('/doctors/me', {
    name: payload.name,
    phone: payload.phone,
    specialization: payload.specialization,
    qualification: payload.qualification,
    experience: Number(payload.experience),
    bio: payload.bio,
  });
  return data;
}

/**
 * Prepared for future GET /api/doctors/appointments backend endpoint.
 */
export function getDoctorAppointments() {
  return fetchOptionalCollection('/doctors/appointments');
}

/**
 * Prepared for future PATCH /api/doctors/appointments/:id/status endpoint.
 */
export async function updateDoctorAppointmentStatus(appointmentId, status) {
  try {
    const { data } = await api.patch(
      `/doctors/appointments/${encodeURIComponent(appointmentId)}/status`,
      { status }
    );
    return { available: true, data };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        available: false,
        message:
          'Appointment status update API is not implemented on the backend yet.',
      };
    }
    throw error;
  }
}

/**
 * Prepared for future GET /api/doctors/patients backend endpoint.
 */
export function getDoctorPatients() {
  return fetchOptionalCollection('/doctors/patients');
}

/**
 * Prepared for future GET /api/doctors/availability backend endpoint.
 */
export function getDoctorAvailability() {
  return fetchOptionalCollection('/doctors/availability');
}

/**
 * Prepared for future PUT /api/doctors/availability backend endpoint.
 */
export async function saveDoctorAvailability(periods) {
  try {
    const { data } = await api.put('/doctors/availability', { periods });
    return { available: true, data };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        available: false,
        message:
          'Availability API (PUT /api/doctors/availability) is not implemented on the backend yet. Changes were validated locally only and not persisted.',
      };
    }
    throw error;
  }
}
