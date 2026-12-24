import { useEffect, useState, useCallback } from 'react';
import dayjs from 'dayjs';
import { Search, X, Users } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge.jsx';
import api from '../../services/api.js';
import useEscape from '../../hooks/useEscape.js';

export default function Contacts() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);
  useEscape(!!detail, useCallback(() => setDetail(null), []));

  useEffect(() => {
    const t = setTimeout(() => api.get('/contacts', { params: { q: q || undefined } }).then((r) => setRows(r.data.contacts)).catch((e) => setError(e.userMessage)), 250);
    return () => clearTimeout(t);
  }, [q]);
  const open = (c) => api.get(`/contacts/${c._id}`).then((r) => setDetail(r.data)).catch((e) => setError(e.userMessage));

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-extrabold">Contacts</h1><p className="text-sm text-muted">Created automatically when someone books with you.</p></div>
      <div className="relative max-w-xs"><Search size={16} className="absolute left-3 top-3 text-muted" /><input className="input !pl-9" placeholder="Search contacts" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      {rows === null && !error && <div className="card h-40 animate-pulse" />}
      {rows?.length === 0 && <div className="card grid place-items-center p-14 text-center"><Users size={34} className="text-brand/60" /><p className="mt-3 font-bold">No contacts yet</p></div>}
      {rows?.length > 0 && <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-muted"><tr><th className="p-4">Name</th><th>Email</th><th>Phone</th><th>Bookings</th><th>Last appointment</th></tr></thead>
        <tbody>{rows.map((c) => <tr key={c._id} onClick={() => open(c)} className="cursor-pointer border-t border-slate-100 hover:bg-brand/5">
          <td className="p-4 font-semibold"><button type="button" className="text-left font-semibold hover:text-brand hover:underline" onClick={(e) => { e.stopPropagation(); open(c); }}>{c.name}</button></td><td>{c.email}</td><td>{c.phone || '—'}</td><td>{c.totalBookings}</td><td>{c.lastBookingAt ? dayjs(c.lastBookingAt).format('D MMM YYYY') : '—'}</td></tr>)}</tbody></table></div>}
      {detail && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setDetail(null)}>
          <div className="card max-h-[85vh] w-full max-w-lg space-y-3 overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold">{detail.contact.name}</h2><button aria-label="Close" onClick={() => setDetail(null)}><X /></button></div>
            <p className="text-sm text-muted">{detail.contact.email}{detail.contact.phone && ` · ${detail.contact.phone}`}</p>
            <h3 className="pt-2 font-bold">Booking history ({detail.bookings.length})</h3>
            {detail.bookings.map((b) => <div key={b._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2 text-sm"><span>{b.eventType?.title} · {dayjs(b.startTime).format('D MMM YYYY, h:mm A')}</span><StatusBadge status={b.status} /></div>)}
          </div>
        </div>)}
    </div>
  );
}
