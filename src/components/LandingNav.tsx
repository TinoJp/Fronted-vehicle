import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Menu, X, LogIn } from 'lucide-react';
import Logo from './Logo';

const links = [
  { label: 'Home', to: '/#home' },
  { label: 'Services', to: '/#services' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'About', to: '/#about' },
  { label: 'Contact', to: '/#contact' },
];

export default function LandingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jump = (to: string) => {
    setOpen(false);
    const id = to.split('#')[1];
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-all duration-300 ${
        scrolled ? 'drop-shadow-[0_10px_24px_rgba(74,77,66,0.12)]' : ''
      }`}
    >
      <nav className="glass section-shell flex h-[64px] items-center justify-between rounded-2xl px-4 sm:px-6">
        <Logo />
        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <button
              key={l.to}
              onClick={() => jump(l.to)}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-mist-300 transition-colors hover:bg-white/[0.07] hover:text-white"
            >
              {l.label}
            </button>
          ))}
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/login" className="btn-ghost">
            <LogIn size={15} />
            Login
          </Link>
          <Link to="/register" className="btn-primary">
            Get Started
          </Link>
        </div>
        <button
          className="glass rounded-xl p-2.5 text-mist-100 lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <div className="glass-strong fixed inset-x-3 bottom-3 flex max-h-[82vh] flex-col gap-1 overflow-y-auto rounded-2xl p-3 lg:hidden animate-fade-up">
          {links.map((l) => (
            <button
              key={l.to}
              onClick={() => jump(l.to)}
              className="rounded-lg px-4 py-2.5 text-left text-sm font-medium text-mist-200 transition-colors hover:bg-white/[0.07] hover:text-white"
            >
              {l.label}
            </button>
          ))}
          <div className="mt-2 flex gap-2 border-t border-white/10 pt-3">
            <Link to="/login" className="btn-secondary flex-1" onClick={() => setOpen(false)}>
              Login
            </Link>
            <Link to="/register" className="btn-primary flex-1" onClick={() => setOpen(false)}>
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
