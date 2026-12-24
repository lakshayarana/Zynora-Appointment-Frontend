import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';

const TileWorld = lazy(() => import('../three/TileWorld.jsx'));

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-5 py-10">
      <Suspense fallback={null}><TileWorld form="wave" /></Suspense>
      <div className="card relative z-10 w-full max-w-md p-8">
        <Link to="/" className="inline-block"><Logo size={32} /></Link>
        <h1 className="mt-6 text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
        <div className="mt-6">{children}</div>
        <p className="mt-6 text-center text-sm text-muted">{footer}</p>
      </div>
    </div>
  );
}

export function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-z-red">{error}</span>}
    </label>
  );
}
