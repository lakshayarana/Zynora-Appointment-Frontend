import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Copy, Pencil, Trash2, Clock, Link2, X, ExternalLink } from 'lucide-react';
import { Field } from '../../components/AuthShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';
import { copyText } from '../../utils/copy.js';
import useEscape from '../../hooks/useEscape.js';

const LOCATIONS = { google_meet: 'Google Meet', zoom: 'Zoom', phone: 'Phone call', in_person: 'In person' };
const blank = { title: '', slug: '', description: '', duration: 30, location: 'google_meet', locationDetail: '', bufferBefore: 0, bufferAfter: 0, maxPerDay: 0, minNoticeMinutes: 240, maxDaysAhead: 60, isActive: true, questions: [] };

function EventModal({ event, onClose, onSaved }) {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({ defaultValues: event || blank });
  const [questions, setQuestions] = useState(event?.questions || []);
  const [saving, setSaving] = useState(false);
  const num = (v) => ({ setValueAs: (x) => Number(x) });

  const submit = async (d) => {
    setSaving(true);
    const body = { ...d, questions: questions.filter((q) => q.label.trim()), duration: Number(d.duration) };
    try {
      const r = event?._id ? await api.put(`/events/${event._id}`, body) : await api.post('/events', body);
      toast.success(event?._id ? 'Event updated' : 'Event created');
      onSaved(r.data.event);
    } catch (e) { toast.error(e.userMessage); } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit(submit)} className="card max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto p-6">
        <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">{event?._id ? 'Edit event type' : 'New event type'}</h2><button type="button" onClick={onClose} aria-label="Close"><X /></button></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" error={errors.title?.message}><input className="input" {...register('title', { required: 'Required' })} onBlur={(e) => !watch('slug') && setValue('slug', e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))} /></Field>
          <Field label="URL slug" error={errors.slug?.message}><input className="input" {...register('slug', { required: 'Required', pattern: { value: /^[a-z0-9-]+$/, message: 'Lowercase letters, numbers, -' } })} /></Field>
        </div>
        <Field label="Description"><textarea rows={2} className="input" {...register('description')} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Duration"><select className="input" {...register('duration')}>{[15, 30, 45, 60].map((m) => <option key={m} value={m}>{m} minutes</option>)}</select></Field>
          <Field label="Location"><select className="input" {...register('location')}>{Object.entries(LOCATIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        </div>
        <Field label="Location details (link, phone or address)"><input className="input" {...register('locationDetail')} /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Buffer before (min)"><input type="number" min="0" max="120" className="input" {...register('bufferBefore', num())} /></Field>
          <Field label="Buffer after (min)"><input type="number" min="0" max="120" className="input" {...register('bufferAfter', num())} /></Field>
          <Field label="Max per day (0 = ∞)"><input type="number" min="0" className="input" {...register('maxPerDay', num())} /></Field>
          <Field label="Min notice (min)"><input type="number" min="0" className="input" {...register('minNoticeMinutes', num())} /></Field>
          <Field label="Book up to (days)"><input type="number" min="1" max="365" className="input" {...register('maxDaysAhead', num())} /></Field>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between"><span className="text-sm font-medium">Booking questions</span>
            <button type="button" className="text-sm font-semibold text-brand" onClick={() => setQuestions([...questions, { label: '', type: 'text', required: false }])}>+ Add question</button></div>
          {questions.map((q, i) => (
            <div key={i} className="mb-2 flex items-center gap-2">
              <input className="input" placeholder="Question" value={q.label} onChange={(e) => setQuestions(questions.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} />
              <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={q.required} onChange={(e) => setQuestions(questions.map((x, j) => j === i ? { ...x, required: e.target.checked } : x))} />Req.</label>
              <button type="button" aria-label="Remove question" title="Remove question" onClick={() => setQuestions(questions.filter((_, j) => j !== i))}><Trash2 size={16} className="text-z-red" /></button>
            </div>))}
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register('isActive')} /> Active (accepting bookings)</label>
        <div className="flex justify-end gap-3"><button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button><button disabled={saving} className="btn btn-primary disabled:opacity-60">{saving ? 'Saving…' : 'Save'}</button></div>
      </form>
    </div>
  );
}

export default function EventTypes() {
  const { user } = useAuth();
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  useEscape(!!modal, useCallback(() => setModal(null), []));

  const load = () => api.get('/events').then((r) => setEvents(r.data.events)).catch((e) => setError(e.userMessage));
  useEffect(() => { load(); }, []);

  const url = (e) => `${window.location.origin}/${user.username}/${e.slug}`;
  const copy = (e) => copyText(url(e));
  const toggle = async (e) => { try { await api.put(`/events/${e._id}`, { isActive: !e.isActive }); load(); } catch (x) { toast.error(x.userMessage); } };
  const dup = async (e) => { try { await api.post(`/events/${e._id}/duplicate`); toast.success('Duplicated'); load(); } catch (x) { toast.error(x.userMessage); } };
  const del = async (e) => {
    if (!confirm(`Delete "${e.title}"? This cannot be undone.`)) return;
    try { await api.delete(`/events/${e._id}`); toast.success('Deleted'); load(); } catch (x) { toast.error(x.userMessage); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-extrabold">Event types</h1><p className="text-sm text-muted">Create the meetings people can book with you.</p></div>
        <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={18} /> New event</button>
      </div>
      {error && <div className="card p-6 text-z-red">{error}</div>}
      {!events && !error && <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="card h-44 animate-pulse" />)}</div>}
      {events?.length === 0 && (
        <div className="card grid place-items-center p-16 text-center">
          <Link2 size={36} className="text-brand/60" /><p className="mt-3 font-bold">No event types yet</p>
          <p className="text-sm text-muted">Create your first one to get a booking link.</p>
        </div>)}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {events?.map((e) => (
          <div key={e._id} className="card tilt overflow-hidden" style={{ borderTop: `4px solid ${e.color}` }}>
            <div className="space-y-2 p-5">
              <div className="flex items-start justify-between"><h3 className="font-bold">{e.title}</h3>
                <button onClick={() => toggle(e)} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.isActive ? 'bg-success/10 text-success' : 'bg-slate-200 text-muted'}`}>{e.isActive ? 'Active' : 'Inactive'}</button></div>
              <p className="flex items-center gap-2 text-sm text-muted"><Clock size={14} />{e.duration} min · {LOCATIONS[e.location]}</p>
              <p className="truncate text-xs text-muted">/{user.username}/{e.slug}</p>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2">
              <button onClick={() => copy(e)} className="flex items-center gap-1 text-sm font-semibold text-brand"><Link2 size={14} /> Copy link</button>
              <div className="flex gap-3 text-muted">
                <a href={url(e)} target="_blank" rel="noreferrer" title="Preview"><ExternalLink size={16} /></a>
                <button title="Edit" onClick={() => setModal(e)}><Pencil size={16} /></button>
                <button title="Duplicate" onClick={() => dup(e)}><Copy size={16} /></button>
                <button title="Delete" onClick={() => del(e)}><Trash2 size={16} className="text-z-red" /></button>
              </div>
            </div>
          </div>))}
      </div>
      {modal && <EventModal event={modal._id ? modal : null} onClose={() => setModal(null)} onSaved={() => { setModal(null); load(); }} />}
    </div>
  );
}
