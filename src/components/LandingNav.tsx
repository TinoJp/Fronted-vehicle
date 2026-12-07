import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Home, Wrench, ListChecks, Info, LogIn } from 'lucide-react';
import Logo from './Logo';

const links = [
  { label: 'Home', to: '/#home', icon: Home },
  { label: 'Services', to: '/#services', icon: Wrench },
  { label: 'How it works', to: '/#how-it-works', icon: ListChecks },
  { label: 'About', to: '/#about', icon: Info },
];

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const sections = ['home', 'services', 'how-it-works', 'about', 'contact'];
      const current = sections
        .map((id) => ({ id, top: document.getElementById(id)?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY }))
        .filter((section) => section.top <= 150)
        .sort((a, b) => b.top - a.top)[0];
      if (current) setActiveSection(current.id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jump = (to: string) => {
    const id = to.split('#')[1];
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-all duration-300 ${
          scrolled ? 'drop-shadow-[0_10px_24px_rgba(74,77,66,0.12)]' : ''
        }`}
      >
        <nav className="glass section-shell flex h-[64px] items-center justify-between rounded-2xl px-4 sm:px-6">
          <Logo />
          <div className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <button
                key={link.to}
                onClick={() => jump(link.to)}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-mist-300 transition-colors hover:bg-white/[0.07] hover:text-white"
              >
                {link.label}
              </button>
            ))}
          </div>
          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/login" className="btn-ghost"><LogIn size={15} /> Login</Link>
            <Link to="/register" className="btn-primary">Get Started</Link>
          </div>
        </nav>
      </header>

      <nav className="mobile-bottom-nav glass-strong fixed inset-x-3 bottom-2 z-50 grid grid-cols-5 rounded-2xl px-1.5 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] lg:hidden" aria-label="Main navigation">
        {links.map((link) => {
          const Icon = link.icon;
          const section = link.to.split('#')[1];
          const active = activeSection === section;
          return (
            <button
              key={link.to}
              type="button"
              onClick={() => jump(link.to)}
              aria-label={`${link.label} — ${({ Home: 'Go to the homepage', Services: 'Browse available services', 'How it works': 'Learn how the service works', About: 'Learn about us' } as Record<string, string>)[link.label]}`}
              title={link.label}
              className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1 transition-colors ${
                active ? 'bg-royal-500/15 text-royal-700' : 'text-mist-400 hover:bg-white/40'
              }`}
            >
              <Icon size={20} strokeWidth={2.1} />
              <span className="max-w-full truncate text-[9px] font-medium leading-tight">{link.label}</span>
            </button>
          );
        })}
        <Link
          to="/login"
          aria-label="Sign in — Open the login page"
          title="Sign in"
          className="flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1 text-mist-400 transition-colors hover:bg-white/40"
        >
          <LogIn size={20} strokeWidth={2.1} />
          <span className="text-[9px] font-medium leading-tight">Login</span>
        </Link>
      </nav>
    </>
  );
}
