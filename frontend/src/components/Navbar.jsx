import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

// Shared top navigation. Shows cart count, and role-aware links.
export default function Navbar() {
  const { user, logout } = useAuth()
  const { count } = useCart()

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
      <Link to="/" className="text-lg font-semibold tracking-tight text-slate-900">
        Campus<span className="text-amber-500">Market</span>
      </Link>

      <nav className="flex items-center gap-4 text-sm">
        <Link to="/" className="text-slate-600 hover:text-slate-900">Shop</Link>

        {user?.role === 'seller' && (
          <>
            <Link to="/seller/products" className="text-slate-600 hover:text-slate-900">My products</Link>
            <Link to="/seller/orders" className="text-slate-600 hover:text-slate-900">Orders</Link>
          </>
        )}
        {user?.role === 'admin' && (
          <Link to="/admin/sellers" className="text-slate-600 hover:text-slate-900">Verifications</Link>
        )}
        {user && user.role === 'buyer' && (
          <Link to="/orders" className="text-slate-600 hover:text-slate-900">My orders</Link>
        )}

        <Link to="/cart" className="relative text-slate-600 hover:text-slate-900">
          Cart
          {count > 0 && (
            <span className="ml-1 rounded-full bg-amber-500 px-1.5 py-0.5 text-xs font-semibold text-slate-900">
              {count}
            </span>
          )}
        </Link>

        {user ? (
          <button onClick={logout} className="font-medium text-slate-600 hover:text-slate-900">
            Log out
          </button>
        ) : (
          <Link to="/auth" className="rounded-md bg-amber-500 px-3 py-1.5 font-semibold text-slate-900 hover:bg-amber-400">
            Sign in
          </Link>
        )}
      </nav>
    </header>
  )
}
