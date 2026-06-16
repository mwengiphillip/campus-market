import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { fetchMyOrders } from '../api/catalogApi'
import { apiErrorMessage } from '../api/authApi'

const KES = new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' })

const STATUS_STYLES = {
  pending_payment: 'bg-amber-50 text-amber-700',
  payment_confirmed: 'bg-blue-50 text-blue-700',
  awaiting_supplier: 'bg-indigo-50 text-indigo-700',
  accepted: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  cancelled: 'bg-slate-100 text-slate-600',
  delivered: 'bg-green-50 text-green-700',
}

function statusLabel(s) {
  return s.replace(/_/g, ' ')
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [params] = useSearchParams()
  const justPlaced = params.get('placed')

  useEffect(() => {
    fetchMyOrders()
      .then(({ orders }) => setOrders(orders))
      .catch((err) => setError(apiErrorMessage(err, 'Could not load your orders.')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-xl font-semibold text-slate-900">My orders</h1>

        {justPlaced && (
          <div className="mt-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            Order placed! It's awaiting payment — that step arrives in Phase 5.
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        )}

        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading...</p>
        ) : orders.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">You haven't placed any orders yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">
                      {new Date(order.placedAt).toLocaleString()}
                    </p>
                    <p className="font-medium text-slate-900">
                      {order.items.length} item{order.items.length !== 1 ? 's' : ''} ·{' '}
                      {KES.format(Number(order.totalAmount))}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${STATUS_STYLES[order.status] || 'bg-slate-100 text-slate-600'}`}>
                    {statusLabel(order.status)}
                  </span>
                </div>
                <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-sm text-slate-600">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>{item.quantity} × {item.product?.name || 'item'}</span>
                      <span>{KES.format(Number(item.subtotal))}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
