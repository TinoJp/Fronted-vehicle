import type { AppointmentStatus, RepairStage } from '../../services/types';
import { REPAIR_STAGE_LABELS } from '../../services/types';

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const map: Record<AppointmentStatus, { cls: string; dot: string }> = {
    PENDING: { cls: 'badge-amber', dot: 'bg-warning-400' },
    APPROVED: { cls: 'badge-cyan', dot: 'bg-electric-400' },
    REJECTED: { cls: 'badge-red', dot: 'bg-danger-400' },
    COMPLETED: { cls: 'badge-green', dot: 'bg-success-400' },
  };
  const { cls, dot } = map[status];
  return (
    <span className={`badge ${cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot} animate-pulse`} />
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

export function StageBadge({ stage }: { stage: RepairStage }) {
  const idx = ['APPOINTMENT_CONFIRMED', 'VEHICLE_RECEIVED', 'INSPECTION', 'REPAIR_IN_PROGRESS', 'QUALITY_CHECK', 'COMPLETED'].indexOf(stage);
  const cls = idx === 5 ? 'badge-green' : idx >= 3 ? 'badge-cyan' : 'badge-blue';
  return <span className={`badge ${cls}`}>{REPAIR_STAGE_LABELS[stage]}</span>;
}
