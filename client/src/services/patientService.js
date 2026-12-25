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

export function getApprovedDoctors({ search = '', specialization = '' } = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (specialization && specialization !== 'All') {
    params.specialization = specialization;
  }
  return fetchOptionalCollection('/doctors', params);
}

export async function getActiveDepartments() {
  const { data } = await api.get('/departments');
  return data?.data || [];
}

export async function getDoctorRecommendations({
  specialization = '',
  date = '',
  search = '',
} = {}) {
  const params = {};
  if (specialization && specialization !== 'All') {
    params.specialization = specialization;
  }
  if (date) params.date = date;
  if (search.trim()) params.search = search.trim();

  const { data } = await api.get('/doctors/recommendations', { params });
  return data?.data || [];
}

export async function getDoctorAvailableSlots(doctorId, date) {
  const { data } = await api.get(
    `/doctors/${encodeURIComponent(doctorId)}/available-slots`,
    { params: date ? { date } : undefined }
  );
  return data?.data || { availableSlots: [], earliestSlot: null };
}

export async function bookAppointment(payload) {
  const { data } = await api.post('/appointments', payload);
  return data;
}

export async function cancelMyAppointment(id, reason = '') {
  const { data } = await api.patch(
    `/appointments/${encodeURIComponent(id)}/cancel`,
    { reason }
  );
  return data;
}

export function getPatientAppointments() {
  return fetchOptionalCollection('/appointments/my');
}

export function getMedicalHistory() {
  return fetchOptionalCollection('/patients/medical-history');
}

export function getPrescriptions() {
  return fetchOptionalCollection('/patients/prescriptions');
}
