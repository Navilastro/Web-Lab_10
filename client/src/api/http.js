const API_BASE = import.meta.env?.VITE_API_URL || 'http://localhost:3000/api';

export async function request(path, options = {}) {
  const { method = 'GET', body, signal, includeHeaders = false } = options;
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal
  });

  let data = null;
  if (response.status !== 204) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.details = Array.isArray(data?.details) ? data.details : [];
    throw error;
  }

  if (includeHeaders) {
    return {
      data,
      headers: response.headers,
      status: response.status
    };
  }

  return data;
}
