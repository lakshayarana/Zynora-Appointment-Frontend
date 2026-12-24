import { useEffect, useState, useCallback } from 'react';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import { Download, Search, X, CalendarX2 } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge.jsx';
import SlotPicker from '../../components/SlotPicker.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import { deviceZone } from '../../utils/timezones.js';
import useEscape from '../../hooks/useEscape.js';

const TABS = [['all', 'All'], ['upcoming', 'Upcoming'], ['past', 'Past'], ['cancelled', 'Cancelled']];

export default function Bookings() {
  const { user } = useAuth();
  const [scope, setScope] = useState('upcoming');
  const [q, setQ] = useState('');
  const [eventType, setEventType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [types, setTypes] = useState([]);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);
  const [resched, setResched] = useState(null);
  useEscape(!!(detail || resched), useCallback(() => (resched ? setResched(null) : setDetail(null)), [resched]));
  const [busy, setBusy] = useState(false);

  const params = () => ({ scope: scope === 'all' ? undefined : scope, q: q || undefined, eventType: eventType || undefined, from: from ? dayjs(from).startOf('day').toISOString() : undefined, to: to ? dayjs(to).endOf('day').toISOString() : undefined });
  const load = () => { setRows(null); api.get('/bookings', { params: params() }).then((r) => setRows(r.data.bookings)).catch((e) => setError(e.userMessage)); };
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [scope, q, eventType, from, to]); // eslint-disable-line
  useEffect(() => { api.get('/events').then((r) => setTypes(r.data.events)).catch(() => {}); }, []);

  const exportCsv = async () => {
    try {
      const r = await api.get('/bookings/export', { params: params(), responseType: 'blob' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(r.data); a.download = 'bookings.csv'; a.click(); URL.revokeObjectURL(a.href);
    } catch (e) { toast.error(e.userMessage); }
  };
  const cancel = async (b) => {
    if (!confirm(`Cancel the booking with ${b.inviteeName}? They will be notified.`)) return;
    try { await api.patch(`/bookings/${b._id}/cancel`); toast.success('Booking cancelled'); setDetail(null); load(); } catch (e) { toast.error(e.userMessage); }
  };
  const doResched = async (start) => {
    setBusy(true);
    try { await api.patch(`/bookings/${resched._id}/reschedule`, { start }); toast.success('Booking rescheduled'); setResched(null); setDetail(null); load(); }
    catch (e) { toast.error(e.userMessage); } finally { setBusy(false); }
  };
  const fmt = (d) => dayjs(d).format('ddd D MMM YYYY, h:mm A');
  const active = (b) => ['pending', 'confirmed', 'rescheduled'].includes(b.status) && dayjs(b.startTime).isAfter(dayjs());

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold">Bookings</h1><p className="text-sm text-muted">Times shown in your browser's timezone.</p></div>
        <button onClick={exportCsv} className="btn btn-ghost"><Download size={16} /> Export CSV</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {TABS.map(([k, l]) => <button key={k} onClick={() => setScope(k)} className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${scope === k ? 'bg-brand text-white' : 'bg-brand/10 text-brand'}`}>{l}</button>)}
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative"><Search size={16} className="absolute left-3 top-3 text-muted" /><input className="input !w-64 !pl-9" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input !w-auto" value={eventType} onChange={(e) => setEventType(e.target.value)}><option value="">All event types</option>{types.map((t) => <option key={t._id} value={t._id}>{t.title}</option>)}</select>
        <input type="date" className="input !w-auto" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
        <input type="date" className="input !w-auto" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
      </div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      {rows === null && !error && <div className="card h-48 animate-pulse" />}
      {rows?.length === 0 && <div className="card grid place-items-center p-14 text-center"><CalendarX2 size={34} className="text-brand/60" /><p className="mt-3 font-bold">No bookings found</p><p className="text-sm text-muted">Share your booking link to get your first one.</p></div>}
      {rows?.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted"><tr><th className="p-4">Invitee</th><th className="hidden sm:table-cell">Event</th><th className="pr-2">When</th><th className="pr-2">Status</th><th /></tr></thead>
            <tbody>{rows.map((b) => (
              <tr key={b._id} className="cursor-pointer border-t border-slate-100 hover:bg-brand/5" onClick={() => setDetail(b)}>
                <td className="p-4"><p className="font-semibold">{b.inviteeName}</p><p className="text-xs text-muted">{b.inviteeEmail}</p></td>
                <td className="hidden sm:table-cell">{b.eventType?.title || 'Deleted event'}</td><td className="pr-2">{fmt(b.startTime)}</td><td className="pr-2"><StatusBadge status={b.status} /></td>
                <td className="pr-4 text-right"><button type="button" className="font-semibold text-brand hover:underline" onClick={(e) => { e.stopPropagation(); setDetail(b); }} aria-label={`Details for ${b.inviteeName}`}>Details</button></td>
              </tr>))}</tbody>
          </table>
        </div>)}

      {detail && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setDetail(null)}>
          <div className="card w-full max-w-md space-y-3 p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold">{detail.eventType?.title || 'Deleted event'}</h2><button aria-label="Close" onClick={() => setDetail(null)}><X /></button></div>
            <StatusBadge status={detail.status} />
            <p className="text-sm"><b>{detail.inviteeName}</b><br />{detail.inviteeEmail}{detail.inviteePhone && <><br />{detail.inviteePhone}</>}</p>
            <p className="text-sm text-muted">{fmt(detail.startTime)} – {dayjs(detail.endTime).format('h:mm A')}<br />Invitee timezone: {detail.inviteeTimezone}</p>
            {detail.answers?.filter((a) => a.answer).map((a) => <p key={a.question} className="text-sm"><b>{a.question}</b><br />{a.answer}</p>)}
            {active(detail) && <div className="flex gap-3 pt-2">
              <button className="btn btn-ghost flex-1" onClick={() => setResched(detail)}>Reschedule</button>
              <button className="btn flex-1 bg-z-red text-white hover:opacity-90" onClick={() => cancel(detail)}>Cancel booking</button></div>}
          </div>
        </div>)}

      {resched && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" onClick={() => setResched(null)}>
          <div className="card w-full max-w-md space-y-3 p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold">Reschedule {resched.inviteeName}</h2><button aria-label="Close" onClick={() => setResched(null)}><X /></button></div>
            <p className="text-xs text-muted">Times in your browser timezone. The invitee is emailed.</p>
            <SlotPicker busy={busy} zone={deviceZone()} onPick={doResched}
              fetchSlots={(f, t) => api.get('/availability/slots', { params: { eventId: resched.eventType._id, from: f, to: t, exclude: resched._id } }).then((r) => r.data.slots)} />
          </div>
        </div>)}
    </div>
  );
}
