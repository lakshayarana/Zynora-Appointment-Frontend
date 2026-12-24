import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// after logging in, go back to the private page the visitor was trying to open (only our own pages)
export const backTo = (state) => { const p = state?.from; return typeof p === 'string' && /^\/(dashboard|admin)(\/|$)/.test(p) ? p : '/dashboard'; };

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="grid min-h-screen place-items-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-brand/30 border-t-brand" /></div>;
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
}

export function GuestRoute() {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return null;
  return user ? <Navigate to={backTo(loc.state)} replace /> : <Outlet />;
}

export function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user?.role === 'admin' ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
