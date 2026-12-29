const API_BASE = import.meta.env.VITE_API_URL || '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('hub_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const checkHealth = () => request('/health');

export const loginUser = (credentials) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });

export const registerUser = (payload) =>
  request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });

export const fetchCurrentUser = () => request('/auth/me');

export const fetchUsers = () => request('/auth/users');

export async function fetchApplications({ category = 'All', search = '' } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (search) params.set('search', search);
  const qs = params.toString();
  const data = await request(`/applications${qs ? `?${qs}` : ''}`);
  return data.applications || [];
}

export const createApplication = (payload) =>
  request('/applications', { method: 'POST', body: JSON.stringify(payload) });

export const updateApplicationStatus = (id, status) =>
  request(`/applications/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

export const logAppLaunch = (id) =>
  request(`/applications/${id}/launch`, { method: 'POST', body: JSON.stringify({}) });

export const grantAppAccess = (payload) =>
  request('/access', { method: 'POST', body: JSON.stringify(payload) });

export const revokeAppAccess = (userId, applicationId) =>
  request(`/access/${userId}/${applicationId}`, { method: 'DELETE' });

export const fetchHrmsEmployees = () => request('/hrms/employees');

export const fetchHrmsLeaves = () => request('/hrms/leaves');

export const applyHrmsLeave = (payload) =>
  request('/hrms/leaves', { method: 'POST', body: JSON.stringify(payload) });

export const updateHrmsLeaveStatus = (id, status) =>
  request(`/hrms/leaves/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

export const fetchAttendance = () => request('/hrms/attendance');

export const clockInToday = () =>
  request('/hrms/attendance/clock-in', { method: 'POST', body: JSON.stringify({}) });

export const clockOutToday = () =>
  request('/hrms/attendance/clock-out', { method: 'POST', body: JSON.stringify({}) });

export const updateAttendanceHours = (id, total_hours) =>
  request(`/hrms/attendance/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ total_hours }),
  });

export const fetchPayroll = (month) =>
  request(`/hrms/payroll?month=${encodeURIComponent(month)}`);

export const updateEmployeeSalary = (userId, payload) =>
  request(`/hrms/salary/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const generatePayrollForMonth = (month) =>
  request('/hrms/payroll/generate', {
    method: 'POST',
    body: JSON.stringify({ month }),
  });
