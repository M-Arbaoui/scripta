const BASE = '/api'

async function req(url, opts = {}) {
  const isFormData = opts.body instanceof FormData
  const res = await fetch(BASE + url, {
    credentials: 'include',
    headers: isFormData ? {} : { 'Content-Type': 'application/json', ...opts.headers },
    ...opts,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Request failed')
  }
  return res.json()
}

export const api = {
  // Library (uploaded books)
  getBooks:   (p = {}) => req(`/books?${new URLSearchParams(p)}`),
  getBook:    (id)     => req(`/books/${id}`),
  getStats:   ()       => req('/books/stats'),
  searchLib:  (q)      => req(`/search?q=${encodeURIComponent(q)}`),
  getPdfUrl:  (id)     => `${BASE}/books/${id}/pdf`,
  getStatus:  ()       => req('/status'),

  // Discover (external APIs)
  discover:       (q)    => req(`/discover?q=${encodeURIComponent(q)}`),
  discoverDetail: (params) => req(`/discover/detail?${new URLSearchParams(params)}`),
  requestBook:    (data) => req('/discover/request', { method: 'POST', body: JSON.stringify(data) }),

  // Auth
  login:  (email, password) => req('/auth/login',  { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: ()                => req('/auth/logout', { method: 'POST' }),
  me:     ()                => req('/auth/me'),

  // Admin
  createBook: (data)     => req('/books',           { method: 'POST',   body: JSON.stringify(data) }),
  updateBook: (id, data) => req(`/books/${id}`,     { method: 'PATCH',  body: JSON.stringify(data) }),
  deleteBook: (id)       => req(`/books/${id}`,     { method: 'DELETE' }),
  adminBooks: (p = {})   => req(`/admin/books?${new URLSearchParams(p)}`),
  getRequests:()         => req('/discover/requests'),

  lookupIsbn:      (isbn) => req(`/lookup/isbn/${isbn.replace(/[-\s]/g,'')}`),
  lookupSearch:    (q)    => req(`/lookup/search?q=${encodeURIComponent(q)}`),
  lookupGutenberg: (q)    => req(`/lookup/gutenberg?q=${encodeURIComponent(q)}`),

  uploadPdf: (id, file) => {
    const fd = new FormData(); fd.append('pdf', file)
    return req(`/books/${id}/pdf`, { method: 'POST', body: fd })
  },
  getProgress:  (sid, bid) => req(`/progress?session_id=${sid}&book_id=${bid}`),
  saveProgress: (sid, bid, page, total) =>
    req('/progress', { method: 'POST', body: JSON.stringify({ session_id: sid, book_id: bid, current_page: page, total_pages: total }) }),
}
