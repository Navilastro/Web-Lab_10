import { request } from './http.js';

export async function fetchBooks(params = {}, { signal } = {}) {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      searchParams.set(key, String(value).trim());
    }
  }

  const queryString = searchParams.toString();
  const path = queryString ? `/books?${queryString}` : '/books';

  const { data, headers } = await request(path, {
    signal,
    includeHeaders: true
  });

  const rawTotal = headers.get('X-Total-Count');
  const parsedTotal = rawTotal !== null ? Number(rawTotal) : NaN;
  const totalCount = Number.isFinite(parsedTotal)
    ? parsedTotal
    : Array.isArray(data)
      ? data.length
      : 0;

  return {
    books: Array.isArray(data) ? data : [],
    totalCount
  };
}

export async function fetchBookById(id, { signal } = {}) {
  return request(`/books/${id}`, { signal });
}

export async function createBook(payload) {
  return request('/books', {
    method: 'POST',
    body: payload
  });
}

export async function replaceBook(id, payload) {
  return request(`/books/${id}`, {
    method: 'PUT',
    body: payload
  });
}

export async function updateBook(id, payload) {
  return request(`/books/${id}`, {
    method: 'PATCH',
    body: payload
  });
}

export async function deleteBook(id) {
  return request(`/books/${id}`, {
    method: 'DELETE'
  });
}

export async function fetchStats({ signal } = {}) {
  return request('/stats', { signal });
}
