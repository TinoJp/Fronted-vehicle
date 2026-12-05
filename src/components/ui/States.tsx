import { Loader2 } from 'lucide-react';

export function Spinner({ label = 'Loading…', full = false }: { label?: string; full?: boolean }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-mist-400 ${full ? 'py-24' : 'py-12'}`}>
      <Loader2 size={30} className="animate-spin text-electric-400" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  message,
  action,
}: {
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="glass glass-sheen flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-electric-300">
        <Icon size={26} />
      </div>
      <h3 className="font-display text-base font-semibold text-white">{title}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-mist-400">{message}</p>
      {action}
    </div>
  );
}
