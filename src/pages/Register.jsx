import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import AuthShell, { Field } from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const auth = useAuth();
  const username = watch('username') || 'username';

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await auth.register(data);
      toast.success('Account created!');
      nav('/dashboard');
    } catch (e) {
      toast.error(e.userMessage);
    } finally { setLoading(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="Your booking page is one step away"
      footer={<>Already registered? <Link to="/login" className="font-semibold text-brand">Log in</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Full name" error={errors.name?.message}>
          <input className="input" {...register('name', { required: 'Name is required' })} />
        </Field>
        <Field label="Username" error={errors.username?.message}>
          <input className="input" {...register('username', { required: 'Username is required', pattern: { value: /^[a-z0-9_-]{3,30}$/, message: '3–30 chars: lowercase letters, numbers, - or _' } })} />
          <span className="mt-1 block text-xs text-muted">zynora.com/{username}</span>
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input className="input" type="email" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <input className="input" type="password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'At least 8 characters' } })} />
        </Field>
        <button disabled={loading} className="btn btn-primary w-full disabled:opacity-60">{loading ? 'Creating…' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
