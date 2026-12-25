import api from './api';

/**
 * Helper to gracefully distinguish missing (not-yet-implemented) backend
 * endpoints from real server/network failures.
 */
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
 * Retrieves authenticated patient user data from the live /api/auth/me API,
 * and checks /api/patients/profile if implemented in future phases.
 */
export async function getPatientProfile() {
  const { data: meResponse } = await api.get('/auth/me');
  const user = meResponse?.data || null;

  try {
    const { data: profileResponse } = await api.get('/patients/profile');
    return {
      user,
      profile: profileResponse?.data || null,
      profileEndpointAvailable: true,
    };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        user,
        profile: null,
        profileEndpointAvailable: false,
      };
    }
    throw error;
  }
}

/**
 * Prepared for future PUT /api/patients/profile backend integration.
 */
export async function updatePatientProfile(payload) {
  try {
    const { data } = await api.put('/patients/profile', payload);
    return { available: true, data };
  } catch (error) {
    if (error.response?.status === 404) {
      return {
        available: false,
        message:
          'Profile update API (PUT /api/patients/profile) is not implemented on the backend yet. No changes were saved.',
      };
    }
    throw error;
  }
}

/**
 * Prepared for future GET /api/doctors backend endpoint.
 */
export function getApprovedDoctors({ search = '', specialization = '' } = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (specialization && specialization !== 'All') {
    params.specialization = specialization;
  }
  return fetchOptionalCollection('/doctors', params);
}

/**
 * Prepared for future GET /api/patients/appointments backend endpoint.
 */
export function getPatientAppointments() {
  return fetchOptionalCollection('/patients/appointments');
}

/**
 * Prepared for future GET /api/patients/medical-history backend endpoint.
 */
export function getMedicalHistory() {
  return fetchOptionalCollection('/patients/medical-history');
}

/**
 * Prepared for future GET /api/patients/prescriptions backend endpoint.
 */
export function getPrescriptions() {
  return fetchOptionalCollection('/patients/prescriptions');
}
