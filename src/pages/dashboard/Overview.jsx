import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { CalendarCheck, CalendarClock, CheckCircle2, XCircle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge.jsx';
import api from '../../services/api.js';

const cards = [['total', 'Total bookings', CalendarCheck, '#a90b41'], ['upcoming', 'Upcoming', CalendarClock, '#0b6d85'], ['completed', 'Completed', CheckCircle2, '#16a34a'], ['cancelled', 'Cancelled', XCircle, '#ea4335']];

function List({ title, items }) {
  return (
    <div className="card p-6">
      <h2 className="font-bold">{title}</h2>
      {items.length === 0 ? <div className="grid place-items-center py-12 text-center text-sm text-muted"><CalendarClock size={36} className="mb-3 text-brand/50" />Nothing here yet.</div> :
        <div className="mt-3 space-y-2">{items.map((b) => (
          <div key={b._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm">
            <span><b>{b.inviteeName}</b> · {b.eventType?.title}<br /><span className="text-xs text-muted">{dayjs(b.startTime).format('ddd D MMM, h:mm A')}</span></span><StatusBadge status={b.status} /></div>))}</div>}
    </div>);
}

export default function Overview() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/bookings/stats').then((r) => setS(r.data)).catch((e) => setError(e.userMessage)); }, []);
  const max = Math.max(1, ...(s?.byMonth.map((m) => m.count) || [1]));

  return (
    <div className="space-y-8">
      <div><h1 className="text-2xl font-extrabold">Overview</h1><p className="text-sm text-muted">Your scheduling activity at a glance.</p></div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([k, l, Icon, c]) => (
          <div key={k} className="card tilt p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl text-white" style={{ background: c }}><Icon size={20} /></span>
            <p className="mt-4 text-3xl font-extrabold">{s ? s[k] : '…'}</p><p className="text-sm text-muted">{l}</p>
          </div>))}
      </div>
      {s && <div className="card p-6">
        <h2 className="font-bold">Bookings per month</h2>
        {s.byMonth.length === 0 ? <p className="py-6 text-sm text-muted">No data yet.</p> :
          <div className="mt-4 flex h-40 items-end gap-4">{s.byMonth.map((m) => (
            <div key={m._id} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><span className="text-xs font-bold">{m.count}</span>
              <div className="w-full max-w-[48px] rounded-t-lg bg-gradient-to-t from-brand to-z-cyan" style={{ height: `${(m.count / max) * 100}%` }} /><span className="text-xs text-muted">{dayjs(m._id + '-01').format('MMM')}</span></div>))}</div>}
      </div>}
      {s && <div className="grid gap-5 lg:grid-cols-2"><List title="Recent bookings" items={s.recent} /><List title="Upcoming meetings" items={s.next} /></div>}
    </div>
  );
}
