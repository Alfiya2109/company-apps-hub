const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function fetchApplications({ category = 'All', search = '' } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (search) params.set('search', search);

  const queryString = params.toString();
  const url = `${API_BASE}/applications${queryString ? `?${queryString}` : ''}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to fetch applications');
  }
  const data = await res.json();
  return data.applications || [];
}

export async function createApplication(payload) {
  const res = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to create application');
  }
  return data.application;
}

export async function logAppLaunch(id) {
  await fetch(`${API_BASE}/applications/${id}/launch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
}
