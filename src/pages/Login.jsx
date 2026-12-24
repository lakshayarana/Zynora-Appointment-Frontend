import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { backTo } from '../routes/ProtectedRoute.jsx';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import AuthShell, { Field } from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const auth = useAuth();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await auth.login(data);
      toast.success('Welcome back!');
      nav(backTo(loc.state), { replace: true });
    } catch (e) {
      toast.error(e.userMessage);
    } finally { setLoading(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your bookings"
      footer={<>New here? <Link to="/register" className="font-semibold text-brand">Create an account</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Email" error={errors.email?.message}>
          <input className="input" type="email" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <input className="input" type="password" {...register('password', { required: 'Password is required' })} />
        </Field>
        <button disabled={loading} className="btn btn-primary w-full disabled:opacity-60">{loading ? 'Logging in…' : 'Log in'}</button>
        <Link to="/forgot-password" className="block text-center text-sm font-medium text-brand">Forgot password?</Link>
      </form>
    </AuthShell>
  );
}
