import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CalendarDays, Video, Phone, MapPin, Bell, ArrowRight, Check, RotateCcw, AlarmClock } from 'lucide-react';
import { world } from '../three/world.js';

const LENGTHS = [15, 30, 45, 60], TIMES = ['09:00', '10:30', '14:00', '16:30'];
const PLACES = [['Video call', Video], ['Phone', Phone], ['In person', MapPin]];
// the next five weekdays, starting tomorrow
const DAYS = (() => { const out = []; for (let d = new Date(), i = 0; out.length < 5 && i < 9; i++) { d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); if (d.getDay() % 6) out.push(d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })); } return out; })();
export const PRESETS = [
  ['Discovery call', '30 min on video', { len: 1, time: 1, place: 0 }],
  ['Private session', '60 min in person', { len: 3, time: 2, place: 2 }],
  ['Quick check-in', '15 min by phone', { len: 0, time: 0, place: 1 }],
];

// Try-it-yourself booking bar. Nothing is sent anywhere; every change ripples through the 3D tiles.
export default function BookingDock({ value: v, onChange, booked, onBook }) {
  const [remind, setRemind] = useState(true);
  const set = (patch) => { world.pulse++; onChange({ ...v, ...patch }); };
  const next = (key, list) => () => set({ [key]: (v[key] + 1) % list.length });
  const [place, PlaceIcon] = PLACES[v.place];
  const title = v.title.trim() || 'Your meeting';

  if (booked) return (
    <div className="dock w-full max-w-3xl p-4 text-left" role="status">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-brand"><Check size={20} strokeWidth={3} /></span>
        <p className="min-w-0 flex-1 basis-52"><b className="block truncate font-semibold">{title}</b><span className="text-sm text-muted">{DAYS[v.day]}, {TIMES[v.time]}, {LENGTHS[v.len]} min, {place.toLowerCase()}</span></p>
        <button onClick={() => onBook(false)} className="btn btn-ghost"><RotateCcw size={15} /> Again</button>
        <Link to="/register" className="btn btn-primary">Make your own <ArrowRight size={16} /></Link>
      </div>
    </div>
  );

  return (
    <form className="dock w-full max-w-3xl p-2.5 text-left" onSubmit={(e) => { e.preventDefault(); onBook(true); }}>
      <div className="flex items-center gap-3 px-1.5">
        <input aria-label="Meeting name" maxLength={60} value={v.title} onChange={(e) => onChange({ ...v, title: e.target.value })} placeholder="Name your meeting"
          className="h-11 min-w-0 flex-1 rounded-lg bg-transparent px-1.5 text-base text-ink outline-none placeholder:text-muted" />
        <span className="shrink-0 text-xs text-muted">Live demo</span>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <button type="button" className="chip" aria-label={`Length: ${LENGTHS[v.len]} minutes. Change`} onClick={next('len', LENGTHS)}><Clock size={14} />{LENGTHS[v.len]} min</button>
        <button type="button" className="chip" aria-label={`Day: ${DAYS[v.day]}. Change`} onClick={next('day', DAYS)}><CalendarDays size={14} />{DAYS[v.day]}</button>
        <button type="button" className="chip" aria-label={`Time: ${TIMES[v.time]}. Change`} onClick={next('time', TIMES)}><AlarmClock size={14} />{TIMES[v.time]}</button>
        <button type="button" className="chip" aria-label={`Place: ${place}. Change`} onClick={next('place', PLACES)}><PlaceIcon size={14} />{place}</button>
        <button type="button" className="chip" aria-pressed={remind} onClick={() => { world.pulse++; setRemind(!remind); }}><Bell size={14} />Reminder</button>
        <button type="submit" className="btn btn-primary ml-auto !h-9 !py-0 max-sm:w-full">Book it</button>
      </div>
    </form>
  );
}
