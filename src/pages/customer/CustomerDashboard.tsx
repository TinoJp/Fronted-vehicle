import { Link } from 'react-router-dom';
import {
  Car, CalendarClock, Wrench, CheckCircle2, ArrowRight, Activity, Plus, CalendarPlus, MapPin,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Spinner } from '../../components/ui/States';
import { StatusBadge, StageBadge } from '../../components/ui/Badges';
import { REPAIR_STAGE_LABELS } from '../../services/types';
import { stageIndex } from '../../services/api';
import { VehicleImage } from '../../components/ui/vehicleUtils';

const statCards = (count: { vehicles: number; upcoming: number; active: number; done: number }) => [
  { label: 'Total Vehicles', value: count.vehicles, icon: Car, tint: 'from-royal-500/25 to-royal-500/5 text-royal-300' },
  { label: 'Upcoming Appointments', value: count.upcoming, icon: CalendarClock, tint: 'from-electric-500/25 to-electric-500/5 text-electric-300' },
  { label: 'Active Repairs', value: count.active, icon: Wrench, tint: 'from-violet2-500/25 to-violet2-500/5 text-violet2-300' },
  { label: 'Completed Services', value: count.done, icon: CheckCircle2, tint: 'from-success-500/25 to-success-500/5 text-success-400' },
];

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { loading, vehicles, appointments, repairs, services, records, activities, lookup } = useData();

  if (loading) return <Spinner full />;

  const myVehicles = vehicles.filter((v) => v.customerId === user!.id);
  const myAppointments = appointments.filter((a) => a.customerId === user!.id);
  const myVehicleIds = new Set(myVehicles.map((v) => v.id));
  const myRepairs = repairs.filter((r) => myVehicleIds.size > 0 && (() => {
    const appt = lookup.appointments.get(r.appointmentId);
    return appt ? myVehicleIds.has(appt.vehicleId) : false;
  })());
  const upcoming = myAppointments.filter((a) => a.status === 'PENDING' || a.status === 'APPROVED');
  const completed = myAppointments.filter((a) => a.status === 'COMPLETED');
  const activeRepairs = myRepairs.filter((r) => r.stage !== 'COMPLETED');
  const upcomingMaintenance = records
    .filter((r) => myVehicleIds.has(r.vehicleId))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  const stats = statCards({
    vehicles: myVehicles.length,
    upcoming: upcoming.length,
    active: activeRepairs.length,
    done: completed.length,
  });

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Welcome back!</h1>
          <p className="mt-1.5 text-sm text-mist-400">
            Here's what's happening with your vehicles, {user?.fullName.split(' ')[0]}.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/customer/book" className="btn-primary text-xs sm:text-sm">
            <CalendarPlus size={16} /> Book Service
          </Link>
          <Link to="/customer/vehicles" className="btn-secondary text-xs sm:text-sm">
            <Plus size={16} /> Add Vehicle
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`glass glass-sheen glass-hover rounded-2xl p-6 anim-delay-${i + 1}`}>
            <div className="flex items-center justify-between">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${s.tint} ring-1 ring-white/10`}>
                <s.icon size={21} />
              </span>
            </div>
            <p className="mt-4 font-display text-3xl font-bold text-white">{s.value}</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-mist-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Recent appointments */}
        <div className="glass glass-sheen rounded-2xl p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">Recent Appointments</h2>
            <Link to="/customer/appointments" className="inline-flex items-center gap-1 text-xs font-semibold text-electric-300 hover:text-electric-400">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {myAppointments.slice(0, 4).map((a) => {
              const vehicle = lookup.vehicles.get(a.vehicleId);
              const service = lookup.services.get(a.serviceId);
              return (
                <div key={a.id} className="glass-soft flex flex-wrap items-center gap-3 p-4 transition-colors hover:bg-white/[0.06]">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-500/15 text-royal-300">
                    <Wrench size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{service?.name}</p>
                    <p className="truncate text-xs text-mist-400">
                      {vehicle ? `${vehicle.make} ${vehicle.model}` : 'Vehicle'} · {a.reference}
                    </p>
                  </div>
                  <div className="text-right text-xs text-mist-400">
                    <p>{a.date}</p>
                    <p>{a.time}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              );
            })}
            {myAppointments.length === 0 && (
              <p className="py-8 text-center text-sm text-mist-500">
                No appointments yet.{' '}
                <Link to="/customer/book" className="font-semibold text-electric-300">Book your first service</Link>
              </p>
            )}
          </div>
        </div>

        {/* Repair progress */}
        <div className="glass glass-sheen rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">Repair Progress</h2>
            <Link to="/customer/tracking" className="inline-flex items-center gap-1 text-xs font-semibold text-electric-300 hover:text-electric-400">
              Track <ArrowRight size={13} />
            </Link>
          </div>
          <div className="mt-4 space-y-5">
            {myRepairs.slice(0, 3).map((r) => {
              const appt = lookup.appointments.get(r.appointmentId);
              const service = appt ? lookup.services.get(appt.serviceId) : undefined;
              const idx = stageIndex(r.stage);
              const pct = ((idx + 1) / 6) * 100;
              return (
                <div key={r.id}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-white">{service?.name ?? 'Service'}</p>
                    <StageBadge stage={r.stage} />
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-royal-500 to-electric-400 transition-all duration-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-mist-500">
                    Stage {idx + 1} of 6 · {REPAIR_STAGE_LABELS[r.stage]}
                  </p>
                </div>
              );
            })}
            {myRepairs.length === 0 && (
              <p className="py-8 text-center text-sm text-mist-500">No active repair orders.</p>
            )}
          </div>
        </div>

        {/* Vehicles */}
        <div className="glass glass-sheen rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">Your Vehicles</h2>
            <Link to="/customer/vehicles" className="inline-flex items-center gap-1 text-xs font-semibold text-electric-300 hover:text-electric-400">
              Manage <ArrowRight size={13} />
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {myVehicles.map((v) => (
              <div key={v.id} className="glass-soft flex items-center gap-3 p-3">
                <VehicleImage src={v.imageUrl} className="h-11 w-16" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{v.make} {v.model}</p>
                  <p className="text-xs text-mist-400">{v.registrationNumber}</p>
                </div>
              </div>
            ))}
            {myVehicles.length === 0 && (
              <p className="py-6 text-center text-sm text-mist-500">No vehicles registered yet.</p>
            )}
          </div>
        </div>

        {/* Upcoming maintenance */}
        <div className="glass glass-sheen rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-white">Upcoming Maintenance</h2>
          <div className="mt-4 space-y-3">
            {upcomingMaintenance.map((rec) => {
              const vehicle = lookup.vehicles.get(rec.vehicleId);
              const service = lookup.services.get(rec.serviceId);
              return (
                <div key={rec.id} className="glass-soft flex items-start gap-3 p-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-warning-500/15 text-warning-400">
                    <MapPin size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{service?.name}</p>
                    <p className="text-xs text-mist-400">
                      {vehicle?.make} {vehicle?.model} · last done {new Date(rec.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              );
            })}
            {upcomingMaintenance.length === 0 && (
              <p className="py-6 text-center text-sm text-mist-500">No maintenance suggestions yet.</p>
            )}
          </div>
        </div>

        {/* Recent activity */}
        <div className="glass glass-sheen rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-white">Recent Activity</h2>
          <div className="mt-4 space-y-3">
            {activities.slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    a.type === 'success' ? 'bg-success-400' : a.type === 'warning' ? 'bg-warning-400' : 'bg-electric-400'
                  }`}
                />
                <div>
                  <p className="text-xs leading-relaxed text-mist-200">{a.message}</p>
                  <p className="mt-0.5 text-[10px] text-mist-500">{new Date(a.date).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="glass glass-sheen flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-500/15 text-electric-300">
            <Activity size={19} />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Need something specific?</p>
            <p className="text-xs text-mist-400">Jump straight into booking, tracking or your service history.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/customer/book" className="btn-primary text-xs sm:text-sm">Book a Service</Link>
          <Link to="/customer/history" className="btn-secondary text-xs sm:text-sm">Maintenance History</Link>
        </div>
      </div>
    </div>
  );
}
