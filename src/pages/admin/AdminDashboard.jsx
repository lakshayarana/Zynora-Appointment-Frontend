import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Users, UserCheck, BookOpen, CalendarClock } from 'lucide-react';
import api from '../../services/api.js';

function Bars({ title, data, color }) {
  const max = Math.max(1, ...data.map((m) => m.count));
  return (
    <div className="card p-6"><h2 className="font-bold">{title}</h2>
      {data.length === 0 ? <p className="py-6 text-sm text-muted">No data yet.</p> :
        <div className="mt-4 flex h-36 items-end gap-4">{data.map((m) => (
          <div key={m._id} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><span className="text-xs font-bold">{m.count}</span>
            <div className="w-full max-w-[44px] rounded-t-lg" style={{ height: `${(m.count / max) * 100}%`, background: color }} /><span className="text-xs text-muted">{dayjs(m._id + '-01').format('MMM')}</span></div>))}</div>}
    </div>);
}

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/dashboard').then((r) => setS(r.data)).catch((e) => setError(e.userMessage)); }, []);
  const cards = s && [['Registered users', s.totalUsers, Users, '#a90b41'], ['Active users', s.activeUsers, UserCheck, '#16a34a'], ['Total bookings', s.totalBookings, BookOpen, '#0b6d85'], ['Upcoming bookings', s.upcoming, CalendarClock, '#855400']];
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-extrabold">Platform overview</h1><p className="text-sm text-muted">Super admin analytics.</p></div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      {!s && !error && <div className="card h-40 animate-pulse" />}
      {s && <>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([l, v, Icon, c]) => (
          <div key={l} className="card tilt p-5"><span className="grid h-11 w-11 place-items-center rounded-xl text-white" style={{ background: c }}><Icon size={20} /></span><p className="mt-4 text-3xl font-extrabold">{v}</p><p className="text-sm text-muted">{l}</p></div>))}</div>
        <div className="grid gap-5 lg:grid-cols-2"><Bars title="Bookings created per month" data={s.byMonth} color="linear-gradient(to top,#a90b41,#0b6d85)" /><Bars title="New users per month" data={s.signups} color="linear-gradient(to top,#16a34a,#0b6d85)" /></div>
        <div className="card p-6"><h2 className="font-bold">Users by plan</h2><div className="mt-3 flex gap-3">{s.plans.map((p) => <span key={p._id} className="rounded-full bg-brand/10 px-4 py-1.5 text-sm font-semibold capitalize text-brand">{p._id}: {p.count}</span>)}</div></div>
      </>}
    </div>
  );
}
