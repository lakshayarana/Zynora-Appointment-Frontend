import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Palmtree } from 'lucide-react';
import api from '../../services/api.js';
import { zoneList } from '../../utils/timezones.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function Availability() {
  const [a, setA] = useState(null);
  const [overrides, setOverrides] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [ov, setOv] = useState({ date: '', unavailable: true, start: '09:00', end: '13:00' });
  const [hol, setHol] = useState({ date: '', name: '' });

  const load = () => api.get('/availability').then((r) => { setA(r.data.availability); setOverrides(r.data.overrides); }).catch((e) => setError(e.userMessage));
  useEffect(() => { load(); }, []);

  if (error) return <div className="card p-6 text-z-red">{error}</div>;
  if (!a) return <div className="card h-96 animate-pulse" />;

  const setDay = (d, patch) => setA({ ...a, weekly: a.weekly.map((w) => (w.day === d ? { ...w, ...patch } : w)) });
  const setInt = (d, i, patch) => setDay(d, { intervals: a.weekly.find((w) => w.day === d).intervals.map((x, k) => (k === i ? { ...x, ...patch } : x)) });

  const save = async () => {
    setSaving(true);
    try { setA((await api.put('/availability', a)).data.availability); toast.success('Availability saved'); }
    catch (e) { toast.error(e.userMessage); } finally { setSaving(false); }
  };
  const addOverride = async () => {
    if (!ov.date) return toast.error('Pick a date');
    try {
      await api.post('/availability/overrides', { date: ov.date, unavailable: ov.unavailable, intervals: ov.unavailable ? [] : [{ start: ov.start, end: ov.end }] });
      toast.success('Override saved'); load();
    } catch (e) { toast.error(e.userMessage); }
  };
  const delOverride = async (id) => { try { await api.delete(`/availability/overrides/${id}`); load(); } catch (e) { toast.error(e.userMessage); } };
  const addHoliday = () => {
    if (!hol.date) return toast.error('Pick a date');
    setA({ ...a, holidays: [...a.holidays.filter((h) => h.date !== hol.date), hol].sort((x, y) => x.date.localeCompare(y.date)) });
    setHol({ date: '', name: '' });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-extrabold">Availability</h1><p className="text-sm text-muted">Set when people can book you.</p></div>
        <button onClick={save} disabled={saving} className="btn btn-primary disabled:opacity-60">{saving ? 'Saving…' : 'Save changes'}</button>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <label className="flex w-full flex-wrap items-center gap-3 text-sm font-medium sm:w-auto">Timezone
          <select className="input !w-full sm:!w-auto" value={a.timezone} onChange={(e) => setA({ ...a, timezone: e.target.value })}>{zoneList(a.timezone).map((z) => <option key={z}>{z}</option>)}</select>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium"><Palmtree size={16} className="text-z-yellow" /> Vacation mode (pause all bookings)
          <input type="checkbox" checked={a.vacationMode} onChange={(e) => setA({ ...a, vacationMode: e.target.checked })} />
        </label>
      </div>

      <div className="card divide-y divide-slate-100">
        {ORDER.map((d) => {
          const w = a.weekly.find((x) => x.day === d);
          return (
            <div key={d} className="flex flex-wrap items-start gap-4 p-5">
              <label className="flex w-36 shrink-0 items-center gap-3 pt-2 font-semibold">
                <input type="checkbox" checked={w.enabled} onChange={(e) => setDay(d, { enabled: e.target.checked, intervals: e.target.checked && !w.intervals.length ? [{ start: '09:00', end: '17:00' }] : w.intervals })} />{DAYS[d]}
              </label>
              <div className="min-w-0 flex-1 basis-full space-y-2 sm:basis-0">
                {!w.enabled && <p className="pt-2 text-sm text-muted">Unavailable</p>}
                {w.enabled && w.intervals.map((i, k) => (
                  <div key={k} className="flex flex-wrap items-center gap-2">
                    <input type="time" className="input !w-[7.5rem]" value={i.start} onChange={(e) => setInt(d, k, { start: e.target.value })} />–
                    <input type="time" className="input !w-[7.5rem]" value={i.end} onChange={(e) => setInt(d, k, { end: e.target.value })} />
                    <button onClick={() => setDay(d, { intervals: w.intervals.filter((_, j) => j !== k) })} aria-label="Remove interval"><Trash2 size={16} className="text-z-red" /></button>
                  </div>))}
              </div>
              {w.enabled && <button onClick={() => setDay(d, { intervals: [...w.intervals, { start: '17:00', end: '18:00' }] })} className="pt-2 text-brand" aria-label="Add interval"><Plus size={18} /></button>}
            </div>);
        })}
      </div>

      <div className="card space-y-4 p-5">
        <h2 className="font-bold">Date overrides</h2>
        <div className="flex flex-wrap items-center gap-3">
          <input type="date" className="input !w-auto" value={ov.date} onChange={(e) => setOv({ ...ov, date: e.target.value })} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={ov.unavailable} onChange={(e) => setOv({ ...ov, unavailable: e.target.checked })} />Unavailable all day</label>
          {!ov.unavailable && <><input type="time" className="input !w-auto" value={ov.start} onChange={(e) => setOv({ ...ov, start: e.target.value })} />–<input type="time" className="input !w-auto" value={ov.end} onChange={(e) => setOv({ ...ov, end: e.target.value })} /></>}
          <button onClick={addOverride} className="btn btn-ghost">Add override</button>
        </div>
        {overrides.length === 0 && <p className="text-sm text-muted">No upcoming overrides.</p>}
        {overrides.map((o) => (
          <div key={o._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2 text-sm">
            <span><b>{o.date}</b> · {o.unavailable ? 'Unavailable' : o.intervals.map((i) => `${i.start}–${i.end}`).join(', ')}</span>
            <button onClick={() => delOverride(o._id)} aria-label={`Remove override for ${o.date}`} title="Remove"><Trash2 size={16} className="text-z-red" /></button>
          </div>))}
      </div>

      <div className="card space-y-4 p-5">
        <h2 className="font-bold">Holidays</h2>
        <div className="flex flex-wrap gap-3">
          <input type="date" className="input !w-auto" value={hol.date} onChange={(e) => setHol({ ...hol, date: e.target.value })} />
          <input className="input !w-auto" placeholder="Name (optional)" value={hol.name} onChange={(e) => setHol({ ...hol, name: e.target.value })} />
          <button onClick={addHoliday} className="btn btn-ghost">Add holiday</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {a.holidays.map((h) => (
            <span key={h.date} className="flex items-center gap-2 rounded-full bg-z-yellow/15 px-3 py-1 text-sm">{h.date}{h.name && ` · ${h.name}`}
              <button onClick={() => setA({ ...a, holidays: a.holidays.filter((x) => x.date !== h.date) })} aria-label={`Remove holiday ${h.date}`} title="Remove">×</button></span>))}
        </div>
        <p className="text-xs text-muted">Holidays apply after you press “Save changes”.</p>
      </div>
    </div>
  );
}
