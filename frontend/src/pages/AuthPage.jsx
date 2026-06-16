import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiErrorMessage } from '../api/authApi'

const VALUE_PROPS = [
  'Verified student storefronts',
  'M-Pesa payments built in',
  'AI-powered product discovery',
  'Automated supplier management',
  'Campus delivery coordination',
]

const emptyRegisterForm = {
  name: '',
  email: '',
  phone: '',
  suId: '',
  password: '',
  role: 'buyer',
  businessName: '',
  campusLocation: '',
}

export default function AuthPage() {
  const [tab, setTab] = useState('login')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState(emptyRegisterForm)
  const [showPassword, setShowPassword] = useState(false)

  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  function redirectAfterAuth(user) {
    const from = location.state?.from?.pathname
    if (from) return navigate(from, { replace: true })
    navigate(user.role === 'admin' ? '/admin/sellers' : '/dashboard', { replace: true })
  }

  async function handleLogin(event) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const user = await login(loginForm)
      redirectAfterAuth(user)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not sign in. Check your details and try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRegister(event) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const payload = { ...registerForm }
      if (payload.role !== 'seller') {
        delete payload.businessName
        delete payload.campusLocation
      }
      const user = await register(payload)
      redirectAfterAuth(user)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not create your account. Check the form and try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Left panel: branding + value proposition */}
      <div className="relative hidden w-full overflow-hidden bg-slate-900 px-10 py-12 text-slate-100 md:flex md:w-1/2 md:flex-col md:justify-between">
        <div>
          <p className="text-2xl font-semibold tracking-tight">
            Campus<span className="text-amber-400">Market</span>
          </p>
          <p className="mt-3 max-w-sm text-sm text-slate-300">
            The marketplace built for Strathmore entrepreneurs.
          </p>
          <ul className="mt-10 space-y-3">
            {VALUE_PROPS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-slate-200">
                <CheckIcon className="h-4 w-4 flex-shrink-0 text-amber-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="pointer-events-none absolute -bottom-24 -left-24 motion-safe:animate-pulse">
          <div className="h-72 w-72 rounded-full border border-amber-400/20" />
          <div className="absolute inset-6 rounded-full border border-amber-400/15" />
          <div className="absolute inset-12 rounded-full border border-amber-400/10" />
        </div>
      </div>

      {/* Right panel: auth form */}
      <div className="flex w-full flex-1 items-center justify-center bg-white px-6 py-12 md:w-1/2">
        <div className="w-full max-w-sm">
          <p className="mb-8 text-xl font-semibold tracking-tight text-slate-900 md:hidden">
            Campus<span className="text-amber-500">Market</span>
          </p>

          <div className="mb-6 grid grid-cols-2 rounded-lg border border-slate-200 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`rounded-md px-3 py-2 transition ${tab === 'login' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`rounded-md px-3 py-2 transition ${tab === 'register' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form className="space-y-4" onSubmit={handleLogin}>
              <div>
                <h1 className="text-lg font-medium text-slate-900">Welcome back</h1>
                <p className="text-sm text-slate-500">Sign in with your Strathmore credentials</p>
              </div>
              <Field label="Email">
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="e.g. p.mwengi@strathmore.edu"
                  className={inputClass}
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                />
              </Field>
              <Field label="Password" trailing={<ShowPasswordToggle show={showPassword} onToggle={() => setShowPassword((s) => !s)} />}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  className={inputClass}
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                />
              </Field>
              <button type="submit" disabled={submitting} className={primaryButtonClass}>
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
              <p className="text-center text-sm text-slate-500">
                Don&apos;t have an account?{' '}
                <button type="button" onClick={() => setTab('register')} className="font-medium text-amber-600 hover:underline">
                  Register here
                </button>
              </p>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleRegister}>
              <div>
                <h1 className="text-lg font-medium text-slate-900">Create your account</h1>
                <p className="text-sm text-slate-500">Buyers can start right away. Seller accounts need admin approval.</p>
              </div>

              <RoleToggle value={registerForm.role} onChange={(role) => setRegisterForm((f) => ({ ...f, role }))} />

              <Field label="Full name">
                <input type="text" required autoComplete="name" className={inputClass}
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, name: e.target.value }))} />
              </Field>

              <Field label="Email">
                <input type="email" required autoComplete="email" placeholder="e.g. p.mwengi@strathmore.edu" className={inputClass}
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, email: e.target.value }))} />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Phone (M-Pesa)">
                  <input type="tel" placeholder="2547XXXXXXXX" className={inputClass}
                    value={registerForm.phone}
                    onChange={(e) => setRegisterForm((f) => ({ ...f, phone: e.target.value }))} />
                </Field>
                <Field label="SU ID (optional)">
                  <input type="text" className={inputClass}
                    value={registerForm.suId}
                    onChange={(e) => setRegisterForm((f) => ({ ...f, suId: e.target.value }))} />
                </Field>
              </div>

              <Field label="Password" trailing={<ShowPasswordToggle show={showPassword} onToggle={() => setShowPassword((s) => !s)} />}>
                <input type={showPassword ? 'text' : 'password'} required minLength={8} autoComplete="new-password" className={inputClass}
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm((f) => ({ ...f, password: e.target.value }))} />
                <p className="mt-1 text-xs text-slate-400">At least 8 characters.</p>
              </Field>

              {registerForm.role === 'seller' && (
                <div className="space-y-4 rounded-md border border-amber-200 bg-amber-50 p-3">
                  <p className="text-xs text-amber-800">
                    Seller accounts are reviewed by an administrator before storefront features unlock.
                  </p>
                  <Field label="Business name">
                    <input type="text" required className={inputClass}
                      value={registerForm.businessName}
                      onChange={(e) => setRegisterForm((f) => ({ ...f, businessName: e.target.value }))} />
                  </Field>
                  <Field label="Campus location">
                    <input type="text" placeholder="e.g. Block C, near the library" className={inputClass}
                      value={registerForm.campusLocation}
                      onChange={(e) => setRegisterForm((f) => ({ ...f, campusLocation: e.target.value }))} />
                  </Field>
                </div>
              )}

              <button type="submit" disabled={submitting} className={primaryButtonClass}>
                {submitting ? 'Creating account...' : 'Create account'}
              </button>
              <p className="text-center text-sm text-slate-500">
                Already have an account?{' '}
                <button type="button" onClick={() => setTab('login')} className="font-medium text-amber-600 hover:underline">
                  Sign in
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

const inputClass =
  'mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500'
const primaryButtonClass =
  'w-full rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60'

function Field({ label, trailing, children }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <div className="flex items-center justify-between">
        <span>{label}</span>
        {trailing}
      </div>
      {children}
    </label>
  )
}

function ShowPasswordToggle({ show, onToggle }) {
  return (
    <button type="button" onClick={onToggle} className="text-xs font-medium text-slate-400 hover:text-slate-600">
      {show ? 'Hide' : 'Show'}
    </button>
  )
}

function RoleToggle({ value, onChange }) {
  return (
    <div>
      <span className="block text-sm font-medium text-slate-700">I am registering as</span>
      <div className="mt-1 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => onChange('buyer')}
          className={`rounded-md border px-3 py-2 text-sm font-medium transition ${value === 'buyer' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 text-slate-600 hover:border-slate-400'}`}>
          Buyer
        </button>
        <button type="button" onClick={() => onChange('seller')}
          className={`rounded-md border px-3 py-2 text-sm font-medium transition ${value === 'seller' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 text-slate-600 hover:border-slate-400'}`}>
          Student seller
        </button>
      </div>
    </div>
  )
}

function CheckIcon(props) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
    </svg>
  )
}
