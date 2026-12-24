import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import AuthShell, { Field } from '../components/AuthShell.jsx';
import api from '../services/api.js';

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const onSubmit = async (d) => {
    setLoading(true);
    try { await api.post('/auth/forgot-password', d); setSent(true); } catch (e) { toast.error(e.userMessage); } finally { setLoading(false); }
  };
  return (
    <AuthShell title="Forgot password" subtitle="We'll email you a reset link" footer={<Link to="/login" className="font-semibold text-brand">Back to login</Link>}>
      {sent ? <p className="rounded-xl bg-success/10 p-4 text-sm text-success">If that email exists, a reset link has been sent.</p> : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Email" error={errors.email?.message}>
            <input className="input" type="email" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
          </Field>
          <button disabled={loading} className="btn btn-primary w-full disabled:opacity-60">{loading ? 'Sending…' : 'Send reset link'}</button>
        </form>)}
    </AuthShell>
  );
}
