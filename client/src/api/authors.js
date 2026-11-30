import { request } from './http.js';

export async function fetchAuthors({ signal } = {}) {
  return request('/authors', { signal });
}

export async function fetchAuthorById(id, { signal } = {}) {
  return request(`/authors/${id}`, { signal });
}

export async function createAuthor(payload) {
  return request('/authors', {
    method: 'POST',
    body: payload
  });
}

export async function updateAuthor(id, payload) {
  return request(`/authors/${id}`, {
    method: 'PATCH',
    body: payload
  });
}

export async function deleteAuthor(id) {
  return request(`/authors/${id}`, {
    method: 'DELETE'
  });
}
