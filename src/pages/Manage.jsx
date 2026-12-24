import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import tz from 'dayjs/plugin/timezone';
import toast from 'react-hot-toast';
import { Clock, CheckCircle2, XCircle } from 'lucide-react';
import SlotPicker from '../components/SlotPicker.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import api from '../services/api.js';
import { deviceZone } from '../utils/timezones.js';

dayjs.extend(utc); dayjs.extend(tz);

export default function Manage() {
  const { token } = useParams();
  const base = `/public/manage/${token}`;
  const [b, setB] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState(null);
  const [busy, setBusy] = useState(false);
  const zone = b?.inviteeTimezone || deviceZone();

  useEffect(() => { api.get(base).then((r) => setB(r.data.booking)).catch((e) => setError(e.userMessage)); }, [base]);

  const act = async (fn, msg) => { setBusy(true); try { setB((await fn()).data.booking); toast.success(msg); setMode(null); } catch (e) { toast.error(e.userMessage); } finally { setBusy(false); } };
  const active = b && ['pending', 'confirmed', 'rescheduled'].includes(b.status) && dayjs(b.startTime).isAfter(dayjs());

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="card w-full max-w-md space-y-4 p-8">
        {error && <h1 className="text-center text-lg font-bold text-z-red">{error}</h1>}
        {!b && !error && <div className="h-40 animate-pulse rounded-xl bg-slate-200/60" />}
        {b && <>
          <div className="text-center">{b.status === 'cancelled' ? <XCircle size={44} className="mx-auto text-z-red" /> : <CheckCircle2 size={44} className="mx-auto text-success" />}
            <h1 className="mt-2 text-xl font-extrabold">{b.event.title} with {b.host.name}</h1><div className="mt-2"><StatusBadge status={b.status} /></div></div>
          <p className="flex items-center gap-2 rounded-xl bg-slate-50 p-4 text-sm"><Clock size={15} />{dayjs(b.startTime).tz(zone).format('dddd, D MMM YYYY · h:mm A')} ({zone})</p>
          {active && !mode && <div className="flex gap-3"><button className="btn btn-ghost flex-1" onClick={() => setMode('reschedule')}>Reschedule</button>
            <button className="btn flex-1 bg-z-red text-white" onClick={() => setMode('cancel')}>Cancel</button></div>}
          {mode === 'cancel' && <div className="space-y-3"><p className="text-sm">Cancel this appointment? This cannot be undone.</p>
            <div className="flex gap-3"><button className="btn btn-ghost flex-1" onClick={() => setMode(null)}>Keep it</button>
              <button disabled={busy} className="btn flex-1 bg-z-red text-white disabled:opacity-60" onClick={() => act(() => api.post(`${base}/cancel`), 'Booking cancelled')}>Yes, cancel</button></div></div>}
          {mode === 'reschedule' && <div className="space-y-3"><SlotPicker busy={busy} zone={zone} onPick={(s) => act(() => api.post(`${base}/reschedule`, { start: s }), 'Booking rescheduled')}
            fetchSlots={(f, t) => api.get(`${base}/slots`, { params: { from: f, to: t } }).then((r) => r.data.slots)} />
            <button className="text-sm text-muted" onClick={() => setMode(null)}>Back</button></div>}
        </>}
      </div>
    </div>
  );
}
