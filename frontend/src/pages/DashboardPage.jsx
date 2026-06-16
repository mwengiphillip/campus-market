import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  approved: 'bg-green-50 text-green-700 border-green-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
}
const STATUS_COPY = {
  pending: 'Your seller account is awaiting admin approval. You can browse, but you can\'t list products until approved.',
  approved: 'Your seller account is verified. Use "My products" to start listing.',
  rejected: 'Your seller application was not approved. Contact the platform admin for details.',
}

function Card({ to, title, desc }) {
  return (
    <Link to={to} className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-amber-300">
      <p className="font-medium text-slate-900">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{desc}</p>
    </Link>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const approved = user.role !== 'seller' || user.sellerProfile?.verifiedStatus === 'approved'

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-xl font-medium text-slate-900">Welcome, {user.name}</h1>
        <p className="mt-1 text-sm text-slate-500">{user.email} · role: {user.role}</p>

        {user.role === 'seller' && user.sellerProfile && (
          <div className={`mt-6 rounded-md border p-4 text-sm ${STATUS_STYLES[user.sellerProfile.verifiedStatus]}`}>
            <p className="font-medium capitalize">{user.sellerProfile.verifiedStatus}</p>
            <p className="mt-1">{STATUS_COPY[user.sellerProfile.verifiedStatus]}</p>
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Card to="/" title="Browse the shop" desc="See what student sellers are offering." />

          {user.role === 'buyer' && (
            <Card to="/orders" title="My orders" desc="Track orders you've placed." />
          )}

          {user.role === 'seller' && approved && (
            <>
              <Card to="/seller/products" title="My products" desc="Add, edit, and manage your listings and suppliers." />
              <Card to="/seller/orders" title="Incoming orders" desc="See orders that include your products." />
            </>
          )}

          {user.role === 'admin' && (
            <Card to="/admin/sellers" title="Seller verifications" desc="Review pending seller applications." />
          )}
        </div>
      </main>
    </div>
  )
}
