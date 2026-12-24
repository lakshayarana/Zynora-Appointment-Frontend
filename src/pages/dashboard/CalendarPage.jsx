import { useEffect, useMemo, useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import tz from 'dayjs/plugin/timezone';
import api from '../../services/api.js';

dayjs.extend(utc); dayjs.extend(tz);

export default function CalendarPage() {
  const mobile = window.innerWidth < 640;
  const [events, setEvents] = useState([]);
  const [types, setTypes] = useState([]);
  const [filter, setFilter] = useState('all');
  const [avail, setAvail] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const range = useRef(null);

  // FullCalendar has no named-timezone support without a plugin, so it is given plain wall-clock times in the host's zone
  const zone = avail?.timezone;
  const wall = (d) => dayjs(d).tz(zone).format('YYYY-MM-DDTHH:mm:ss');
  const instant = (str) => dayjs.tz(str.slice(0, 19), zone).toISOString();

  const load = (r = range.current) => {
    if (!r) return;
    api.get('/bookings', { params: { from: instant(r.startStr), to: instant(r.endStr) } }).then((res) => setEvents(res.data.bookings)).catch((e) => setError(e.userMessage));
  };
  useEffect(() => {
    api.get('/availability').then((r) => setAvail(r.data.availability)).catch((e) => setError(e.userMessage));
    api.get('/events').then((r) => setTypes(r.data.events)).catch(() => {});
  }, []);

  const businessHours = useMemo(() => avail?.weekly.filter((w) => w.enabled).flatMap((w) => w.intervals.map((i) => ({ daysOfWeek: [w.day], startTime: i.start, endTime: i.end }))) || [], [avail]);
  const fcEvents = events
    .filter((b) => b.status !== 'cancelled' && (filter === 'all' || b.eventType?._id === filter))
    .map((b) => ({ id: b._id, title: `${b.inviteeName} · ${b.eventType?.title || ''}`, start: wall(b.startTime), end: wall(b.endTime), color: b.eventType?.color || '#635bff', extendedProps: b }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold">Calendar</h1><p className="text-sm text-muted">Shaded areas are outside your availability ({avail?.timezone}).</p></div>
        <select className="input !w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All event types</option>{types.map((t) => <option key={t._id} value={t._id}>{t.title}</option>)}
        </select>
      </div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      {avail && <div className="card p-4">
        <FullCalendar plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]} initialView={mobile ? 'timeGridDay' : 'timeGridWeek'} height="auto"
          headerToolbar={mobile ? { left: 'prev,next', center: 'title', right: 'dayGridMonth,timeGridDay' } : { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
          timeZone={zone} now={() => wall()} businessHours={businessHours} nowIndicator events={fcEvents}
          datesSet={(i) => { range.current = i; load(i); }}
          eventClick={(i) => setSelected(i.event.extendedProps)} />
      </div>}
      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setSelected(null)}>
          <div className="card w-full max-w-sm space-y-2 p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-extrabold">{selected.eventType?.title}</h2>
            <p className="text-sm">{selected.inviteeName} · {selected.inviteeEmail}</p>
            {selected.inviteePhone && <p className="text-sm">{selected.inviteePhone}</p>}
            <p className="text-sm text-muted">{dayjs(selected.startTime).tz(zone).format('ddd D MMM YYYY, h:mm A')} – {dayjs(selected.endTime).tz(zone).format('h:mm A')} ({zone})</p>
            <p className="text-sm font-semibold capitalize">{selected.status}</p>
            <button className="btn btn-ghost w-full" onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>)}
    </div>
  );
}
