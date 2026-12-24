import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import api from '../services/api.js';
import Tilt from './Tilt.jsx';

export default function PricingSection({ as: H = 'h2' }) {
  const [plans, setPlans] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => { api.get('/subscriptions/plans').then((r) => setPlans(r.data.plans)).catch(() => setError(true)); }, []);
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-5 py-28">
      <H className="haze w-fit text-4xl leading-[1.02] md:text-6xl">Simple pricing</H>
      <p className="haze w-fit mt-5 text-lg text-muted">Paid plan prices are announced when billing goes live.</p>
      {error && <p className="mt-10 text-center text-sm text-muted">Pricing is temporarily unavailable.</p>}
      {!plans && !error && <div className="mt-12 grid gap-6 md:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="card h-80 animate-pulse" />)}</div>}
      {plans && <div className="mt-12 grid gap-6 md:grid-cols-3">
        {plans.map((p) => (
          <Tilt max={7} key={p.key} className={`card flex flex-col p-8 ${p.key === 'pro' ? '!border-brand/60' : ''}`}>
            {p.key === 'pro' && <span className="pop absolute right-6 top-7 rounded-lg bg-brand px-2.5 py-1 text-xs font-semibold">Recommended</span>}
            <h3 className="pop-sm text-xl font-bold">{p.name}</h3>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{p.priceMonthly == null ? 'Coming soon' : p.priceMonthly === 0 ? '₹0' : `₹${p.priceMonthly}`}{p.priceMonthly > 0 && <span className="text-base font-medium text-muted">/mo</span>}</p>
            <p className="mt-1 text-sm text-muted">Up to {p.maxEventTypes} event types</p>
            <ul className="mb-8 mt-6 space-y-3 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-brand" />{f}</li>)}</ul>
            <Link to="/register" className={`btn mt-auto w-full ${p.key === 'pro' ? 'btn-primary' : 'btn-ghost'}`}>Get started</Link>
          </Tilt>))}
      </div>}
    </section>
  );
}
