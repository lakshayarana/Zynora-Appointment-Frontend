import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { Field } from '../../components/AuthShell.jsx';

function PlanCard({ plan, onSaved }) {
  const [f, setF] = useState({ name: plan.name, priceMonthly: plan.priceMonthly ?? '', maxEventTypes: plan.maxEventTypes, razorpayPlanId: plan.razorpayPlanId || '', features: plan.features.join('\n') });
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    try { await api.put(`/admin/plans/${plan.key}`, { ...f, priceMonthly: f.priceMonthly === '' ? null : Number(f.priceMonthly), features: f.features.split('\n').map((x) => x.trim()).filter(Boolean) }); toast.success(`${plan.name} saved`); onSaved(); }
    catch (e) { toast.error(e.userMessage); } finally { setSaving(false); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="card space-y-3 p-5">
      <h2 className="text-lg font-extrabold capitalize">{plan.key}</h2>
      <Field label="Display name"><input className="input" value={f.name} onChange={set('name')} /></Field>
      <Field label="Price per month (INR, empty = not priced)"><input type="number" min="0" className="input" value={f.priceMonthly} onChange={set('priceMonthly')} /></Field>
      <Field label="Max event types"><input type="number" min="1" className="input" value={f.maxEventTypes} onChange={set('maxEventTypes')} /></Field>
      {plan.key !== 'free' && <Field label="Razorpay plan ID"><input className="input" placeholder="plan_XXXXXXXX" value={f.razorpayPlanId} onChange={set('razorpayPlanId')} /></Field>}
      <Field label="Features (one per line)"><textarea rows={5} className="input" value={f.features} onChange={set('features')} /></Field>
      <button onClick={save} disabled={saving} className="btn btn-primary w-full disabled:opacity-60">{saving ? 'Saving…' : 'Save plan'}</button>
    </div>);
}

export default function AdminPlans() {
  const [plans, setPlans] = useState(null);
  const [error, setError] = useState('');
  const load = () => api.get('/admin/plans').then((r) => setPlans(r.data.plans)).catch((e) => setError(e.userMessage));
  useEffect(() => { load(); }, []);
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-extrabold">Pricing plans</h1><p className="text-sm text-muted">Changes apply to limits immediately. Paid plans need a price and Razorpay plan ID before users can subscribe.</p></div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      {!plans && !error && <div className="card h-40 animate-pulse" />}
      {plans && <div className="grid gap-5 lg:grid-cols-3">{plans.map((p) => <PlanCard key={p.key + p.updatedAt} plan={p} onSaved={load} />)}</div>}
    </div>
  );
}
