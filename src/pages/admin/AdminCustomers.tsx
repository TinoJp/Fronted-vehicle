import { useMemo, useState } from 'react';
import { Users, Search, Eye, Car, Wrench, DollarSign } from 'lucide-react';
import { useData } from '../../context/DataContext';
import type { User } from '../../services/types';
import Modal from '../../components/ui/Modal';
import { EmptyState, Spinner } from '../../components/ui/States';
import { StatusBadge } from '../../components/ui/Badges';
import { VehicleImage } from '../../components/ui/vehicleUtils';
import { formatTzs } from '../../services/currency';

export default function AdminCustomers() {
  const { loading, accounts, vehicles, appointments, lookup } = useData();
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<User | null>(null);

  const customers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts
      .filter((u) => u.role === 'CUSTOMER')
      .filter((u) => !q || [u.fullName, u.email, u.phone].join(' ').toLowerCase().includes(q));
  }, [accounts, search]);

  const detailVehicles = detail ? vehicles.filter((v) => v.customerId === detail.id) : [];
  const detailAppointments = detail ? appointments.filter((a) => a.customerId === detail.id) : [];
  const detailSpend = detailAppointments
    .filter((a) => a.status === 'COMPLETED')
    .reduce((sum, a) => sum + (lookup.services.get(a.serviceId)?.price ?? 0), 0);

  if (loading) return <Spinner full />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Customers</h1>
        <p className="mt-1.5 text-sm text-mist-400">Everyone registered with the service center.</p>
      </div>

      <div className="glass flex items-center gap-3 rounded-xl px-4 py-2.5 sm:max-w-md">
        <Search size={16} className="shrink-0 text-mist-500" />
        <input
          className="w-full bg-transparent text-sm text-mist-100 outline-none placeholder:text-mist-500"
          placeholder="Search by name, email or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {customers.length === 0 ? (
        <EmptyState icon={Users} title="No customers found" message="No accounts match your search." />
      ) : (
        <div className="glass glass-sheen overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b border-white/[0.08] bg-white/[0.03]">
                <tr>
                  <th className="table-head">Customer</th>
                  <th className="table-head">Contact</th>
                  <th className="table-head">Vehicles</th>
                  <th className="table-head">Appointments</th>
                  <th className="table-head text-right">Details</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${c.avatarColor} text-xs font-bold text-white`}>
                          {c.fullName.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                        </span>
                        <span className="font-medium text-white">{c.fullName}</span>
                      </div>
                    </td>
                    <td className="table-cell text-mist-300">
                      <p>{c.email}</p>
                      <p className="text-xs text-mist-500">{c.phone}</p>
                    </td>
                    <td className="table-cell">{vehicles.filter((v) => v.customerId === c.id).length}</td>
                    <td className="table-cell">{appointments.filter((a) => a.customerId === c.id).length}</td>
                    <td className="table-cell text-right">
                      <button onClick={() => setDetail(c)} className="btn-ghost px-3 py-1.5" aria-label={`View ${c.fullName}`}>
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.fullName ?? ''} subtitle="Customer profile" width="max-w-2xl">
        {detail && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <MiniStat icon={Car} label="Vehicles" value={String(detailVehicles.length)} />
              <MiniStat icon={Wrench} label="Appointments" value={String(detailAppointments.length)} />
              <MiniStat icon={DollarSign} label="Lifetime spend" value={formatTzs(detailSpend)} />
            </div>
            <div className="glass-soft p-4 text-sm">
              <p className="text-mist-400">Contact</p>
              <p className="mt-1 font-medium text-white">{detail.email}</p>
              <p className="text-mist-300">{detail.phone}</p>
              {detail.address && <p className="mt-1 text-mist-400">{detail.address}</p>}
              <p className="mt-2 text-xs text-mist-500">Member since {new Date(detail.createdAt).toLocaleDateString()}</p>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-mist-400">Vehicles</p>
              <div className="space-y-2">
                {detailVehicles.map((v) => (
                  <div key={v.id} className="glass-soft flex items-center gap-3 p-3">
                    <VehicleImage src={v.imageUrl} className="h-10 w-14" />
                    <div>
                      <p className="text-sm font-medium text-white">{v.make} {v.model}</p>
                      <p className="text-xs text-mist-400">{v.registrationNumber}{v.year ? ` · ${v.year}` : ''}</p>
                    </div>
                  </div>
                ))}
                {detailVehicles.length === 0 && <p className="text-sm text-mist-500">No vehicles registered.</p>}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-mist-400">Recent appointments</p>
              <div className="space-y-2">
                {detailAppointments.slice(0, 5).map((a) => (
                  <div key={a.id} className="glass-soft flex items-center justify-between gap-3 p-3">
                    <div>
                      <p className="text-sm font-medium text-white">{lookup.services.get(a.serviceId)?.name}</p>
                      <p className="text-xs text-mist-400">{a.reference} · {a.date}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
                {detailAppointments.length === 0 && <p className="text-sm text-mist-500">No appointments yet.</p>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div className="glass-soft flex items-center gap-3 p-3.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-electric-500/15 text-electric-300">
        <Icon size={16} />
      </span>
      <div>
        <p className="font-display text-base font-bold text-white">{value}</p>
        <p className="text-[11px] text-mist-400">{label}</p>
      </div>
    </div>
  );
}
