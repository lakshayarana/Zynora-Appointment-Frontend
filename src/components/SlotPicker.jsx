import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import tz from 'dayjs/plugin/timezone';

dayjs.extend(utc); dayjs.extend(tz);

// Pick a date, then a time. fetchSlots(from, to) -> Promise<string[]> of UTC ISO starts.
export default function SlotPicker({ fetchSlots, zone, onPick, busy }) {
  const [date, setDate] = useState(dayjs().add(1, 'day').format('YYYY-MM-DD'));
  const [slots, setSlots] = useState(null);

  useEffect(() => {
    setSlots(null);
    fetchSlots(dayjs(date).subtract(1, 'day').format('YYYY-MM-DD'), dayjs(date).add(1, 'day').format('YYYY-MM-DD'))
      .then((all) => setSlots(all.filter((s) => dayjs(s).tz(zone).format('YYYY-MM-DD') === date)))
      .catch(() => setSlots([]));
  }, [date, zone]); // eslint-disable-line

  return (
    <div className="space-y-3">
      <input type="date" className="input !w-auto" min={dayjs().format('YYYY-MM-DD')} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
      {slots === null && <p className="text-sm text-muted">Loading times…</p>}
      {slots?.length === 0 && <p className="text-sm text-muted">No available times on this date.</p>}
      <div className="grid max-h-60 grid-cols-3 gap-2 overflow-y-auto">
        {slots?.map((s) => <button key={s} disabled={busy} onClick={() => onPick(s)} className="rounded-xl border border-brand/40 py-2 text-sm font-bold text-brand transition hover:bg-brand hover:text-white disabled:opacity-50">{dayjs(s).tz(zone).format('h:mm A')}</button>)}
      </div>
    </div>
  );
}
