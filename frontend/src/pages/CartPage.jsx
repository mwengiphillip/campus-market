import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { placeOrder } from '../api/catalogApi'
import { apiErrorMessage } from '../api/authApi'

const KES = new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' })

export default function CartPage() {
  const { items, updateQuantity, removeItem, clear, total } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function checkout() {
    if (!user) {
      navigate('/auth', { state: { from: { pathname: '/cart' } } })
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const payload = {
        items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        deliveryAddress: deliveryAddress || undefined,
        notes: notes || undefined,
      }
      const { order } = await placeOrder(payload)
      clear()
      // Payment (M-Pesa) is wired up in Phase 5; for now we land on tracking.
      navigate(`/orders?placed=${order.id}`)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not place your order.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-xl font-semibold text-slate-900">Your cart</h1>

        {items.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            Your cart is empty. <Link to="/" className="font-medium text-amber-600 hover:underline">Browse products</Link>.
          </p>
        ) : (
          <>
            <div className="mt-6 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
              {items.map((item) => (
                <div key={item.product.id} className="flex items-center gap-4 p-4">
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{item.product.name}</p>
                    <p className="text-sm text-slate-500">{KES.format(Number(item.product.price))} each</p>
                  </div>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.product.id, Number(e.target.value))}
                    className="w-16 rounded-md border border-slate-300 px-2 py-1 text-sm"
                  />
                  <span className="w-24 text-right font-medium text-slate-900">
                    {KES.format(Number(item.product.price) * item.quantity)}
                  </span>
                  <button onClick={() => removeItem(item.product.id)} className="text-sm text-red-600 hover:underline">
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 rounded-lg border border-slate-200 bg-white p-4">
              <label className="block text-sm font-medium text-slate-700">
                Delivery details (building / room)
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="e.g. Phase 2 hostel, Room 14"
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Notes (optional)
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </label>
            </div>

            {error && (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
            )}

            <div className="mt-6 flex items-center justify-between">
              <span className="text-lg font-semibold text-slate-900">Total: {KES.format(total)}</span>
              <button
                onClick={checkout}
                disabled={submitting}
                className="rounded-md bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-amber-400 disabled:opacity-60"
              >
                {submitting ? 'Placing order...' : 'Place order'}
              </button>
            </div>
            <p className="mt-2 text-right text-xs text-slate-400">M-Pesa payment is added in Phase 5.</p>
          </>
        )}
      </main>
    </div>
  )
}
