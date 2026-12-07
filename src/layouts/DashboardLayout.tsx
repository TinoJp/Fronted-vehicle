import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { MoreHorizontal, X, LogOut, Bell, Gauge } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { ActivityEntry } from '../services/types';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ui/ConfirmDialog';

export interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  end?: boolean;
}

export default function DashboardLayout({ items, homePath }: { items: NavItem[]; homePath: string }) {
  const { user, logout } = useAuth();
  const { activities } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const [showActivities, setShowActivities] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    setMoreOpen(false);
    setShowActivities(false);
  }, [location.pathname]);

  const initials = user?.fullName.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  const doLogout = () => {
    logout();
    setConfirmLogout(false);
    toast('You have been signed out.', 'info');
    navigate('/login', { replace: true });
  };

  const extraItems = items.slice(4);
  const visibleItems = items.slice(0, 4);

  const sidebar = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pt-5 pb-5">
        <Logo to={homePath} />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Main navigation">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-royal-500/30 to-electric-500/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ring-1 ring-electric-400/30'
                  : 'text-mist-400 hover:bg-white/[0.06] hover:text-white'
              }`
            }
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
        <button
          onClick={() => setConfirmLogout(true)}
          className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-mist-400 transition-all duration-200 hover:bg-danger-500/10 hover:text-danger-400"
        >
          <LogOut size={18} />
          Logout
        </button>
      </nav>
      <div className="border-t border-white/[0.07] p-4">
        <Link to={`${homePath}/settings`} className="glass-soft flex items-center gap-3 p-3 transition-colors hover:bg-white/[0.08]">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${user?.avatarColor ?? 'from-royal-500 to-electric-500'} text-xs font-bold text-white`}>
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
            <p className="truncate text-xs text-mist-500">{user?.role === 'ADMIN' ? 'Administrator' : 'Customer'}</p>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop navigation remains a full sidebar. */}
      <aside className="glass fixed inset-y-0 left-0 z-40 hidden w-[264px] rounded-none border-y-0 border-l-0 lg:block">
        {sidebar()}
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-[264px]">
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-navy-950/70 backdrop-blur-2xl">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-7">
            <div className="hidden items-center gap-2 text-sm text-mist-400 sm:flex">
              <Gauge size={15} className="text-electric-300" />
              {user?.role === 'ADMIN' ? 'Service Center Console' : 'Customer Portal'}
            </div>
            <div className="ml-auto flex items-center gap-3">
              <div className="relative">
                <button
                  onClick={() => setShowActivities((s) => !s)}
                  className="glass relative rounded-xl p-2.5 text-mist-300 transition-colors hover:text-white"
                  aria-label="Notifications"
                  aria-expanded={showActivities}
                >
                  <Bell size={17} />
                  {activities.length > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-electric-500 text-[9px] font-bold text-white">
                      {Math.min(activities.length, 9)}
                    </span>
                  )}
                </button>
                {showActivities && (
                  <div className="glass-strong absolute right-0 top-12 z-50 w-[min(88vw,340px)] rounded-2xl p-4 animate-fade-up">
                    <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">Recent activity</p>
                    <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                      {activities.slice(0, 6).map((a: ActivityEntry) => (
                        <div key={a.id} className="glass-soft flex items-start gap-2.5 p-3">
                          <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                            a.type === 'success' ? 'bg-success-400' : a.type === 'warning' ? 'bg-warning-400' : 'bg-electric-400'
                          }`} />
                          <div>
                            <p className="text-xs leading-relaxed text-mist-200">{a.message}</p>
                            <p className="mt-0.5 text-[10px] text-mist-500">{new Date(a.date).toLocaleDateString()}</p>
                          </div>
                        </div>
                      ))}
                      {activities.length === 0 && <p className="py-3 text-sm text-mist-400">No recent activity.</p>}
                    </div>
                  </div>
                )}
              </div>
              <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${user?.avatarColor ?? 'from-royal-500 to-electric-500'} text-xs font-bold text-white ring-2 ring-white/15`}>
                {initials}
              </span>
            </div>
          </div>
        </header>

        <main className="page-shell animate-fade-up" key={location.pathname}>
          <Outlet />
        </main>
      </div>

      {/* Mobile: icon-only bottom navigation. Additional destinations live in More. */}
      <nav className="mobile-bottom-nav glass-strong fixed inset-x-3 bottom-2 z-40 grid grid-cols-5 rounded-2xl px-1.5 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] lg:hidden" aria-label="Mobile navigation">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            aria-label={`${item.label} — Open ${item.label.toLowerCase()} page`}
            title={item.label}
            className={({ isActive }) =>
              `flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1 transition-colors ${
                isActive ? 'bg-royal-500/15 text-royal-700' : 'text-mist-400 hover:bg-white/40'
              }`
            }
          >
            <item.icon size={20} strokeWidth={2.1} />
            <span className="max-w-full truncate text-[9px] font-medium leading-tight">{item.label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1 transition-colors ${
            moreOpen || extraItems.some((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`))
              ? 'bg-royal-500/15 text-royal-700'
              : 'text-mist-400 hover:bg-white/40'
          }`}
          aria-label="More navigation options"
          aria-expanded={moreOpen}
        >
          <MoreHorizontal size={20} />
          <span className="text-[9px] font-medium leading-tight">More</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="More navigation">
          <button className="absolute inset-0 bg-navy-950/45 backdrop-blur-sm" onClick={() => setMoreOpen(false)} aria-label="Close navigation" />
          <section className="glass-strong absolute inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] max-h-[65vh] overflow-y-auto rounded-3xl p-4 animate-fade-up">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-mist-100">More</p>
              <button onClick={() => setMoreOpen(false)} className="glass rounded-lg p-2" aria-label="Close more menu"><X size={17} /></button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {extraItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl p-2 text-center text-xs font-medium ${
                      isActive ? 'bg-royal-500/15 text-royal-700' : 'glass-soft text-mist-300'
                    }`
                  }
                >
                  <item.icon size={21} />
                  <span className="line-clamp-2">{item.label}</span>
                </NavLink>
              ))}
              <button
                onClick={() => { setMoreOpen(false); setConfirmLogout(true); }}
                className="glass-soft flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl p-2 text-xs font-medium text-danger-500"
              >
                <LogOut size={21} />
                Logout
              </button>
            </div>
          </section>
        </div>
      )}

      <ConfirmDialog
        open={confirmLogout}
        title="Sign out"
        message="Are you sure you want to sign out of Vehicle Care?"
        confirmLabel="Sign out"
        destructive
        onConfirm={doLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
}
