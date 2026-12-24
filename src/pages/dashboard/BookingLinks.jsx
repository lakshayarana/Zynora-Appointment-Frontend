import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link2, Copy, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import { copyText } from '../../utils/copy.js';

export default function BookingLinks() {
  const { user } = useAuth();
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/events').then((r) => setEvents(r.data.events)).catch((e) => setError(e.userMessage)); }, []);
  const copy = (u) => copyText(u);
  return (
    <div className="max-w-3xl space-y-5">
      <div><h1 className="text-2xl font-extrabold">Booking links</h1><p className="text-sm text-muted">Share these with anyone. No account needed to book.</p></div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      {events === null && !error && <div className="card h-32 animate-pulse" />}
      {events?.length === 0 && <div className="card grid place-items-center p-14 text-center"><Link2 size={34} className="text-brand/60" /><p className="mt-3 font-bold">Create an event type first</p></div>}
      {events?.map((e) => { const u = `${window.location.origin}/${user.username}/${e.slug}`; return (
        <div key={e._id} className="card flex items-center justify-between gap-3 p-4">
          <div className="min-w-0"><p className="font-bold">{e.title} {!e.isActive && <span className="text-xs text-muted">(inactive)</span>}</p><p className="truncate text-sm text-muted">{u}</p></div>
          <div className="flex gap-2"><button className="btn btn-ghost" onClick={() => copy(u)}><Copy size={14} /> Copy</button><a className="btn btn-ghost" href={u} target="_blank" rel="noreferrer" aria-label={`Open ${e.title} booking page`} title="Open booking page"><ExternalLink size={14} /></a></div>
        </div>); })}
    </div>
  );
}
