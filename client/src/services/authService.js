import api from './api';

export async function loginRequest({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function registerPatientRequest(payload) {
  const { data } = await api.post('/auth/register/patient', {
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    password: payload.password,
    dateOfBirth: payload.dateOfBirth,
    gender: payload.gender,
    address: payload.address,
  });
  return data;
}

export async function registerDoctorRequest(payload) {
  const { data } = await api.post('/auth/register/doctor', {
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    specialization: payload.specialization,
    qualification: payload.qualification,
    experience: Number(payload.experience),
    password: payload.password,
  });
  return data;
}

export async function getCurrentUserRequest() {
  const { data } = await api.get('/auth/me');
  return data;
}
