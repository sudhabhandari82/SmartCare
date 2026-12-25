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

export async function getMyDoctorProfile() {
  const { data } = await api.get('/doctors/me');
  return data?.data || { user: null, profile: null };
}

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

export function getDoctorAppointments() {
  return fetchOptionalCollection('/appointments/doctor');
}

export async function acceptDoctorAppointment(id) {
  const { data } = await api.patch(`/appointments/${encodeURIComponent(id)}/accept`);
  return data;
}

export async function rejectDoctorAppointment(id, reason) {
  const { data } = await api.patch(`/appointments/${encodeURIComponent(id)}/reject`, {
    reason,
  });
  return data;
}

export async function completeDoctorAppointment(id) {
  const { data } = await api.patch(`/appointments/${encodeURIComponent(id)}/complete`);
  return data;
}

export function getDoctorPatients() {
  return fetchOptionalCollection('/doctors/patients');
}

export function getDoctorAvailability() {
  return fetchOptionalCollection('/doctors/availability');
}

export async function saveDoctorAvailability(periods) {
  const { data } = await api.put('/doctors/availability', { periods });
  return { available: true, data };
}
