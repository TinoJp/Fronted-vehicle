import { useMemo, useState } from 'react';
import { ClipboardList, UserRound, Save } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import type { Repair, RepairStage } from '../../services/types';
import { REPAIR_STAGE_LABELS, REPAIR_STAGES } from '../../services/types';
import Modal from '../../components/ui/Modal';
import { EmptyState, Spinner } from '../../components/ui/States';
import { StageBadge } from '../../components/ui/Badges';

const MECHANICS = ['Marcus Webb', 'Dana Okafor', 'Lena Fischer', 'Tomás Herrera', 'Unassigned'];

export default function AdminRepairs() {
  const { loading, repairs, lookup, refresh } = useData();
  const { toast } = useToast();
  const [editing, setEditing] = useState<Repair | null>(null);
  const [form, setForm] = useState<{ stage: RepairStage; mechanic: string; notes: string; estimatedCompletion: string }>({
    stage: 'APPOINTMENT_CONFIRMED',
    mechanic: 'Unassigned',
    notes: '',
    estimatedCompletion: '',
  });
  const [saving, setSaving] = useState(false);

  const rows = useMemo(
    () =>
      repairs
        .map((r) => ({ repair: r, appt: lookup.appointments.get(r.appointmentId) }))
        .sort((a, b) => (b.appt?.createdAt ?? '').localeCompare(a.appt?.createdAt ?? '')),
    [repairs, lookup],
  );

  const openEdit = (r: Repair) => {
    setEditing(r);
    setForm({
      stage: r.stage,
      mechanic: r.mechanic,
      notes: r.notes,
      estimatedCompletion: r.estimatedCompletion,
    });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!form.notes.trim()) {
      toast('Add a short workshop note for the customer.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.updateRepair(editing.id, form);
      toast(
        form.stage === 'COMPLETED'
          ? 'Repair completed — appointment marked completed and customer history updated.'
          : 'Repair updated. Customer sees the change live.',
        'success',
      );
      setEditing(null);
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner full />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Repair Management</h1>
        <p className="mt-1.5 text-sm text-mist-400">Assign mechanics, advance stages and record completion.</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No repair orders"
          message="Repair orders open automatically when you approve an appointment."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {rows.map(({ repair, appt }, i) => {
            const service = appt ? lookup.services.get(appt.serviceId) : undefined;
            const vehicle = appt ? lookup.vehicles.get(appt.vehicleId) : undefined;
            const customer = appt ? lookup.users.get(appt.customerId) : undefined;
            return (
              <div key={repair.id} className={`glass glass-sheen glass-hover rounded-2xl p-6 anim-delay-${(i % 2) + 1}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-electric-300">{appt?.reference}</p>
                    <h3 className="mt-0.5 font-display text-base font-semibold text-white">{service?.name}</h3>
                    <p className="text-xs text-mist-400">
                      {customer?.fullName} · {vehicle ? `${vehicle.make} ${vehicle.model}` : ''}
                    </p>
                  </div>
                  <StageBadge stage={repair.stage} />
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-royal-500 to-electric-400 transition-all duration-500"
                    style={{ width: `${((REPAIR_STAGES.indexOf(repair.stage) + 1) / 6) * 100}%` }}
                  />
                </div>

                <div className="mt-4 flex items-start gap-3">
                  <UserRound size={15} className="mt-0.5 shrink-0 text-mist-500" />
                  <p className="line-clamp-2 text-xs leading-relaxed text-mist-400">{repair.notes}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-4">
                  <p className="text-xs text-mist-400">
                    Mechanic: <span className="font-medium text-mist-200">{repair.mechanic}</span>
                  </p>
                  <button onClick={() => openEdit(repair)} className="btn-secondary py-1.5 text-xs">
                    <Save size={13} /> Manage
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Manage repair"
        subtitle={editing ? lookup.appointments.get(editing.appointmentId)?.reference : ''}
        width="max-w-xl"
      >
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">Stage</label>
              <select className="field-input" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as RepairStage })}>
                {REPAIR_STAGES.map((s) => (
                  <option key={s} value={s}>{REPAIR_STAGE_LABELS[s]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Assigned mechanic</label>
              <select className="field-input" value={form.mechanic} onChange={(e) => setForm({ ...form, mechanic: e.target.value })}>
                {MECHANICS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="field-label">Estimated completion</label>
            <input
              type="date"
              className="field-input"
              value={form.estimatedCompletion}
              onChange={(e) => setForm({ ...form, estimatedCompletion: e.target.value })}
            />
          </div>
          <div>
            <label className="field-label">Workshop notes (visible to customer)</label>
            <textarea
              className="field-input min-h-[110px] resize-y"
              placeholder="What has been done, what's next…"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          {form.stage === 'COMPLETED' && (
            <p className="rounded-xl border border-success-400/30 bg-success-500/10 px-4 py-3 text-xs text-success-400">
              Marking this stage completed also marks the appointment as completed.
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setEditing(null)} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Repair'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
