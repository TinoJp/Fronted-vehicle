import { useMemo, useState } from 'react';
import { History, Search, Eye, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import type { MaintenanceRecord } from '../../services/types';
import Modal from '../../components/ui/Modal';
import { EmptyState, Spinner } from '../../components/ui/States';
import { formatTzs } from '../../services/currency';

export default function MaintenanceHistory() {
  const { user } = useAuth();
  const { loading, records, lookup } = useData();
  const [search, setSearch] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('ALL');
  const [detail, setDetail] = useState<MaintenanceRecord | null>(null);

  const myVehicles = useMemo(() => records && lookup ? Array.from(new Set(
    records.filter((r) => r.customerId === user!.id).map((r) => r.vehicleId),
  )) : [], [records, lookup, user]);

  const mine = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records
      .filter((r) => r.customerId === user!.id)
      .filter((r) => vehicleFilter === 'ALL' || r.vehicleId === vehicleFilter)
      .filter((r) => {
        if (!q) return true;
        const v = lookup.vehicles.get(r.vehicleId);
        const s = lookup.services.get(r.serviceId);
        return [s?.name, v?.make, v?.model, r.mechanic, r.description, r.date]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [records, user, search, vehicleFilter, lookup]);

  const totalSpend = mine.reduce((sum, r) => sum + r.cost, 0);

  if (loading) return <Spinner full />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Maintenance History</h1>
          <p className="mt-1.5 text-sm text-mist-400">Every service your vehicles have received, on the record.</p>
        </div>
        <div className="glass glass-sheen rounded-xl px-5 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-mist-400">Total recorded spend</p>
          <p className="font-display text-xl font-bold text-electric-300">{formatTzs(totalSpend)}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="glass flex flex-1 items-center gap-3 rounded-xl px-4 py-2.5 sm:max-w-sm">
          <Search size={16} className="shrink-0 text-mist-500" />
          <input
            className="w-full bg-transparent text-sm text-mist-100 outline-none placeholder:text-mist-500"
            placeholder="Search service, mechanic, notes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="field-input w-auto" value={vehicleFilter} onChange={(e) => setVehicleFilter(e.target.value)}>
          <option value="ALL">All vehicles</option>
          {myVehicles.map((vid) => {
            const v = lookup.vehicles.get(vid);
            return v ? (
              <option key={vid} value={vid}>
                {v.make} {v.model} ({v.registrationNumber})
              </option>
            ) : null;
          })}
        </select>
      </div>

      {mine.length === 0 ? (
        <EmptyState
          icon={History}
          title={search || vehicleFilter !== 'ALL' ? 'No matching records' : 'No service history yet'}
          message={
            search || vehicleFilter !== 'ALL'
              ? 'Try a different search term or vehicle filter.'
              : 'Completed services will build your digital maintenance timeline here.'
          }
        />
      ) : (
        <div className="space-y-3">
          {mine.map((r, i) => {
            const vehicle = lookup.vehicles.get(r.vehicleId);
            const service = lookup.services.get(r.serviceId);
            return (
              <div key={r.id} className={`glass glass-sheen glass-hover flex flex-wrap items-center gap-4 rounded-2xl p-5 anim-delay-${(i % 3) + 1}`}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500/25 to-electric-500/25 text-electric-300 ring-1 ring-white/10">
                  <FileText size={19} />
                </span>
                <div className="min-w-[180px] flex-1">
                  <p className="text-sm font-semibold text-white">{service?.name}</p>
                  <p className="text-xs text-mist-400">
                    {vehicle ? `${vehicle.make} ${vehicle.model}` : 'Vehicle'} · {vehicle?.registrationNumber}
                  </p>
                </div>
                <div className="text-left text-xs text-mist-400 sm:w-28">
                  <p className="font-medium text-mist-200">{new Date(r.date + 'T00:00').toLocaleDateString()}</p>
                  <p>{r.mileage.toLocaleString()} mi</p>
                </div>
                <div className="text-left text-xs text-mist-400 sm:w-32">
                  <p className="font-medium text-mist-200">{r.mechanic}</p>
                  <p>Mechanic</p>
                </div>
                <p className="font-display text-base font-bold text-electric-300">{formatTzs(r.cost)}</p>
                <button onClick={() => setDetail(r)} className="btn-ghost px-3 py-1.5" aria-label="View record details">
                  <Eye size={15} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!detail} onClose={() => setDetail(null)} title="Service record" subtitle={detail ? new Date(detail.date + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : ''}>
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <InfoRow label="Service" value={lookup.services.get(detail.serviceId)?.name ?? '—'} />
              <InfoRow label="Cost" value={formatTzs(detail.cost)} />
              <InfoRow
                label="Vehicle"
                value={(() => {
                  const v = lookup.vehicles.get(detail.vehicleId);
                  return v ? `${v.make} ${v.model}` : '—';
                })()}
              />
              <InfoRow label="Mileage" value={`${detail.mileage.toLocaleString()} mi`} />
              <InfoRow label="Mechanic" value={detail.mechanic} />
              <InfoRow label="Reference" value={detail.appointmentRef ?? 'Walk-in'} />
            </div>
            <div className="glass-soft p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">Work performed</p>
              <p className="mt-1.5 text-sm leading-relaxed text-mist-200">{detail.description}</p>
            </div>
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
