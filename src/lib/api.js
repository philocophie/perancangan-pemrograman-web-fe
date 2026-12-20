const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

async function request(path, options = {}, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(', ')
      : data.message || 'Terjadi kesalahan';
    throw new Error(message);
  }
  return data;
}

export function register(username, password) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function login(username, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function getTasks(token) {
  return request('/tasks', { method: 'GET' }, token);
}

export function createTask(token, task) {
  return request('/tasks', { method: 'POST', body: JSON.stringify(task) }, token);
}
