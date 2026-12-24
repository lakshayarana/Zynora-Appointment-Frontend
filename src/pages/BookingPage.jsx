import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import tz from 'dayjs/plugin/timezone';
import { ChevronLeft, ChevronRight, Clock, Video, Phone, MapPin, CheckCircle2, Globe, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../components/Logo.jsx';
import api from '../services/api.js';
import { deviceZone, zoneList } from '../utils/timezones.js';

dayjs.extend(utc); dayjs.extend(tz);
const LOC = { google_meet: ['Google Meet', Video], zoom: ['Zoom', Video], phone: ['Phone call', Phone], in_person: ['In person', MapPin] };
const browserTz = deviceZone();

export default function BookingPage() {
  const { username, slug } = useParams();
  const base = `/public/${username}/${slug}`;
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [zone, setZone] = useState(browserTz);
  const [month, setMonth] = useState(dayjs().startOf('month'));
  const [slots, setSlots] = useState(null);
  const [day, setDay] = useState(null);
  const [slot, setSlot] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', website: '' });
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);
  const zones = useMemo(() => zoneList(browserTz), []);

  useEffect(() => { api.get(base).then((r) => setInfo(r.data)).catch((e) => setError(e.userMessage)); }, [base]);

  const loadSlots = () => {
    setSlots(null);
    const from = month.subtract(1, 'day').format('YYYY-MM-DD');
    const to = month.endOf('month').add(1, 'day').format('YYYY-MM-DD');
    api.get(`${base}/slots`, { params: { from, to } }).then((r) => setSlots(r.data.slots)).catch((e) => toast.error(e.userMessage));
  };
  useEffect(() => { if (info) loadSlots(); }, [info, month]); // eslint-disable-line

  const byDay = useMemo(() => {
    const m = {};
    (slots || []).forEach((s) => { const d = dayjs(s).tz(zone).format('YYYY-MM-DD'); (m[d] ||= []).push(s); });
    return m;
  }, [slots, zone]);

  if (error) return <Shell><div className="card p-10 text-center"><p className="text-xl font-extrabold">Page not found</p><p className="mt-2 text-sm text-muted">{error}</p></div></Shell>;
  if (!info) return <Shell><div className="card h-96 animate-pulse" /></Shell>;

  const { host, event } = info;
  const [locLabel, LocIcon] = LOC[event.location];
  const cells = [];
  for (let i = 0; i < month.day(); i++) cells.push(null);
  for (let d = 1; d <= month.daysInMonth(); d++) cells.push(month.date(d));
  const fmt = (s, f = 'h:mm A') => dayjs(s).tz(zone).format(f);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const r = await api.post(`${base}/book`, {
        ...form, start: slot, timezone: zone,
        answers: event.questions.map((q) => ({ question: q.label, answer: answers[q._id] || '' })),
      });
      setDone({ ...r.data.booking, manageToken: r.data.manageToken });
    } catch (err) {
      toast.error(err.userMessage);
      if (err.response?.status === 409) { setSlot(null); loadSlots(); }
    } finally { setSubmitting(false); }
  };

  if (done) return (
    <Shell>
      <div className="card mx-auto max-w-lg p-10 text-center">
        <CheckCircle2 size={56} className="mx-auto text-success" />
        <h1 className="mt-4 text-2xl font-extrabold">You are booked!</h1>
        <p className="mt-1 text-sm text-muted">A confirmation has been recorded for {done.inviteeEmail}.</p>
        <div className="mt-6 space-y-2 rounded-xl bg-slate-50 p-5 text-left text-sm">
          <p className="font-bold">{event.title} with {host.name}</p>
          <p className="flex items-center gap-2"><Clock size={14} />{fmt(done.startTime, 'dddd, D MMMM YYYY · h:mm A')} – {fmt(done.endTime)}</p>
          <p className="flex items-center gap-2"><Globe size={14} />{zone}</p>
          <p className="flex items-center gap-2"><LocIcon size={14} />{locLabel}</p>
        </div>
        {done.manageToken && <>
          <Link to={`/manage/${done.manageToken}`} className="btn btn-ghost mt-5 w-full">Reschedule or cancel</Link>
          <p className="mt-2 text-xs text-muted">Keep this link private. Anyone who has it can change your booking.</p>
        </>}
      </div>
    </Shell>);

  return (
    <Shell>
      <div className="card grid overflow-hidden md:grid-cols-[280px_1fr]">
        <aside className="space-y-3 border-b border-slate-200 p-5 sm:p-7 md:border-b-0 md:border-r ">
          {slot && <button onClick={() => setSlot(null)} aria-label="Change time" title="Change time" className="grid h-9 w-9 place-items-center rounded-full border border-brand/30 text-brand"><ArrowLeft size={16} /></button>}
          <div className="grid h-12 w-12 place-items-center rounded-full bg-brand text-lg font-bold text-white">{host.name[0]}</div>
          <p className="text-sm font-semibold text-muted">{host.name}</p>
          <h1 className="text-2xl font-extrabold">{event.title}</h1>
          <p className="flex items-center gap-2 text-sm text-muted"><Clock size={15} />{event.duration} min</p>
          <p className="flex items-center gap-2 text-sm text-muted"><LocIcon size={15} />{locLabel}</p>
          {slot && <p className="flex items-center gap-2 text-sm font-semibold text-success"><CheckCircle2 size={15} />{fmt(slot, 'ddd D MMM · h:mm A')}</p>}
          {event.description && <p className="whitespace-pre-line text-sm text-muted">{event.description}</p>}
          {host.bio && <p className="text-sm text-muted">{host.bio}</p>}
        </aside>

        {!slot ? (
          <div className="grid gap-6 p-4 sm:p-7 lg:grid-cols-[1fr_220px]">
            <div>
              <h2 className="mb-4 text-lg font-bold">Select a date & time</h2>
              <div className="mb-3 flex items-center justify-between">
                <b>{month.format('MMMM YYYY')}</b>
                <div className="flex gap-2">
                  <button disabled={!month.isAfter(dayjs(), 'month')} onClick={() => { setMonth(month.subtract(1, 'month')); setDay(null); }} className="grid h-9 w-9 place-items-center rounded-full text-brand hover:bg-brand/10 disabled:opacity-30" aria-label="Previous month"><ChevronLeft size={18} /></button>
                  <button onClick={() => { setMonth(month.add(1, 'month')); setDay(null); }} className="grid h-9 w-9 place-items-center rounded-full text-brand hover:bg-brand/10" aria-label="Next month"><ChevronRight size={18} /></button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted">{['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => <span key={d} className="py-2">{d}</span>)}</div>
              <div className="grid grid-cols-7 gap-1">
                {cells.map((c, i) => {
                  if (!c) return <span key={i} />;
                  const k = c.format('YYYY-MM-DD'); const has = !!byDay[k]; const sel = day === k;
                  return <button key={k} disabled={!has} onClick={() => setDay(k)}
                    className={`mx-auto grid h-10 w-10 place-items-center sm:h-11 sm:w-11 rounded-full text-sm font-semibold transition ${sel ? 'bg-brand text-white' : has ? 'bg-brand/10 text-brand hover:bg-brand/20' : 'text-slate-400'}`}>{c.date()}</button>;
                })}
              </div>
              {slots === null && <p className="mt-4 text-sm text-muted">Loading availability…</p>}
              {slots && Object.keys(byDay).length === 0 && <p className="mt-4 text-sm text-muted">No available times this month.</p>}
              <label className="mt-6 flex items-center gap-2 text-sm text-muted"><Globe size={15} />
                <select className="input !w-auto !py-1.5" value={zone} onChange={(e) => { setZone(e.target.value); setDay(null); }}>{zones.map((z) => <option key={z}>{z}</option>)}</select>
              </label>
            </div>
            <div className="space-y-2">
              {day && <><p className="font-semibold">{dayjs(day).format('ddd, D MMM')}</p>
                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                  {byDay[day].map((s) => <button key={s} onClick={() => setSlot(s)} className="w-full rounded-xl border border-brand/40 py-3 text-sm font-bold text-brand transition hover:bg-brand hover:text-white">{fmt(s)}</button>)}
                </div></>}
              {!day && <p className="text-sm text-muted">Pick a highlighted date to see times.</p>}
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="max-w-lg space-y-4 p-5 sm:p-7">
            <h2 className="text-lg font-bold">Enter details</h2>
            <input className="hidden" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} aria-hidden />
            <Lbl t="Full name *"><input required maxLength={100} className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Lbl>
            <Lbl t="Email *"><input required type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Lbl>
            <Lbl t="Phone"><input type="tel" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Lbl>
            {event.questions.map((q) => (
              <Lbl key={q._id} t={`${q.label}${q.required ? ' *' : ''}`}>
                <textarea rows={2} required={q.required} className="input" value={answers[q._id] || ''} onChange={(e) => setAnswers({ ...answers, [q._id]: e.target.value })} />
              </Lbl>))}
            <button disabled={submitting} className="btn btn-primary disabled:opacity-60">{submitting ? 'Scheduling…' : 'Schedule event'}</button>
          </form>
        )}
      </div>
    </Shell>
  );
}

const Lbl = ({ t, children }) => <label className="block"><span className="mb-1.5 block text-sm font-medium">{t}</span>{children}</label>;

function Shell({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className="relative mx-auto max-w-4xl">{children}
        <p className="mt-6 text-center text-xs text-muted">Powered by <Link to="/" className="font-semibold text-brand">ZYNORA APPOINTMENT</Link></p>
      </div>
    </div>
  );
}
