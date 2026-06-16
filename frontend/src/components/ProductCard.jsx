import { Link } from 'react-router-dom'

const KES = new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' })

export default function ProductCard({ product, onAdd }) {
  return (
    <div className="flex flex-col rounded-lg border border-slate-200 bg-white p-4">
      <Link to={`/products/${product.id}`} className="flex-1">
        <div className="mb-3 flex h-32 items-center justify-center rounded-md bg-slate-100 text-3xl">
          🛍️
        </div>
        <p className="text-xs uppercase tracking-wide text-slate-400">{product.category}</p>
        <h3 className="mt-0.5 font-medium text-slate-900">{product.name}</h3>
        {product.seller && (
          <p className="mt-0.5 text-xs text-slate-500">{product.seller.businessName}</p>
        )}
      </Link>
      <div className="mt-3 flex items-center justify-between">
        <span className="font-semibold text-slate-900">{KES.format(Number(product.price))}</span>
        {onAdd && (
          <button
            onClick={() => onAdd(product)}
            className="rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-amber-400"
          >
            Add to cart
          </button>
        )}
      </div>
    </div>
  )
}
