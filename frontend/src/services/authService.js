import { apiRequest } from './apiClient';

export async function registerUser(payload) {
  const res = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function loginUser(payload) {
  const res = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function forgotPassword(email) {
  return apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function fetchCurrentUser() {
  const res = await apiRequest('/api/auth/me');
  return res.data.user;
}

export async function updateProfile(payload) {
  const res = await apiRequest('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res.data.user;
}

export async function changePassword(payload) {
  return apiRequest('/api/auth/password', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
