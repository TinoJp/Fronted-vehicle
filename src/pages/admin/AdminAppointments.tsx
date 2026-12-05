import { useMemo, useState } from 'react';
import { CalendarDays, Eye, Check, X } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import type { Appointment, AppointmentStatus } from '../../services/types';
import { APPOINTMENT_STATUS_LABELS } from '../../services/types';
import Modal from '../../components/ui/Modal';
import { EmptyState, Spinner } from '../../components/ui/States';
import { StatusBadge } from '../../components/ui/Badges';
import { formatTzs } from '../../services/currency';

const FILTERS: ('ALL' | AppointmentStatus)[] = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'];

export default function AdminAppointments() {
  const { loading, appointments, lookup, refresh } = useData();
  const { toast } = useToast();
  const [filter, setFilter] = useState<'ALL' | AppointmentStatus>('ALL');
  const [detail, setDetail] = useState<Appointment | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Appointment | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(
    () => appointments.filter((a) => filter === 'ALL' || a.status === filter),
    [appointments, filter],
  );

  const approve = async (a: Appointment) => {
    setBusy(true);
    try {
      await api.setAppointmentStatus(a.id, 'APPROVED');
      toast(`Appointment ${a.reference} approved. Repair order opened.`, 'success');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const reject = async () => {
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      toast('Provide a reason for the rejection.', 'error');
      return;
    }
    setBusy(true);
    try {
      await api.setAppointmentStatus(rejectTarget.id, 'REJECTED', rejectReason.trim());
      toast(`Appointment ${rejectTarget.reference} rejected.`, 'info');
      setRejectTarget(null);
      setRejectReason('');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner full />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Appointments</h1>
        <p className="mt-1.5 text-sm text-mist-400">Review requests, approve or reject, and inspect details.</p>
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
            {f === 'ALL' ? `All (${appointments.length})` : `${APPOINTMENT_STATUS_LABELS[f]} (${appointments.filter((a) => a.status === f).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No appointments" message="No appointment requests match this filter." />
      ) : (
        <div className="glass glass-sheen overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead className="border-b border-white/[0.08] bg-white/[0.03]">
                <tr>
                  <th className="table-head">Reference</th>
                  <th className="table-head">Customer</th>
                  <th className="table-head">Service</th>
                  <th className="table-head">Vehicle</th>
                  <th className="table-head">Slot</th>
                  <th className="table-head">Status</th>
                  <th className="table-head text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => {
                  const customer = lookup.users.get(a.customerId);
                  const service = lookup.services.get(a.serviceId);
                  const vehicle = lookup.vehicles.get(a.vehicleId);
                  return (
                    <tr key={a.id} className="table-row">
                      <td className="table-cell font-mono text-xs font-semibold text-electric-300">{a.reference}</td>
                      <td className="table-cell text-mist-200">{customer?.fullName}</td>
                      <td className="table-cell font-medium text-white">{service?.name}</td>
                      <td className="table-cell text-mist-300">{vehicle ? `${vehicle.make} ${vehicle.model}` : '—'}</td>
                      <td className="table-cell text-mist-300">{a.date} · {a.time}</td>
                      <td className="table-cell"><StatusBadge status={a.status} /></td>
                      <td className="table-cell">
                        <div className="flex justify-end gap-1">
                          {a.status === 'PENDING' && (
                            <>
                              <button onClick={() => approve(a)} disabled={busy} className="btn-ghost px-2.5 py-1.5 text-success-400 hover:bg-success-500/10" aria-label="Approve" title="Approve">
                                <Check size={15} />
                              </button>
                              <button onClick={() => setRejectTarget(a)} disabled={busy} className="btn-ghost px-2.5 py-1.5 text-danger-400 hover:bg-danger-500/10" aria-label="Reject" title="Reject">
                                <X size={15} />
                              </button>
                            </>
                          )}
                          <button onClick={() => setDetail(a)} className="btn-ghost px-2.5 py-1.5" aria-label="View details">
                            <Eye size={15} />
                          </button>
                        </div>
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
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Appointment ${detail?.reference ?? ''}`} subtitle="Request details" width="max-w-xl">
        {detail && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={detail.status} />
              <span className="text-xs text-mist-500">Created {new Date(detail.createdAt).toLocaleString()}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InfoRow label="Customer" value={lookup.users.get(detail.customerId)?.fullName ?? '—'} />
              <InfoRow label="Contact" value={lookup.users.get(detail.customerId)?.phone ?? '—'} />
              <InfoRow label="Service" value={lookup.services.get(detail.serviceId)?.name ?? '—'} />
              <InfoRow label="Price" value={formatTzs(lookup.services.get(detail.serviceId)?.price ?? 0)} />
              <InfoRow label="Vehicle" value={(() => {
                const v = lookup.vehicles.get(detail.vehicleId);
                return v ? `${v.make} ${v.model} (${v.registrationNumber})` : '—';
              })()} />
              <InfoRow label="Slot" value={`${detail.date} · ${detail.time}`} />
            </div>
            <div className="glass-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">Customer problem description</p>
              <p className="mt-1.5 text-sm leading-relaxed text-mist-200">{detail.problem}</p>
            </div>
            {detail.status === 'PENDING' && (
              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setDetail(null);
                    setRejectTarget(detail);
                  }}
                >
                  <X size={15} /> Reject
                </button>
                <button
                  className="btn-primary"
                  disabled={busy}
                  onClick={async () => {
                    await approve(detail);
                    setDetail(null);
                  }}
                >
                  <Check size={15} /> Approve
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Reject dialog */}
      <Modal open={!!rejectTarget} onClose={() => setRejectTarget(null)} title="Reject appointment" subtitle={rejectTarget?.reference}>
        <p className="text-sm text-mist-300">The customer will see this reason on their appointment.</p>
        <textarea
          className="field-input mt-4 min-h-[100px] resize-y"
          placeholder="e.g. Slot unavailable — the earliest opening for this service is Thursday."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
        <div className="mt-5 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setRejectTarget(null)} disabled={busy}>Cancel</button>
          <button className="btn-danger" onClick={reject} disabled={busy}>{busy ? 'Saving…' : 'Reject Appointment'}</button>
        </div>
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
