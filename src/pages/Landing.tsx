import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, CalendarCheck, Wrench, ClipboardList, CalendarClock, Activity, FolderOpen,
  CarFront, Sparkles, ShieldCheck,
} from 'lucide-react';
import LandingNav from '../components/LandingNav';
import Logo from '../components/Logo';
import { api } from '../services/api';
import type { Service } from '../services/types';
import { formatTzs } from '../services/currency';

const HERO_IMG =
  'https://images.pexels.com/photos/27517027/pexels-photo-27517027.jpeg?auto=compress&cs=tinysrgb&w=1400';
const ABOUT_IMG =
  'https://images.pexels.com/photos/33814734/pexels-photo-33814734.jpeg?auto=compress&cs=tinysrgb&w=1200';
const GARAGE_IMG =
  'https://images.pexels.com/photos/8986130/pexels-photo-8986130.jpeg?auto=compress&cs=tinysrgb&w=800';

const steps = [
  { icon: ClipboardList, title: 'Register your vehicle', desc: 'Add your vehicle details in under a minute — make, model, year and mileage.' },
  { icon: Wrench, title: 'Choose a maintenance service', desc: 'Pick from diagnostics, oil changes, brakes, tires and more with upfront pricing.' },
  { icon: CalendarClock, title: 'Schedule an appointment', desc: 'Select the date and time that suits you and describe the issue.' },
  { icon: Activity, title: 'Track your repair progress', desc: 'Follow every stage live, from vehicle check-in to quality check.' },
];

const benefits = [
  { icon: CalendarCheck, title: 'Appointment Scheduling', desc: 'Choose a vehicle, service, date and time, then send a booking request.' },
  { icon: Activity, title: 'Repair Progress', desc: 'View updates as your vehicle moves through the repair stages.' },
  { icon: FolderOpen, title: 'Maintenance History', desc: 'Review recorded services, costs and mechanic notes in one timeline.' },
  { icon: CarFront, title: 'Convenient Vehicle Management', desc: 'All your vehicles, mileage and upcoming maintenance in a single view.' },
];

export default function Landing() {
  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesUnavailable, setServicesUnavailable] = useState(false);

  useEffect(() => {
    let current = true;
    api.getServices()
      .then((items) => { if (current) setServices(items.filter((service) => service.active)); })
      .catch(() => { if (current) { setServices([]); setServicesUnavailable(true); } })
      .finally(() => { if (current) setServicesLoading(false); });
    return () => { current = false; };
  }, []);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div id="home" className="min-h-screen">
      <LandingNav />

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden pt-[72px]">
        <div className="section-shell glass-strong glass-sheen my-6 grid items-center gap-12 rounded-[2rem] p-6 py-12 sm:my-8 sm:p-10 lg:grid-cols-[1.05fr_1fr] lg:p-14">
          <div className="animate-fade-up">
            <span className="badge badge-cyan mb-6 px-3.5 py-1.5 text-xs">
              <Sparkles size={13} />
              Next-generation vehicle care platform
            </span>
            <h1 className="font-display max-w-xl text-4xl font-bold leading-[1.15] text-white sm:text-5xl lg:text-[3.4rem]">
              SMARTER VEHICLE CARE, <span className="text-gradient">SIMPLIFIED.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-[1.7] text-mist-300 sm:text-lg">
              Manage your vehicle maintenance, schedule services and monitor repair progress from one
              intelligent platform.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/login" className="btn-primary px-7 py-3 text-[15px]">
                Book a Service
                <ArrowRight size={17} />
              </Link>
              <button onClick={() => scrollTo('services')} className="btn-secondary px-7 py-3 text-[15px]">
                Explore Services
              </button>
            </div>
          </div>

          <div className="relative animate-fade-up anim-delay-2">
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-royal-500/25 via-electric-500/15 to-violet2-500/20 blur-2xl" />
            <div className="glass-strong glass-sheen relative overflow-hidden rounded-[1.6rem] p-2.5 shadow-glass-lg animate-float-slow">
              <img
                src={HERO_IMG}
                alt="Modern luxury sedan with illuminated headlights"
                className="h-[300px] w-full rounded-[1.2rem] object-cover sm:h-[360px]"
                loading="eager"
              />
              <div className="pointer-events-none absolute inset-2.5 rounded-[1.2rem] bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-semibold text-white">Precision, delivered.</p>
                  <p className="text-xs text-mist-300">Bookings · Service updates · Vehicle history</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      <section id="services" className="section-shell scroll-mt-24 py-20 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <span className="badge badge-blue mb-4">Our Services</span>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Every service your vehicle needs
          </h2>
          <p className="mt-4 text-mist-400">
            Available services and current prices from the service catalog.
          </p>
        </div>
        {servicesLoading ? (
          <p className="mt-12 text-center text-sm text-mist-400">Loading available services…</p>
        ) : services.length > 0 ? (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <div
              key={s.name}
              className={`glass glass-sheen glass-hover group rounded-2xl p-7 anim-delay-${(i % 3) + 1}`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500/25 to-electric-500/25 text-electric-300 ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-110">
                <Wrench size={23} />
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-white">{s.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist-400">{s.description}</p>
              <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                <span className="font-display text-lg font-bold text-electric-300">{formatTzs(s.price)}</span>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-mist-300 transition-colors group-hover:text-white"
                >
                  Book now <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          ))}
        </div>
        ) : (
          <p className="mt-12 text-center text-sm text-mist-400">
            {servicesUnavailable ? 'The service catalog is currently unavailable.' : 'No services are currently listed.'}
          </p>
        )}
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className="section-shell scroll-mt-24 py-20 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <span className="badge badge-violet mb-4">How It Works</span>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            From booking to driving away
          </h2>
          <p className="mt-4 text-mist-400">Four simple steps between you and a freshly serviced vehicle.</p>
        </div>
        <div className="relative mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-0 right-0 top-9 hidden h-px bg-gradient-to-r from-transparent via-electric-400/40 to-transparent lg:block" />
          {steps.map((s, i) => (
            <div key={s.title} className={`glass glass-sheen glass-hover relative rounded-2xl p-6 anim-delay-${i + 1}`}>
              <span className="absolute -top-3 right-5 font-display text-5xl font-bold text-white/[0.07]">
                {i + 1}
              </span>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500/30 to-violet2-500/25 text-violet2-300 ring-1 ring-white/10">
                <s.icon size={21} />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist-400">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= ABOUT / BENEFITS ================= */}
      <section id="about" className="section-shell scroll-mt-24 py-20 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative order-2 lg:order-1">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-tr from-electric-500/20 to-royal-500/15 blur-2xl" />
            <div className="glass-strong relative overflow-hidden rounded-[1.5rem] p-2.5">
              <img
                src={ABOUT_IMG}
                alt="Modern automotive repair workshop"
                className="h-[320px] w-full rounded-[1.1rem] object-cover"
                loading="lazy"
              />
            </div>
            <div className="glass absolute -bottom-6 right-6 hidden items-center gap-3 rounded-2xl px-5 py-4 sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-500/15 text-electric-300">
                <ShieldCheck size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Vehicle care</p>
                <p className="text-xs text-mist-400">Service information in one place</p>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <span className="badge badge-cyan mb-4">Why Vehicle Care</span>
            <h2 className="font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
              Built for drivers who expect more
            </h2>
            <p className="mt-4 leading-relaxed text-mist-400">
              Vehicle Care brings your vehicle details, service bookings and repair updates into one
              place, making it easier to stay informed about your vehicle.
            </p>
            <div className="mt-8 space-y-4">
              {benefits.map((b) => (
                <div key={b.title} className="glass-soft glass-hover flex items-start gap-4 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500/25 to-electric-500/25 text-electric-300">
                    <b.icon size={19} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{b.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-mist-400">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= CTA STRIP ================= */}
      <section className="section-shell py-14">
        <div className="glass-strong glass-sheen relative overflow-hidden rounded-[1.6rem] px-8 py-12 sm:px-14">
          <img
            src={GARAGE_IMG}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-15"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/85 via-navy-950/60 to-navy-950/85" />
          <div className="relative flex flex-col items-center gap-6 text-center lg:flex-row lg:justify-between lg:text-left">
            <div>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Ready to give your vehicle the care it deserves?
              </h2>
              <p className="mt-3 max-w-xl text-mist-300">
                Schedule services, follow repair updates and keep your vehicle history together
                with Vehicle Care.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/register" className="btn-primary px-7 py-3 text-[15px]">
                Create Account <ArrowRight size={17} />
              </Link>
              <Link to="/login" className="btn-secondary px-7 py-3 text-[15px]">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CONTACT + FOOTER ================= */}
      <footer id="contact" className="section-shell scroll-mt-24 pb-10 pt-16">
        <div className="glass rounded-2xl p-8 sm:p-10">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <Logo />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-mist-400">
                The intelligent platform for scheduling vehicle maintenance and tracking repairs —
                premium care, zero friction.
              </p>
            </div>
            <div>
              <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">Company</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><button onClick={() => scrollTo('about')} className="text-mist-400 transition-colors hover:text-white">About</button></li>
                <li><button onClick={() => scrollTo('services')} className="text-mist-400 transition-colors hover:text-white">Services</button></li>
                <li><button onClick={() => scrollTo('how-it-works')} className="text-mist-400 transition-colors hover:text-white">How It Works</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">Services</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                {services.slice(0, 4).map((s) => (
                  <li key={s.name}>
                    <button onClick={() => scrollTo('services')} className="text-mist-400 transition-colors hover:text-white">
                      {s.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-xs text-mist-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Vehicle Care. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
