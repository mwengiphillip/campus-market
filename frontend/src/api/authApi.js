import client from './client'

// ---- Auth ----
export async function registerUser(payload) {
  const { data } = await client.post('/auth/register', payload)
  return data
}

export async function loginUser(payload) {
  const { data } = await client.post('/auth/login', payload)
  return data
}

export async function fetchMe() {
  const { data } = await client.get('/auth/me')
  return data
}

// ---- Seller verification (admin) ----
export async function fetchPendingSellers() {
  const { data } = await client.get('/admin/sellers/pending')
  return data
}

export async function approveSeller(profileId) {
  const { data } = await client.patch(`/admin/sellers/${profileId}/approve`)
  return data
}

export async function rejectSeller(profileId, reason) {
  const { data } = await client.patch(`/admin/sellers/${profileId}/reject`, { reason })
  return data
}

export function apiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data
  if (!data) return fallback
  if (data.error) return data.error
  if (Array.isArray(data.errors) && data.errors.length > 0) return data.errors.join(', ')
  return fallback
}
