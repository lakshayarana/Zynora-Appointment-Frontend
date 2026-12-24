import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [q, setQ] = useState('');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const load = () => api.get('/admin/users', { params: { q: q || undefined } }).then((r) => setRows(r.data.users)).catch((e) => setError(e.userMessage));
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [q]); // eslint-disable-line
  const patch = async (u, body, msg) => { try { await api.patch(`/admin/users/${u._id}`, body); toast.success(msg); load(); } catch (e) { toast.error(e.userMessage); } };

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-extrabold">Users</h1><p className="text-sm text-muted">Manage accounts and subscriptions.</p></div>
      <div className="relative max-w-xs"><Search size={16} className="absolute left-3 top-3 text-muted" /><input className="input !pl-9" placeholder="Search users" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      {!rows && !error && <div className="card h-40 animate-pulse" />}
      {rows && <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-muted"><tr><th className="p-4">User</th><th>Joined</th><th>Plan</th><th>Status</th><th /></tr></thead>
        <tbody>{rows.map((u) => (
          <tr key={u._id} className="border-t border-slate-100">
            <td className="p-4"><p className="font-semibold">{u.name} {u.role === 'admin' && <span className="ml-1 rounded bg-brand/10 px-1.5 text-xs text-brand">admin</span>}</p><p className="text-xs text-muted">@{u.username} · {u.email}</p></td>
            <td>{dayjs(u.createdAt).format('D MMM YYYY')}</td>
            <td><select className="input !w-auto !py-1.5" value={u.plan} onChange={(e) => patch(u, { plan: e.target.value }, 'Plan updated')}>{['free', 'pro', 'business'].map((p) => <option key={p}>{p}</option>)}</select></td>
            <td><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.isActive ? 'bg-success/10 text-success' : 'bg-z-red/10 text-z-red'}`}>{u.isActive ? 'Active' : 'Deactivated'}</span></td>
            <td className="pr-4 text-right">{u._id !== me._id && <button className="text-sm font-semibold text-brand" onClick={() => (!u.isActive || window.confirm(`Deactivate ${u.name}? They will be logged out and their booking pages will stop working until you activate them again.`)) && patch(u, { isActive: !u.isActive }, u.isActive ? 'User deactivated' : 'User activated')}>{u.isActive ? 'Deactivate' : 'Activate'}</button>}</td>
          </tr>))}</tbody></table></div>}
    </div>
  );
}
