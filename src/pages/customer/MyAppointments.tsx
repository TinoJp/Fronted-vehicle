import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Eye, Search, CalendarPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import type { Appointment, AppointmentStatus } from '../../services/types';
import { APPOINTMENT_STATUS_LABELS } from '../../services/types';
import Modal from '../../components/ui/Modal';
import { EmptyState, Spinner } from '../../components/ui/States';
import { StatusBadge } from '../../components/ui/Badges';

const FILTERS: ('ALL' | AppointmentStatus)[] = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'];

export default function MyAppointments() {
  const { user } = useAuth();
  const { loading, appointments, lookup, repairs } = useData();
  const [filter, setFilter] = useState<'ALL' | AppointmentStatus>('ALL');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<Appointment | null>(null);

  const mine = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments
      .filter((a) => a.customerId === user!.id)
      .filter((a) => filter === 'ALL' || a.status === filter)
      .filter((a) => {
        if (!q) return true;
        const v = lookup.vehicles.get(a.vehicleId);
        const s = lookup.services.get(a.serviceId);
        return [a.reference, s?.name, v?.make, v?.model, a.date].join(' ').toLowerCase().includes(q);
      });
  }, [appointments, user, filter, search, lookup]);

  const repairFor = (apptId: string) => repairs.find((r) => r.appointmentId === apptId);

  if (loading) return <Spinner full />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">My Appointments</h1>
          <p className="mt-1.5 text-sm text-mist-400">Track the status of every service request.</p>
        </div>
        <Link to="/customer/book" className="btn-primary">
          <CalendarPlus size={16} /> Book Service
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="glass flex flex-1 items-center gap-3 rounded-xl px-4 py-2.5 sm:max-w-sm">
          <Search size={16} className="shrink-0 text-mist-500" />
          <input
            className="w-full bg-transparent text-sm text-mist-100 outline-none placeholder:text-mist-500"
            placeholder="Search by reference, service or vehicle…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                filter === f
                  ? 'bg-gradient-to-r from-royal-500 to-electric-500 text-white shadow-glow'
                  : 'glass text-mist-300 hover:text-white'
              }`}
            >
              {f === 'ALL' ? 'All' : APPOINTMENT_STATUS_LABELS[f]}
            </button>
          ))}
        </div>
      </div>

      {mine.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={search || filter !== 'ALL' ? 'No matching appointments' : 'No appointments yet'}
          message={
            search || filter !== 'ALL'
              ? 'Try a different search term or status filter.'
              : 'Book your first service and it will appear here with live status updates.'
          }
          action={
            !search && filter === 'ALL' ? (
              <Link to="/customer/book" className="btn-primary mt-2">
                <CalendarPlus size={16} /> Book a Service
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="glass glass-sheen overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-white/[0.08] bg-white/[0.03]">
                <tr>
                  <th className="table-head">Reference</th>
                  <th className="table-head">Service</th>
                  <th className="table-head">Vehicle</th>
                  <th className="table-head">Date & Time</th>
                  <th className="table-head">Status</th>
                  <th className="table-head text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {mine.map((a) => {
                  const vehicle = lookup.vehicles.get(a.vehicleId);
                  const service = lookup.services.get(a.serviceId);
                  return (
                    <tr key={a.id} className="table-row">
                      <td className="table-cell font-mono text-xs font-semibold text-electric-300">{a.reference}</td>
                      <td className="table-cell font-medium text-white">{service?.name}</td>
                      <td className="table-cell text-mist-300">{vehicle ? `${vehicle.make} ${vehicle.model}` : '—'}</td>
                      <td className="table-cell text-mist-300">
                        {a.date} · {a.time}
                      </td>
                      <td className="table-cell">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="table-cell text-right">
                        <button onClick={() => setDetail(a)} className="btn-ghost px-3 py-1.5" aria-label={`View details for ${a.reference}`}>
                          <Eye size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail modal */}
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Appointment ${detail?.reference ?? ''}`}
        subtitle="Full appointment details"
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={detail.status} />
              <span className="text-xs text-mist-500">Requested {new Date(detail.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InfoRow label="Service" value={lookup.services.get(detail.serviceId)?.name ?? '—'} />
              <InfoRow
                label="Vehicle"
                value={(() => {
                  const v = lookup.vehicles.get(detail.vehicleId);
                  return v ? `${v.make} ${v.model} (${v.registrationNumber})` : '—';
                })()}
              />
              <InfoRow label="Date" value={detail.date} />
              <InfoRow label="Time" value={detail.time} />
            </div>
            <div className="glass-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">Problem description</p>
              <p className="mt-1.5 text-sm leading-relaxed text-mist-200">{detail.problem}</p>
            </div>
            {detail.statusNote && (
              <div className="rounded-xl border border-warning-400/25 bg-warning-500/10 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-warning-400">Service center note</p>
                <p className="mt-1.5 text-sm leading-relaxed text-mist-200">{detail.statusNote}</p>
              </div>
            )}
            {repairFor(detail.id) && (
              <div className="glass-soft p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">Repair order</p>
                <p className="mt-1.5 text-sm text-mist-200">
                  Mechanic: <span className="font-medium text-white">{repairFor(detail.id)!.mechanic}</span>
                </p>
                <p className="text-sm text-mist-200">
                  Estimated completion: <span className="font-medium text-white">{repairFor(detail.id)!.estimatedCompletion}</span>
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-soft p-3.5">
      <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-white">{value}</p>
    </div>
  );
}
