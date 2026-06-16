import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import ProductCard from '../components/ProductCard'
import { fetchProducts } from '../api/catalogApi'
import { apiErrorMessage } from '../api/authApi'
import { useCart } from '../context/CartContext'

// Storefront: browse + search the product catalogue.
export default function HomePage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const { addItem } = useCart()

  useEffect(() => {
    setLoading(true)
    fetchProducts(query ? { search: query } : {})
      .then(({ products }) => setProducts(products))
      .catch((err) => setError(apiErrorMessage(err, 'Could not load products.')))
      .finally(() => setLoading(false))
  }, [query])

  function onSearch(e) {
    e.preventDefault()
    setQuery(search.trim())
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Shop from verified student sellers
          </h1>
          <form onSubmit={onSearch} className="mx-auto mt-4 flex max-w-md gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
              Search
            </button>
          </form>
        </div>

        {error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        )}

        {loading ? (
          <p className="text-center text-sm text-slate-500">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-center text-sm text-slate-500">
            No products yet. {query && 'Try a different search.'}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={addItem} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
