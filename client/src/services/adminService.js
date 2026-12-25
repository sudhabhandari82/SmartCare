import api from './api';

export async function getAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data?.data;
}

export async function getAdminDoctors(params = {}) {
  const { data } = await api.get('/admin/doctors', { params });
  return data?.data || [];
}

export async function approveDoctor(id) {
  const { data } = await api.patch(`/admin/doctors/${encodeURIComponent(id)}/approve`);
  return data;
}

export async function rejectDoctor(id) {
  const { data } = await api.patch(`/admin/doctors/${encodeURIComponent(id)}/reject`);
  return data;
}

export async function updateDoctorStatus(id, isActive) {
  const { data } = await api.patch(
    `/admin/doctors/${encodeURIComponent(id)}/status`,
    { isActive }
  );
  return data;
}

export async function getAdminPatients(params = {}) {
  const { data } = await api.get('/admin/patients', { params });
  return data?.data || [];
}

export async function updatePatientStatus(id, isActive) {
  const { data } = await api.patch(
    `/admin/patients/${encodeURIComponent(id)}/status`,
    { isActive }
  );
  return data;
}

export async function getAdminDepartments() {
  const { data } = await api.get('/admin/departments');
  return data?.data || [];
}

export async function createDepartment(payload) {
  const { data } = await api.post('/admin/departments', payload);
  return data;
}

export async function updateDepartment(id, payload) {
  const { data } = await api.put(
    `/admin/departments/${encodeURIComponent(id)}`,
    payload
  );
  return data;
}

export async function updateDepartmentStatus(id, isActive) {
  const { data } = await api.patch(
    `/admin/departments/${encodeURIComponent(id)}/status`,
    { isActive }
  );
  return data;
}

export async function getAdminAppointments(params = {}) {
  const { data } = await api.get('/admin/appointments', { params });
  return data?.data || [];
}

export async function updateAppointmentPriority(id, priority) {
  const { data } = await api.patch(
    `/admin/appointments/${encodeURIComponent(id)}/priority`,
    { priority }
  );
  return data;
}

export async function getPriorityQueue() {
  const { data } = await api.get('/admin/appointments/priority-queue');
  return data;
}

export async function cancelAppointment(id, reason) {
  const { data } = await api.patch(
    `/admin/appointments/${encodeURIComponent(id)}/cancel`,
    { reason }
  );
  return data;
}

export async function getAdminReports() {
  const { data } = await api.get('/admin/reports');
  return data?.data;
}
