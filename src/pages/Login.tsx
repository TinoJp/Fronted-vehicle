import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, LogIn, ShieldCheck, CarFront } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Field, PasswordInput } from '../components/ui/Field';

export default function Login() {
  const { login, loading, error } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const next: typeof errors = {};
    if (!email.trim()) next.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Password is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const user = await login(email.trim(), password);
      toast(`Welcome back, ${user.fullName.split(' ')[0]}!`, 'success');
      navigate(user.role === 'ADMIN' ? '/admin' : '/customer', { replace: true });
    } catch {
      // error surfaced through context
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left visual panel */}
      <div className="relative hidden flex-1 overflow-hidden lg:block">
        <img
          src="https://images.pexels.com/photos/28984433/pexels-photo-28984433.jpeg?auto=compress&cs=tinysrgb&w=1400"
          alt="Modern sports car in a dimly lit garage"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-navy-950/95 via-navy-950/60 to-royal-600/30" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-mist-300 transition-colors hover:text-white">
            <ArrowLeft size={16} /> Back to home
          </Link>
          <div>
            <div className="glass-strong glass-sheen max-w-md rounded-2xl p-8 animate-fade-up">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500 to-electric-500 text-white">
                <CarFront size={24} />
              </span>
              <h2 className="mt-6 font-display text-2xl font-bold leading-snug text-white">
                One platform for every mile your vehicle covers.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-mist-300">
                Schedule services, follow repairs stage by stage and keep a complete digital history
                of every vehicle you own.
              </p>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-electric-300">
                <ShieldCheck size={15} /> Secured with role-based access
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md animate-fade-up">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-mist-400 transition-colors hover:text-white lg:hidden">
            <ArrowLeft size={16} /> Back to home
          </Link>
          <h1 className="font-display text-3xl font-bold text-white">Welcome back</h1>
          <p className="mt-2 text-sm text-mist-400">Sign in to manage your vehicles and services.</p>

          <form onSubmit={submit} className="glass glass-sheen mt-8 space-y-5 rounded-2xl p-7" noValidate>
            <Field label="Email Address" error={errors.email} ok={errors.email === undefined && email.length > 0}>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500" />
                <input
                  type="email"
                  className={`field-input pl-10 ${errors.email ? 'error' : ''}`}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </Field>

            <Field label="Password" error={errors.password}>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500" />
                <div className="pl-10">
                  <PasswordInput value={password} onChange={setPassword} error={!!errors.password} placeholder="Your password" autoComplete="current-password" />
                </div>
              </div>
            </Field>

            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer items-center gap-2 text-mist-300 select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-navy-900 accent-electric-500"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => toast('Password reset is handled by your service center. Contact care@vehiclecare.com.', 'info')}
                className="font-medium text-electric-300 transition-colors hover:text-electric-400"
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <p className="flex items-center gap-2 rounded-xl border border-danger-400/30 bg-danger-500/10 px-4 py-3 text-sm text-danger-400">
                <ShieldCheck size={15} /> {error}
              </p>
            )}

            <button type="submit" className="btn-primary w-full py-3" disabled={loading}>
              {loading ? 'Signing in…' : <><LogIn size={17} /> Sign In</>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-mist-400">
            New to Vehicle Care?{' '}
            <Link to="/register" className="font-semibold text-electric-300 transition-colors hover:text-electric-400">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
