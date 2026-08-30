import { NavLink, useNavigate } from 'react-router-dom'
import {
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Package,
} from 'lucide-react'
import Logo from '../Logo.jsx'
import { useAdminAuth } from '../../context/AdminAuthContext.jsx'
import { callFunction, setAdminToken } from '../../lib/functions.js'

// Protected admin layout. Renders children only when status === 'authed';
// redirects to /admin/login otherwise. Real authorization is still enforced
// server-side on every admin request.
export default function AdminLayout({ children }) {
  const { status } = useAdminAuth()
  const navigate = useNavigate()

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-50 text-ink-600">
        Loading…
      </div>
    )
  }

  if (status !== 'authed') {
    navigate('/admin/login', { replace: true })
    return null
  }

  const navLinkCls = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
      isActive ? 'bg-white text-navy-900 shadow-sm' : 'text-cream-50/80 hover:bg-white/10'
    }`

  async function handleLogout() {
    try {
      await callFunction('admin-logout', { method: 'POST', admin: true })
    } catch {
      // ignore
    }
    setAdminToken('')
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-sand-100">
      <aside className="fixed inset-y-0 start-0 z-30 flex w-64 flex-col bg-navy-900 px-4 py-6">
        <div className="mb-8 flex items-center justify-between px-2">
          <Logo variant="light" className="[&_img]:h-10" />
        </div>
        <nav className="flex flex-1 flex-col gap-1.5" aria-label="Admin">
          <NavLink to="/admin/dashboard" className={navLinkCls}>
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Dashboard
          </NavLink>
          <NavLink to="/admin/packages" className={navLinkCls}>
            <Package className="h-4 w-4" aria-hidden="true" /> Packages
          </NavLink>
          <NavLink to="/admin/bookings" className={navLinkCls}>
            <CalendarCheck className="h-4 w-4" aria-hidden="true" /> Bookings
          </NavLink>
        </nav>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-300 transition-colors hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
        </button>
      </aside>

      <main className="flex-1 ps-64">
        <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10">{children}</div>
      </main>
    </div>
  )
}