import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import { fetchSellerOrders } from '../../api/catalogApi'
import { apiErrorMessage } from '../../api/authApi'

const KES = new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' })

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchSellerOrders()
      .then(({ orders }) => setOrders(orders))
      .catch((err) => setError(apiErrorMessage(err, 'Could not load incoming orders.')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-xl font-semibold text-slate-900">Incoming orders</h1>
        <p className="mt-1 text-sm text-slate-500">Orders that include your products.</p>

        {error && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        )}

        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading...</p>
        ) : orders.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No orders for your products yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400">{new Date(order.placedAt).toLocaleString()}</p>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium capitalize text-amber-700">
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  Buyer: {order.buyer?.name}
                  {order.buyer?.phone ? ` · ${order.buyer.phone}` : ''}
                </p>
                {order.deliveryAddress && (
                  <p className="text-sm text-slate-600">Deliver to: {order.deliveryAddress}</p>
                )}
                <ul className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-sm text-slate-700">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>{item.quantity} × {item.product?.name}</span>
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
