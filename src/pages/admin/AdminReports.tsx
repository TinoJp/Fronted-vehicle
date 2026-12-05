import { useMemo } from 'react';
import { BarChart3, DollarSign, CalendarCheck, Wrench, TrendingUp } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Spinner } from '../../components/ui/States';
import { APPOINTMENT_STATUS_LABELS, REPAIR_STAGE_LABELS } from '../../services/types';
import type { AppointmentStatus, RepairStage } from '../../services/types';
import { stageIndex } from '../../services/api';
import { formatTzs } from '../../services/currency';

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  PENDING: 'bg-warning-400',
  APPROVED: 'bg-electric-400',
  REJECTED: 'bg-danger-400',
  COMPLETED: 'bg-success-400',
};

export default function AdminReports() {
  const { loading, appointments, records, services, vehicles, accounts, lookup } = useData();

  const statusCounts = useMemo(() => {
    const counts: Record<AppointmentStatus, number> = { PENDING: 0, APPROVED: 0, REJECTED: 0, COMPLETED: 0 };
    appointments.forEach((a) => counts[a.status]++);
    return counts;
  }, [appointments]);

  const revenueByService = useMemo(
    () =>
      services
        .map((s) => ({
          name: s.name,
          revenue: records.filter((r) => r.serviceId === s.id).reduce((sum, r) => sum + r.cost, 0),
          count: records.filter((r) => r.serviceId === s.id).length,
        }))
        .sort((a, b) => b.revenue - a.revenue),
    [services, records],
  );

  const maxRevenue = Math.max(1, ...revenueByService.map((r) => r.revenue));
  const totalRevenue = records.reduce((sum, r) => sum + r.cost, 0);
  const avgTicket = records.length > 0 ? Math.round(totalRevenue / records.length) : 0;
  const customers = accounts.filter((u) => u.role === 'CUSTOMER');

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    appointments.forEach(() => {});
    ['APPOINTMENT_CONFIRMED', 'VEHICLE_RECEIVED', 'INSPECTION', 'REPAIR_IN_PROGRESS', 'QUALITY_CHECK', 'COMPLETED'].forEach((s) => (counts[s] = 0));
    appointments.forEach((a) => {
      const repair = lookup.appointments.get(a.id);
      void repair;
    });
    return counts;
  }, [appointments, lookup]);

  if (loading) return <Spinner full />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Reports</h1>
        <p className="mt-1.5 text-sm text-mist-400">Maintenance statistics and business performance.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={DollarSign} label="Total revenue (records)" value={formatTzs(totalRevenue)} />
        <KpiCard icon={TrendingUp} label="Average service ticket" value={formatTzs(avgTicket)} />
        <KpiCard icon={CalendarCheck} label="Total appointments" value={String(appointments.length)} />
        <KpiCard icon={Wrench} label="Completed services" value={String(statusCounts.COMPLETED)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Appointment statistics */}
        <div className="glass glass-sheen rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-white">Appointment Statistics</h2>
          <div className="mt-5 space-y-4">
            {(Object.keys(statusCounts) as AppointmentStatus[]).map((status) => {
              const pct = appointments.length ? (statusCounts[status] / appointments.length) * 100 : 0;
              return (
                <div key={status}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-mist-200">{APPOINTMENT_STATUS_LABELS[status]}</span>
                    <span className="font-semibold text-white">
                      {statusCounts[status]} <span className="text-xs font-normal text-mist-500">({Math.round(pct)}%)</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${STATUS_COLORS[status]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-5 text-center">
            <div>
              <p className="font-display text-2xl font-bold text-white">{customers.length}</p>
              <p className="text-[11px] uppercase tracking-wider text-mist-400">Customers</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-white">{vehicles.length}</p>
              <p className="text-[11px] uppercase tracking-wider text-mist-400">Vehicles</p>
            </div>
          </div>
        </div>

        {/* Revenue by service */}
        <div className="glass glass-sheen rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-white">Revenue by Service</h2>
          <div className="mt-5 space-y-4">
            {revenueByService.map((r) => (
              <div key={r.name}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-mist-200">
                    {r.name} <span className="text-xs text-mist-500">× {r.count}</span>
                  </span>
                  <span className="font-semibold text-electric-300">{formatTzs(r.revenue)}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-royal-500 to-electric-400 transition-all duration-700"
                    style={{ width: `${(r.revenue / maxRevenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Completed services ledger */}
        <div className="glass glass-sheen rounded-2xl p-6 xl:col-span-2">
          <h2 className="font-display text-base font-semibold text-white">Completed Services Ledger</h2>
          {records.length === 0 ? (
            <p className="py-8 text-center text-sm text-mist-500">No completed services on record yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px]">
                <thead className="border-b border-white/[0.08]">
                  <tr>
                    <th className="table-head">Date</th>
                    <th className="table-head">Customer</th>
                    <th className="table-head">Vehicle</th>
                    <th className="table-head">Service</th>
                    <th className="table-head">Mechanic</th>
                    <th className="table-head text-right">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => {
                    const v = lookup.vehicles.get(r.vehicleId);
                    const s = lookup.services.get(r.serviceId);
                    const owner = lookup.users.get(r.customerId);
                    return (
                      <tr key={r.id} className="table-row">
                        <td className="table-cell text-mist-300">{r.date}</td>
                        <td className="table-cell text-mist-200">{owner?.fullName ?? '—'}</td>
                        <td className="table-cell text-mist-300">{v ? `${v.make} ${v.model}` : '—'}</td>
                        <td className="table-cell font-medium text-white">{s?.name}</td>
                        <td className="table-cell text-mist-300">{r.mechanic}</td>
                        <td className="table-cell text-right font-semibold text-electric-300">{formatTzs(r.cost)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value }: { icon: typeof BarChart3; label: string; value: string }) {
  return (
    <div className="glass glass-sheen glass-hover rounded-2xl p-6">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500/25 to-electric-500/25 text-electric-300 ring-1 ring-white/10">
        <Icon size={18} />
      </span>
      <p className="mt-3.5 font-display text-2xl font-bold text-white">{value}</p>
      <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-mist-400">{label}</p>
    </div>
  );
}
