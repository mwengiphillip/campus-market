import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { approveSeller, fetchPendingSellers, rejectSeller, apiErrorMessage } from '../api/authApi'

// Minimal "Pending Seller Verifications" queue from the admin panel wireframe.
export default function AdminPendingSellersPage() {
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actioningId, setActioningId] = useState(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const { pending } = await fetchPendingSellers()
      setPending(pending)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load pending sellers.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function handleApprove(id) {
    setActioningId(id)
    try {
      await approveSeller(id)
      setPending((rows) => rows.filter((r) => r.id !== id))
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not approve this seller.'))
    } finally {
      setActioningId(null)
    }
  }

  async function handleReject(id) {
    const reason = window.prompt('Reason for rejection (optional):') || undefined
    setActioningId(id)
    try {
      await rejectSeller(id, reason)
      setPending((rows) => rows.filter((r) => r.id !== id))
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not reject this seller.'))
    } finally {
      setActioningId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <p className="text-lg font-semibold tracking-tight text-slate-900">
          Campus<span className="text-amber-500">Market</span> <span className="text-sm font-normal text-slate-400">Admin</span>
        </p>
        <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-slate-900">Back to dashboard</Link>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-xl font-medium text-slate-900">Pending seller verifications</h1>
        <p className="mt-1 text-sm text-slate-500">Approve to unlock storefront management, or reject with a reason.</p>

        {error && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
        )}

        <div className="mt-6 overflow-hidden rounded-md border border-slate-200 bg-white">
          {loading ? (
            <p className="p-4 text-sm text-slate-500">Loading...</p>
          ) : pending.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">No pending applications. Nice and tidy.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2">Business</th>
                  <th className="px-4 py-2">Applicant</th>
                  <th className="px-4 py-2">SU email</th>
                  <th className="px-4 py-2">Submitted</th>
                  <th className="px-4 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((profile) => (
                  <tr key={profile.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 font-medium text-slate-900">{profile.businessName}</td>
                    <td className="px-4 py-3">{profile.user.name}</td>
                    <td className="px-4 py-3 text-slate-500">{profile.user.email}</td>
                    <td className="px-4 py-3 text-slate-500">{new Date(profile.joinedAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleApprove(profile.id)} disabled={actioningId === profile.id}
                          className="rounded-md bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 hover:bg-green-100 disabled:opacity-50">
                          Approve
                        </button>
                        <button onClick={() => handleReject(profile.id)} disabled={actioningId === profile.id}
                          className="rounded-md bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50">
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  )
}
