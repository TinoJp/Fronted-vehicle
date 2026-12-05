import { Link } from 'react-router-dom';
import {
  Users, Car, CalendarClock, Wrench, CheckCircle2, CalendarPlus, ClipboardList, ArrowRight,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Spinner } from '../../components/ui/States';
import { StatusBadge, StageBadge } from '../../components/ui/Badges';
import { stageIndex } from '../../services/api';
import { REPAIR_STAGE_LABELS } from '../../services/types';
import { formatTzs } from '../../services/currency';

export default function AdminDashboard() {
  const { loading, accounts, vehicles, appointments, repairs, services, lookup } = useData();

  if (loading) return <Spinner full />;

  const customers = accounts.filter((u) => u.role === 'CUSTOMER');
  const pending = appointments.filter((a) => a.status === 'PENDING');
  const active = repairs.filter((r) => r.stage !== 'COMPLETED');
  const completed = appointments.filter((a) => a.status === 'COMPLETED');
  const revenue = completed.reduce((sum, a) => sum + (lookup.services.get(a.serviceId)?.price ?? 0), 0);

  const stats = [
    { label: 'Total Customers', value: customers.length, icon: Users, tint: 'from-royal-500/25 to-royal-500/5 text-royal-300' },
    { label: 'Registered Vehicles', value: vehicles.length, icon: Car, tint: 'from-electric-500/25 to-electric-500/5 text-electric-300' },
    { label: 'Pending Appointments', value: pending.length, icon: CalendarClock, tint: 'from-warning-500/25 to-warning-500/5 text-warning-400' },
    { label: 'Active Repairs', value: active.length, icon: Wrench, tint: 'from-violet2-500/25 to-violet2-500/5 text-violet2-300' },
    { label: 'Completed Services', value: completed.length, icon: CheckCircle2, tint: 'from-success-500/25 to-success-500/5 text-success-400' },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Service Center Overview</h1>
          <p className="mt-1.5 text-sm text-mist-400">Operations at a glance — requests, workload and revenue.</p>
        </div>
        <Link to="/admin/appointments" className="btn-primary">
          <CalendarPlus size={16} /> Review Requests ({pending.length})
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s, i) => (
          <div key={s.label} className={`glass glass-sheen glass-hover rounded-2xl p-5 anim-delay-${(i % 5) + 1}`}>
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${s.tint} ring-1 ring-white/10`}>
              <s.icon size={18} />
            </span>
            <p className="mt-3.5 font-display text-3xl font-bold text-white">{s.value}</p>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-mist-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Incoming requests */}
        <div className="glass glass-sheen rounded-2xl p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">Pending Appointment Requests</h2>
            <Link to="/admin/appointments" className="inline-flex items-center gap-1 text-xs font-semibold text-electric-300 hover:text-electric-400">
              Manage <ArrowRight size={13} />
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {pending.slice(0, 4).map((a) => {
              const customer = lookup.users.get(a.customerId);
              const service = lookup.services.get(a.serviceId);
              const vehicle = lookup.vehicles.get(a.vehicleId);
              return (
                <div key={a.id} className="glass-soft flex flex-wrap items-center gap-3 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning-500/15 text-warning-400">
                    <CalendarClock size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {service?.name} — {customer?.fullName}
                    </p>
                    <p className="truncate text-xs text-mist-400">
                      {a.reference} · {vehicle?.make} {vehicle?.model} · {a.date} {a.time}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              );
            })}
            {pending.length === 0 && <p className="py-8 text-center text-sm text-mist-500">No pending requests — all clear.</p>}
          </div>
        </div>

        {/* Repair workload */}
        <div className="glass glass-sheen rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">Workshop Load</h2>
            <Link to="/admin/repairs" className="inline-flex items-center gap-1 text-xs font-semibold text-electric-300 hover:text-electric-400">
              Repairs <ArrowRight size={13} />
            </Link>
          </div>
          <div className="mt-4 space-y-4">
            {repairs.slice(0, 4).map((r) => {
              const appt = lookup.appointments.get(r.appointmentId);
              const idx = stageIndex(r.stage);
              return (
                <div key={r.id}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-white">{appt?.reference}</p>
                    <StageBadge stage={r.stage} />
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-royal-500 to-electric-400"
                      style={{ width: `${((idx + 1) / 6) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-mist-500">{r.mechanic} · {REPAIR_STAGE_LABELS[r.stage]}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick figures */}
        <div className="glass glass-sheen rounded-2xl p-6 xl:col-span-3">
          <h2 className="font-display text-base font-semibold text-white">Business Snapshot</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Snapshot icon={CheckCircle2} label="Revenue from completed work" value={formatTzs(revenue)} />
            <Snapshot icon={ClipboardList} label="Service catalog size" value={`${services.length} services`} />
            <Snapshot icon={Users} label="Customer base" value={`${customers.length} customers`} />
            <Snapshot icon={Wrench} label="Repairs in workshop" value={`${active.length} in progress`} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Snapshot({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div className="glass-soft flex items-center gap-3.5 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-500/15 text-royal-300">
        <Icon size={17} />
      </span>
      <div>
        <p className="font-display text-base font-bold text-white">{value}</p>
        <p className="text-[11px] text-mist-400">{label}</p>
      </div>
    </div>
  );
}
