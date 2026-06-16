import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { fetchProduct } from '../api/catalogApi'
import { apiErrorMessage } from '../api/authApi'
import { useCart } from '../context/CartContext'

const KES = new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' })
const STOCK_LABELS = {
  in_stock: 'In stock',
  out_of_stock: 'Out of stock',
  made_to_order: 'Made to order',
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    setLoading(true)
    fetchProduct(id)
      .then(({ product }) => setProduct(product))
      .catch((err) => setError(apiErrorMessage(err, 'Could not load this product.')))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-10">
        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : error ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            <div className="flex h-64 items-center justify-center rounded-lg bg-slate-100 text-6xl">🛍️</div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">{product.category}</p>
              <h1 className="mt-1 text-2xl font-semibold text-slate-900">{product.name}</h1>
              <p className="mt-1 text-sm text-slate-500">
                Sold by {product.seller?.businessName}
                {product.seller?.campusLocation ? ` · ${product.seller.campusLocation}` : ''}
              </p>
              <p className="mt-4 text-2xl font-semibold text-slate-900">
                {KES.format(Number(product.price))}
              </p>
              <p className="mt-1 text-sm text-slate-500">{STOCK_LABELS[product.stockStatus]}</p>

              {product.description && (
                <p className="mt-4 text-sm text-slate-600">{product.description}</p>
              )}

              <div className="mt-6 flex items-center gap-3">
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-20 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  onClick={() => {
                    addItem(product, quantity)
                    navigate('/cart')
                  }}
                  disabled={product.stockStatus === 'out_of_stock'}
                  className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 disabled:opacity-50"
                >
                  Add to cart
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
