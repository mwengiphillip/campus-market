import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import {
  fetchMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  fetchSuppliers,
  createSupplier,
  linkSupplier,
  unlinkSupplier,
} from '../../api/catalogApi'
import { apiErrorMessage } from '../../api/authApi'

const KES = new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' })
const emptyForm = { name: '', category: '', price: '', description: '', stockStatus: 'in_stock' }

export default function SellerProductsPage() {
  const [products, setProducts] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)

  const [newSupplier, setNewSupplier] = useState({ name: '', contactPhone: '', contactEmail: '' })

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const [{ products }, { suppliers }] = await Promise.all([fetchMyProducts(), fetchSuppliers()])
      setProducts(products)
      setSuppliers(suppliers)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load your products.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function startEdit(product) {
    setEditingId(product.id)
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      description: product.description || '',
      stockStatus: product.stockStatus,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function saveProduct(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const payload = { ...form, price: Number(form.price) }
      if (editingId) {
        await updateProduct(editingId, payload)
      } else {
        await createProduct(payload)
      }
      resetForm()
      await load()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save the product.'))
    } finally {
      setSaving(false)
    }
  }

  async function remove(id) {
    if (!window.confirm('Remove this product from your storefront?')) return
    try {
      await deleteProduct(id)
      await load()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not delete the product.'))
    }
  }

  async function addSupplier(e) {
    e.preventDefault()
    if (!newSupplier.name.trim()) return
    try {
      await createSupplier(newSupplier)
      setNewSupplier({ name: '', contactPhone: '', contactEmail: '' })
      await load()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not add the supplier.'))
    }
  }

  async function handleLink(productId, supplierId) {
    if (!supplierId) return
    try {
      await linkSupplier(productId, supplierId)
      await load()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not link the supplier.'))
    }
  }

  async function handleUnlink(productId, linkId) {
    try {
      await unlinkSupplier(productId, linkId)
      await load()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not unlink the supplier.'))
    }
  }

  const inputClass =
    'mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500'

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-xl font-semibold text-slate-900">My products</h1>

        {error && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        )}

        {/* Create / edit form */}
        <form onSubmit={saveProduct} className="mt-6 grid gap-4 rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-medium text-slate-900">{editingId ? 'Edit product' : 'Add a product'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Name
              <input className={inputClass} value={form.name} required
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Category
              <input className={inputClass} value={form.category} required
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Price (KES)
              <input type="number" min="0" step="0.01" className={inputClass} value={form.price} required
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Stock status
              <select className={inputClass} value={form.stockStatus}
                onChange={(e) => setForm((f) => ({ ...f, stockStatus: e.target.value }))}>
                <option value="in_stock">In stock</option>
                <option value="out_of_stock">Out of stock</option>
                <option value="made_to_order">Made to order</option>
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Description
            <textarea className={inputClass} rows={2} value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </label>
          <div className="flex gap-3">
            <button type="submit" disabled={saving}
              className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 disabled:opacity-60">
              {saving ? 'Saving...' : editingId ? 'Update product' : 'Add product'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:border-slate-400">
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Suppliers */}
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-medium text-slate-900">Suppliers</h2>
          <p className="text-sm text-slate-500">Register suppliers, then link them to products below.</p>
          <form onSubmit={addSupplier} className="mt-3 flex flex-wrap gap-2">
            <input className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Supplier name" value={newSupplier.name}
              onChange={(e) => setNewSupplier((s) => ({ ...s, name: e.target.value }))} />
            <input className="rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Phone" value={newSupplier.contactPhone}
              onChange={(e) => setNewSupplier((s) => ({ ...s, contactPhone: e.target.value }))} />
            <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Add</button>
          </form>
          {suppliers.length > 0 && (
            <p className="mt-3 text-sm text-slate-500">
              Registered: {suppliers.map((s) => s.name).join(', ')}
            </p>
          )}
        </div>

        {/* Product list */}
        <h2 className="mt-8 font-medium text-slate-900">Your listings</h2>
        {loading ? (
          <p className="mt-3 text-sm text-slate-500">Loading...</p>
        ) : products.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No products yet — add your first one above.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {products.map((product) => (
              <div key={product.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-slate-900">{product.name}</p>
                    <p className="text-sm text-slate-500">
                      {product.category} · {KES.format(Number(product.price))} · {product.stockStatus.replace(/_/g, ' ')}
                      {!product.isActive && ' · (hidden)'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(product)} className="text-sm font-medium text-slate-600 hover:text-slate-900">Edit</button>
                    <button onClick={() => remove(product.id)} className="text-sm font-medium text-red-600 hover:underline">Delete</button>
                  </div>
                </div>

                {/* Supplier links */}
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs uppercase tracking-wide text-slate-400">Suppliers:</span>
                    {product.supplierLinks?.length ? (
                      product.supplierLinks.map((link) => (
                        <span key={link.id} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                          {link.supplier.name}
                          <button onClick={() => handleUnlink(product.id, link.id)} className="text-slate-400 hover:text-red-600">×</button>
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">none linked</span>
                    )}
                    {suppliers.length > 0 && (
                      <select
                        defaultValue=""
                        onChange={(e) => { handleLink(product.id, e.target.value); e.target.value = '' }}
                        className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                      >
                        <option value="" disabled>+ link supplier</option>
                        {suppliers.map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
