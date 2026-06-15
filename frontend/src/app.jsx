export default function App() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="text-2xl font-semibold tracking-tight text-slate-900">
        Campus<span className="text-amber-500">Market</span>
      </p>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        Environment scaffold is running. React, Vite, and Tailwind are wired up and the
        backend health check is at <code className="rounded bg-slate-100 px-1 py-0.5">/health</code>.
      </p>
      <span className="mt-6 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
        Phase 2 - environment setup &amp; database
      </span>
    </div>
  )
}
