import { useMemo, useState } from 'react';
import {
  Activity, CalendarCheck, Warehouse, SearchCheck, Wrench, BadgeCheck, CircleCheck, UserRound, CalendarClock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { REPAIR_STAGE_LABELS, REPAIR_STAGES } from '../../services/types';
import type { RepairStage } from '../../services/types';
import { stageIndex } from '../../services/api';
import { EmptyState, Spinner } from '../../components/ui/States';
import { VehicleImage } from '../../components/ui/vehicleUtils';

const stageIcons: Record<RepairStage, typeof CalendarCheck> = {
  APPOINTMENT_CONFIRMED: CalendarCheck,
  VEHICLE_RECEIVED: Warehouse,
  INSPECTION: SearchCheck,
  REPAIR_IN_PROGRESS: Wrench,
  QUALITY_CHECK: BadgeCheck,
  COMPLETED: CircleCheck,
};

export default function RepairTracking() {
  const { user } = useAuth();
  const { loading, repairs, appointments, lookup } = useData();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const myVehicleIds = useMemo(
    () => new Set(appointments.filter((a) => a.customerId === user!.id).map((a) => a.vehicleId)),
    [appointments, user],
  );

  const myRepairs = useMemo(
    () =>
      repairs
        .filter((r) => {
          const appt = lookup.appointments.get(r.appointmentId);
          return appt && appt.customerId === user!.id;
        })
        .sort((a, b) => stageIndex(b.stage) - stageIndex(a.stage)),
    [repairs, lookup, user],
  );

  const selected = myRepairs.find((r) => r.id === selectedId) ?? myRepairs[0];
  const selectedAppt = selected ? lookup.appointments.get(selected.appointmentId) : undefined;
  const selectedVehicle = selectedAppt ? lookup.vehicles.get(selectedAppt.vehicleId) : undefined;
  const selectedService = selectedAppt ? lookup.services.get(selectedAppt.serviceId) : undefined;
  const currentIdx = selected ? stageIndex(selected.stage) : -1;

  if (loading) return <Spinner full />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Repair Tracking</h1>
        <p className="mt-1.5 text-sm text-mist-400">Follow your vehicle through every workshop stage, live.</p>
      </div>

      {myRepairs.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No active repair orders"
          message="Once an appointment is approved by the service center, its repair progress appears here."
        />
      ) : (
        <>
          {/* Repair selector */}
          {myRepairs.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {myRepairs.map((r) => {
                const appt = lookup.appointments.get(r.appointmentId);
                const service = appt ? lookup.services.get(appt.serviceId) : undefined;
                const active = selected?.id === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => setSelectedId(r.id)}
                    className={`glass rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                      active ? 'ring-2 ring-electric-400/60 text-white' : 'text-mist-300 hover:text-white'
                    }`}
                  >
                    {service?.name} · {appt?.reference}
                  </button>
                );
              })}
            </div>
          )}

          {/* Summary panel */}
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="glass glass-sheen rounded-2xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">Appointment reference</p>
                  <p className="mt-0.5 font-display text-xl font-bold text-electric-300">{selectedAppt?.reference}</p>
                </div>
                <span
                  className={`badge ${currentIdx === 5 ? 'badge-green' : 'badge-cyan'}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${currentIdx === 5 ? 'bg-success-400' : 'bg-electric-400'} animate-pulse`} />
                  {selected ? REPAIR_STAGE_LABELS[selected.stage] : ''}
                </span>
              </div>

              {/* Six-stage tracker */}
              <div className="mt-9">
                <div className="relative flex justify-between">
                  <div className="absolute left-0 right-0 top-[17px] h-0.5 bg-white/10" />
                  <div
                    className="absolute left-0 top-[17px] h-0.5 bg-gradient-to-r from-royal-500 to-success-400 transition-all duration-700"
                    style={{ width: `${(currentIdx / (REPAIR_STAGES.length - 1)) * 100}%` }}
                  />
                  {REPAIR_STAGES.map((stage, i) => {
                    const Icon = stageIcons[stage];
                    const done = i < currentIdx;
                    const current = i === currentIdx;
                    return (
                      <div key={stage} className="relative z-10 flex flex-col items-center gap-2 text-center">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
                            done
                              ? 'border-success-400/50 bg-success-500/20 text-success-400'
                              : current
                                ? 'border-electric-400/60 bg-electric-500/25 text-electric-300 shadow-glow'
                                : 'border-white/15 bg-navy-900 text-mist-500'
                          }`}
                        >
                          <Icon size={15} />
                        </span>
                        <span
                          className={`hidden max-w-[76px] text-[10px] font-semibold leading-tight sm:block ${
                            done || current ? 'text-mist-200' : 'text-mist-500'
                          }`}
                        >
                          {REPAIR_STAGE_LABELS[stage]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Notes */}
              <div className="glass-soft mt-9 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">Latest workshop notes</p>
                <p className="mt-2 text-sm leading-relaxed text-mist-200">{selected?.notes}</p>
                <p className="mt-2 text-[11px] text-mist-500">
                  Last updated {selected ? new Date(selected.updatedAt).toLocaleString() : ''}
                </p>
              </div>
            </div>

            {/* Side details */}
            <div className="space-y-5">
              <div className="glass glass-sheen overflow-hidden rounded-2xl">
                {selectedVehicle && (
                  <>
                    <VehicleImage src={selectedVehicle.imageUrl} className="h-36 w-full" />
                    <div className="p-5">
                      <h3 className="font-display text-base font-bold text-white">
                        {selectedVehicle.make} {selectedVehicle.model}
                      </h3>
                      <p className="mt-0.5 text-xs text-mist-400">
                        {selectedVehicle.registrationNumber}{selectedVehicle.year ? ` · ${selectedVehicle.year}` : ''}
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="glass glass-sheen space-y-3.5 rounded-2xl p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet2-500/15 text-violet2-300">
                    <UserRound size={16} />
                  </span>
                  <div>
                    <p className="text-xs text-mist-400">Assigned mechanic</p>
                    <p className="text-sm font-semibold text-white">{selected?.mechanic}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-electric-500/15 text-electric-300">
                    <Wrench size={16} />
                  </span>
                  <div>
                    <p className="text-xs text-mist-400">Service</p>
                    <p className="text-sm font-semibold text-white">{selectedService?.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-500/15 text-success-400">
                    <CalendarClock size={16} />
                  </span>
                  <div>
                    <p className="text-xs text-mist-400">Estimated completion</p>
                    <p className="text-sm font-semibold text-white">{selected?.estimatedCompletion}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
