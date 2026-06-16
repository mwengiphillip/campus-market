import client from './client'

// ---- Products (public + seller) ----
export async function fetchProducts(params = {}) {
  const { data } = await client.get('/products', { params })
  return data
}

export async function fetchProduct(id) {
  const { data } = await client.get(`/products/${id}`)
  return data
}

export async function fetchMyProducts() {
  const { data } = await client.get('/products/mine')
  return data
}

export async function createProduct(payload) {
  const { data } = await client.post('/products', payload)
  return data
}

export async function updateProduct(id, payload) {
  const { data } = await client.put(`/products/${id}`, payload)
  return data
}

export async function deleteProduct(id) {
  const { data } = await client.delete(`/products/${id}`)
  return data
}

// ---- Suppliers + links ----
export async function fetchSuppliers() {
  const { data } = await client.get('/suppliers')
  return data
}

export async function createSupplier(payload) {
  const { data } = await client.post('/suppliers', payload)
  return data
}

export async function linkSupplier(productId, supplierId, priority) {
  const { data } = await client.post(`/products/${productId}/suppliers`, { supplierId, priority })
  return data
}

export async function unlinkSupplier(productId, linkId) {
  const { data } = await client.delete(`/products/${productId}/suppliers/${linkId}`)
  return data
}

// ---- Orders ----
export async function placeOrder(payload) {
  const { data } = await client.post('/orders', payload)
  return data
}

export async function fetchMyOrders() {
  const { data } = await client.get('/orders')
  return data
}

export async function fetchSellerOrders() {
  const { data } = await client.get('/orders/seller/incoming')
  return data
}
