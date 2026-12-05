import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, Phone, User, UserPlus, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Field, PasswordInput } from '../components/ui/Field';

interface Errors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirm?: string;
}

export default function Register() {
  const { register, loading, error } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Errors>({});

  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const strength = useMemo(() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  }, [form.password]);

  const validate = (): boolean => {
    const next: Errors = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    else if (form.fullName.trim().length < 3) next.fullName = 'Enter your full name.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.phone.trim()) next.phone = 'Phone number is required.';
    else if (!/^[+\d][\d\s\-()]{6,}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number.';
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    else if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password))
      next.password = 'Include at least one uppercase letter and one number.';
    if (!form.confirm) next.confirm = 'Confirm your password.';
    else if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await register(form);
      toast('Account created — welcome to Vehicle Care!', 'success');
      navigate('/customer', { replace: true });
    } catch {
      // error surfaced through context
    }
  };

  const strengthLabel = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['bg-danger-500', 'bg-danger-500', 'bg-warning-400', 'bg-electric-400', 'bg-success-400'][strength];

  return (
    <div className="flex min-h-screen">
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md animate-fade-up">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-mist-400 transition-colors hover:text-white">
            <ArrowLeft size={16} /> Back to home
          </Link>
          <h1 className="font-display text-3xl font-bold text-white">Create your account</h1>
          <p className="mt-2 text-sm text-mist-400">Start managing your vehicle care in minutes.</p>

          <form onSubmit={submit} className="glass glass-sheen mt-8 space-y-5 rounded-2xl p-7" noValidate>
            <Field label="Full Name" error={errors.fullName} ok={!errors.fullName && form.fullName.length >= 3}>
              <div className="relative">
                <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500" />
                <input
                  className={`field-input pl-10 ${errors.fullName ? 'error' : ''}`}
                  placeholder="Alex Morgan"
                  value={form.fullName}
                  onChange={(e) => set('fullName')(e.target.value)}
                  autoComplete="name"
                />
              </div>
            </Field>

            <Field label="Email Address" error={errors.email} ok={!errors.email && /^\S+@\S+\.\S+$/.test(form.email)}>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500" />
                <input
                  type="email"
                  className={`field-input pl-10 ${errors.email ? 'error' : ''}`}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => set('email')(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </Field>

            <Field label="Phone Number" error={errors.phone} ok={!errors.phone && form.phone.length > 6}>
              <div className="relative">
                <Phone size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500" />
                <input
                  type="tel"
                  className={`field-input pl-10 ${errors.phone ? 'error' : ''}`}
                  placeholder="+1 (555) 000-0000"
                  value={form.phone}
                  onChange={(e) => set('phone')(e.target.value)}
                  autoComplete="tel"
                />
              </div>
            </Field>

            <Field label="Password" error={errors.password} hint="8+ characters with an uppercase letter and a number.">
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500" />
                <div className="pl-10">
                  <PasswordInput value={form.password} onChange={set('password')} error={!!errors.password} placeholder="Create a password" autoComplete="new-password" />
                </div>
              </div>
              {form.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${strengthColor}`}
                      style={{ width: `${(strength / 4) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-mist-400">{strengthLabel}</span>
                </div>
              )}
            </Field>

            <Field label="Confirm Password" error={errors.confirm} ok={!errors.confirm && form.confirm.length > 0 && form.confirm === form.password}>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500" />
                <div className="pl-10">
                  <PasswordInput value={form.confirm} onChange={set('confirm')} error={!!errors.confirm} placeholder="Repeat your password" autoComplete="new-password" />
                </div>
              </div>
            </Field>

            {error && (
              <p className="flex items-center gap-2 rounded-xl border border-danger-400/30 bg-danger-500/10 px-4 py-3 text-sm text-danger-400">
                <ShieldCheck size={15} /> {error}
              </p>
            )}

            <button type="submit" className="btn-primary w-full py-3" disabled={loading}>
              {loading ? 'Creating account…' : <><UserPlus size={17} /> Create Account</>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-mist-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-electric-300 transition-colors hover:text-electric-400">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right visual panel */}
      <div className="relative hidden flex-1 overflow-hidden lg:block">
        <img
          src="https://images.pexels.com/photos/8985667/pexels-photo-8985667.jpeg?auto=compress&cs=tinysrgb&w=1400"
          alt="Mechanic servicing a car in a modern garage"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-bl from-navy-950/95 via-navy-950/60 to-electric-600/25" />
        <div className="relative flex h-full items-center p-12">
          <div className="glass-strong glass-sheen max-w-md rounded-2xl p-8">
            <h2 className="font-display text-2xl font-bold leading-snug text-white">
              Your vehicle's entire history, one dashboard.
            </h2>
            <ul className="mt-6 space-y-4 text-sm text-mist-300">
              {[
                'Book any service in six guided steps',
                'Track repairs through six workshop stages',
                'Digital history for every vehicle you own',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success-500/15 text-success-400">
                    <ShieldCheck size={13} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
