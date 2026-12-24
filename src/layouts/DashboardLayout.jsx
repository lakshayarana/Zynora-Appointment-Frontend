import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { Menu, X, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { dashboardNav } from '../utils/nav.js';
import Logo from '../components/Logo.jsx';

export default function DashboardLayout({ nav = dashboardNav, title = 'Dashboard' }) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const link = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'border-l-2 border-brand bg-brand/10 !text-brand' : 'border-l-2 border-transparent text-muted hover:bg-brand/5 hover:text-brand'}`;
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-hairline bg-surface p-4 transition-transform lg:static lg:w-auto lg:translate-x-0 ${open ? '' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-2 py-3">
          <Link to="/"><Logo size={24} /></Link>
          <button aria-label="Close" className="lg:hidden" onClick={() => setOpen(false)}><X size={20} /></button>
        </div>
        <nav className="mt-4 space-y-1">
          {nav.map(({ label, to, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={link} onClick={() => setOpen(false)}><Icon size={18} />{label}</NavLink>
          ))}
          {user?.role === 'admin' && <NavLink to={title === 'Admin' ? '/dashboard' : '/admin'} className={link}><Shield size={18} />{title === 'Admin' ? 'Back to app' : 'Admin panel'}</NavLink>}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-hairline bg-canvas/85 px-5 backdrop-blur">
          <button aria-label="Open menu" className="lg:hidden" onClick={() => setOpen(true)}><Menu /></button>
          <span className="hidden font-semibold lg:block">{title}</span>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:block">{user?.name}</span>
            <button onClick={logout} className="btn btn-ghost"><LogOut size={16} /> Log out</button>
          </div>
        </header>
        <main className="p-5 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
