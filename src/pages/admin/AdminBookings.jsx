import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import StatusBadge from '../../components/StatusBadge.jsx';
import api from '../../services/api.js';

export default function AdminBookings() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/bookings').then((r) => setRows(r.data.bookings)).catch((e) => setError(e.userMessage)); }, []);
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-extrabold">All bookings</h1><p className="text-sm text-muted">Latest 300 across the platform.</p></div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      {!rows && !error && <div className="card h-40 animate-pulse" />}
      {rows?.length === 0 && <div className="card p-10 text-center text-muted">No bookings yet.</div>}
      {rows?.length > 0 && <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-muted"><tr><th className="p-4">Host</th><th>Invitee</th><th>Event</th><th>When</th><th>Status</th></tr></thead>
        <tbody>{rows.map((b) => <tr key={b._id} className="border-t border-slate-100"><td className="p-4">@{b.host?.username}</td><td>{b.inviteeName}<br /><span className="text-xs text-muted">{b.inviteeEmail}</span></td><td>{b.eventType?.title}</td><td>{dayjs(b.startTime).format('D MMM YYYY, h:mm A')}</td><td><StatusBadge status={b.status} /></td></tr>)}</tbody></table></div>}
    </div>
  );
}
