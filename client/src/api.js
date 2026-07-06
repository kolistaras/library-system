const API_URL = 'http://localhost:4000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || 'Сталася помилка запиту');
  }

  return data;
}

export const api = {
  // книги
  getBooks: (q) => request(`/books${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  createBook: (payload) =>
    request('/books', { method: 'POST', body: JSON.stringify(payload) }),
  updateBook: (id, payload) =>
    request(`/books/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBook: (id) => request(`/books/${id}`, { method: 'DELETE' }),

  // читачі
  getReaders: (q) => request(`/readers${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  createReader: (payload) =>
    request('/readers', { method: 'POST', body: JSON.stringify(payload) }),
  deleteReader: (id) => request(`/readers/${id}`, { method: 'DELETE' }),

  // видача/повернення
  getLoans: (status) => request(`/loans${status ? `?status=${status}` : ''}`),
  issueLoan: (payload) =>
    request('/loans', { method: 'POST', body: JSON.stringify(payload) }),
  returnLoan: (id) => request(`/loans/${id}/return`, { method: 'POST' }),

  // статистика
  getStats: () => request('/stats'),
};
