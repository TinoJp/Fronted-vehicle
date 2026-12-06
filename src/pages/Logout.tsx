import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Logout() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    toast('You have been signed out.', 'info');
    navigate('/login', { replace: true });
  };

  const backToAccount = () => {
    navigate(user?.role === 'ADMIN' ? '/admin' : '/customer', { replace: true });
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <section className="glass-strong glass-sheen w-full max-w-md rounded-[28px] p-6 sm:p-8 animate-fade-up">
        <div className="flex items-center justify-between">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-danger-400/30 bg-danger-500/15 text-danger-500">
            <LogOut size={23} />
          </span>
          <button
            type="button"
            onClick={backToAccount}
            className="glass flex h-10 w-10 items-center justify-center rounded-xl text-mist-400 transition-colors hover:text-mist-100"
            aria-label="Back to account"
          >
            <ArrowLeft size={18} />
          </button>
        </div>

        <div className="mt-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mist-400">Account session</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-mist-100">Sign out?</h1>
          <p className="mt-3 text-sm leading-relaxed text-mist-400">
            You are currently signed in as <span className="font-semibold text-mist-200">{user?.fullName}</span>.
            Signing out will end your session on this device.
          </p>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/[0.28] p-4">
          <ShieldCheck size={18} className="shrink-0 text-electric-600" />
          <p className="text-xs leading-relaxed text-mist-400">
            Your vehicle and service records remain securely stored.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button type="button" className="btn-secondary w-full" onClick={backToAccount}>
            Cancel
          </button>
          <button type="button" className="btn-danger w-full" onClick={signOut}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>

        <Link
          to="/"
          className="mt-5 block text-center text-xs font-medium text-mist-400 transition-colors hover:text-mist-200"
        >
          Return to homepage
        </Link>
      </section>
    </main>
  );
}
