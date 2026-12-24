import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Field } from '../../components/AuthShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import { zoneList } from '../../utils/timezones.js';

export default function Settings() {
  const { user, setUser } = useAuth();
  const profile = useForm({ defaultValues: { name: user.name, bio: user.bio, timezone: user.timezone } });
  const pw = useForm();
  const [saving, setSaving] = useState(false);
  const [plans, setPlans] = useState([]);
  const [billing, setBilling] = useState(null);
  useEffect(() => { api.get('/subscriptions/plans').then((r) => setPlans(r.data.plans)).catch(() => {}); api.get('/subscriptions/me').then((r) => setBilling(r.data)).catch(() => {}); }, []);
  const upgrade = async (plan) => { try { window.location.href = (await api.post('/subscriptions/checkout', { plan })).data.url; } catch (e) { toast.error(e.userMessage); } };

  const saveProfile = async (d) => {
    setSaving(true);
    try { setUser((await api.put('/auth/me', d)).data.user); toast.success('Profile saved'); } catch (e) { toast.error(e.userMessage); } finally { setSaving(false); }
  };
  const savePw = async (d) => {
    try { await api.put('/auth/password', d); toast.success('Password updated'); pw.reset(); } catch (e) { toast.error(e.userMessage); }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div><h1 className="text-2xl font-extrabold">Settings</h1><p className="text-sm text-muted">Your booking links start with /{user.username}/ · <Link to="/dashboard/links" className="font-semibold text-brand hover:underline">See all links</Link></p></div>
      <form onSubmit={profile.handleSubmit(saveProfile)} className="card space-y-4 p-6">
        <h2 className="font-bold">Profile</h2>
        <Field label="Full name" error={profile.formState.errors.name?.message}><input className="input" {...profile.register('name', { required: 'Required' })} /></Field>
        <Field label="Bio"><textarea rows={3} maxLength={500} className="input" {...profile.register('bio')} /></Field>
        <Field label="Timezone"><select className="input" {...profile.register('timezone')}>{zoneList(user.timezone).map((z) => <option key={z}>{z}</option>)}</select></Field>
        <button disabled={saving} className="btn btn-primary disabled:opacity-60">{saving ? 'Saving…' : 'Save changes'}</button>
      </form>
      <form onSubmit={pw.handleSubmit(savePw)} className="card space-y-4 p-6">
        <h2 className="font-bold">Change password</h2>
        <Field label="Current password"><input type="password" className="input" {...pw.register('currentPassword', { required: true })} /></Field>
        <Field label="New password" error={pw.formState.errors.newPassword && 'At least 8 characters'}><input type="password" className="input" {...pw.register('newPassword', { required: true, minLength: 8 })} /></Field>
        <button className="btn btn-primary">Update password</button>
      </form>
      <div className="card space-y-4 p-6">
        <h2 className="font-bold">Plan & billing</h2>
        <p className="text-sm text-muted">Current plan: <b className="capitalize text-ink">{user.plan}</b>{billing && !billing.billingEnabled && ' · Online billing is not enabled yet.'}</p>
        <div className="grid gap-3 sm:grid-cols-3">{plans.map((p) => (
          <div key={p.key} className={`rounded-xl border p-4 text-sm ${p.key === user.plan ? 'border-brand ring-2 ring-brand/20' : 'border-slate-200'}`}>
            <p className="font-bold">{p.name}</p><p className="text-muted">{p.priceMonthly == null ? 'Price TBA' : p.priceMonthly === 0 ? 'Free' : `₹${p.priceMonthly}/mo`}</p><p className="text-xs text-muted">Up to {p.maxEventTypes} event types</p>
            {p.key !== 'free' && p.key !== user.plan && <button onClick={() => upgrade(p.key)} className="btn btn-primary mt-3 w-full !py-1.5">Upgrade</button>}
          </div>))}</div>
      </div>
    </div>
  );
}
