import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Bell } from 'lucide-react';
import api from '../../services/api.js';

export default function Notifications() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/notifications').then((r) => { setItems(r.data.notifications); return api.patch('/notifications/read-all'); }).catch((e) => setError(e.userMessage)); }, []);
  return (
    <div className="max-w-2xl space-y-5">
      <div><h1 className="text-2xl font-extrabold">Notifications</h1><p className="text-sm text-muted">Booking activity on your account.</p></div>
      {error && <div className="card p-4 text-z-red">{error}</div>}
      {items === null && !error && <div className="card h-32 animate-pulse" />}
      {items?.length === 0 && <div className="card grid place-items-center p-14 text-center"><Bell size={34} className="text-brand/60" /><p className="mt-3 font-bold">You are all caught up</p></div>}
      {items?.map((n) => <div key={n._id} className="card flex items-center justify-between p-4 text-sm"><span className={n.read ? '' : 'font-bold'}>{n.message}</span><span className="text-xs text-muted">{dayjs(n.createdAt).format('D MMM, h:mm A')}</span></div>)}
    </div>
  );
}
