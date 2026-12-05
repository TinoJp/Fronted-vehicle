import { Link } from 'react-router-dom';
import { CarFront } from 'lucide-react';

export default function Logo({ to = '/', compact = false }: { to?: string; compact?: boolean }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500 to-electric-500 shadow-glow transition-transform duration-300 group-hover:scale-105">
        <CarFront size={19} className="text-white" />
        <span className="absolute inset-0 rounded-xl border border-white/25" />
      </span>
      {!compact && (
        <span className="font-display text-[15px] font-bold tracking-wide text-white">
          VEHICLE <span className="text-gradient">CARE</span>
        </span>
      )}
    </Link>
  );
}
