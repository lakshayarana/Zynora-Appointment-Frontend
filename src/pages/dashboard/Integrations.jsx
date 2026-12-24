import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays } from 'lucide-react';
import api from '../../services/api.js';

export default function Integrations() {
  const [g, setG] = useState(null);
  const [error, setError] = useState('');
  const [params, setParams] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const load = () => api.get('/integrations').then((r) => setG(r.data.google)).catch((e) => setError(e.userMessage));

  useEffect(() => {
    load();
    const r = params.get('google');
    if (r === 'connected') toast.success('Google Calendar connected');
    if (r === 'error') toast.error('Could not connect Google Calendar');
    if (r) setParams({}, { replace: true });
  }, []); // eslint-disable-line

  const connect = async () => { setBusy(true); try { window.location.href = (await api.get('/integrations/google/auth-url')).data.url; } catch (e) { toast.error(e.userMessage); setBusy(false); } };
  const disconnect = async () => {
    if (!confirm('Disconnect Google Calendar? Existing calendar events stay, but new bookings will no longer sync.')) return;
    try { await api.delete('/integrations/google'); toast.success('Disconnected'); load(); } catch (e) { toast.error(e.userMessage); }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div><h1 className="text-2xl font-extrabold">Integrations</h1><p className="text-sm text-muted">Connect your calendar to avoid conflicts.</p></div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      {!g && !error && <div className="card h-32 animate-pulse" />}
      {g && <div className="card space-y-4 p-6">
        <div className="flex items-center gap-4"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-z-blue text-white"><CalendarDays /></span>
          <div className="flex-1"><h2 className="font-bold">Google Calendar</h2><p className="text-sm text-muted">{g.connected ? `Connected${g.accountEmail ? ` as ${g.accountEmail}` : ''}` : 'Not connected'}</p></div>
          {g.connected ? <button onClick={disconnect} className="btn btn-ghost">Disconnect</button> : <button onClick={connect} disabled={busy || !g.configured} className="btn btn-primary disabled:opacity-50">{busy ? 'Redirecting…' : 'Connect'}</button>}
        </div>
        {!g.configured && <p className="rounded-xl bg-z-yellow/15 p-3 text-sm">Google Calendar isn't configured on this server yet. An admin must set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and ENCRYPTION_KEY.</p>}
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted"><li>Busy times on your calendar are hidden from your booking page.</li><li>New bookings create a calendar event (with a Google Meet link for Meet events).</li><li>Reschedules update the event and cancellations remove it.</li></ul>
      </div>}
    </div>
  );
}
