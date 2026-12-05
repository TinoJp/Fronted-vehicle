import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, FolderOpen } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import type { MaintenanceRecord } from '../../services/types';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { EmptyState, Spinner } from '../../components/ui/States';
import { Field } from '../../components/ui/Field';
import { formatTzs } from '../../services/currency';

const emptyForm = {
  vehicleId: '',
  serviceId: '',
  date: new Date().toISOString().slice(0, 10),
  mileage: 0,
  cost: 0,
  mechanic: 'Marcus Webb',
  description: '',
};

const MECHANICS = ['Marcus Webb', 'Dana Okafor', 'Lena Fischer', 'Tomás Herrera'];

export default function AdminRecords() {
  const { loading, records, vehicles, services, lookup, refresh } = useData();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MaintenanceRecord | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MaintenanceRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (!q) return true;
      const v = lookup.vehicles.get(r.vehicleId);
      const s = lookup.services.get(r.serviceId);
      const owner = lookup.users.get(r.customerId);
      return [s?.name, v?.make, v?.model, v?.registrationNumber, owner?.fullName, r.mechanic, r.description]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [records, search, lookup]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, vehicleId: vehicles[0]?.id ?? '', serviceId: services[0]?.id ?? '' });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (r: MaintenanceRecord) => {
    setEditing(r);
    setForm({
      vehicleId: r.vehicleId,
      serviceId: r.serviceId,
      date: r.date,
      mileage: r.mileage,
      cost: r.cost,
      mechanic: r.mechanic,
      description: r.description,
    });
    setErrors({});
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.vehicleId) next.vehicleId = 'Select a vehicle.';
    if (!form.serviceId) next.serviceId = 'Select a service.';
    if (!form.date) next.date = 'Date is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (form.cost <= 0) next.cost = 'Cost must be positive.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const vehicle = vehicles.find((v) => v.id === form.vehicleId);
      const payload = {
        ...form,
        customerId: vehicle?.customerId ?? '',
        mileage: Number(form.mileage),
        cost: Number(form.cost),
      };
      if (editing) {
        await api.updateRecord(editing.id, payload);
        toast('Record updated.', 'success');
      } else {
        await api.addRecord(payload);
        toast('Maintenance record added.', 'success');
      }
      setModalOpen(false);
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteRecord(deleteTarget.id);
      toast('Record deleted.', 'success');
      setDeleteTarget(null);
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Spinner full />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Maintenance Records</h1>
          <p className="mt-1.5 text-sm text-mist-400">Completed service records across all customers.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Add Record
        </button>
      </div>

      <div className="glass flex items-center gap-3 rounded-xl px-4 py-2.5 sm:max-w-md">
        <Search size={16} className="shrink-0 text-mist-500" />
        <input
          className="w-full bg-transparent text-sm text-mist-100 outline-none placeholder:text-mist-500"
          placeholder="Search service, vehicle, customer…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No records" message="No maintenance records match your search." />
      ) : (
        <div className="glass glass-sheen overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead className="border-b border-white/[0.08] bg-white/[0.03]">
                <tr>
                  <th className="table-head">Date</th>
                  <th className="table-head">Customer</th>
                  <th className="table-head">Vehicle</th>
                  <th className="table-head">Service</th>
                  <th className="table-head">Mileage</th>
                  <th className="table-head">Mechanic</th>
                  <th className="table-head">Cost</th>
                  <th className="table-head text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const v = lookup.vehicles.get(r.vehicleId);
                  const s = lookup.services.get(r.serviceId);
                  const owner = lookup.users.get(r.customerId);
                  return (
                    <tr key={r.id} className="table-row">
                      <td className="table-cell text-mist-300">{r.date}</td>
                      <td className="table-cell text-mist-200">{owner?.fullName ?? '—'}</td>
                      <td className="table-cell text-mist-300">{v ? `${v.make} ${v.model}` : '—'}</td>
                      <td className="table-cell font-medium text-white">{s?.name}</td>
                      <td className="table-cell text-mist-300">{r.mileage.toLocaleString()} mi</td>
                      <td className="table-cell text-mist-300">{r.mechanic}</td>
                      <td className="table-cell font-semibold text-electric-300">{formatTzs(r.cost)}</td>
                      <td className="table-cell">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openEdit(r)} className="btn-ghost px-2.5 py-1.5" aria-label="Edit record">
                            <Pencil size={14} />
                          </button>
                          <button onClick={() => setDeleteTarget(r)} className="btn-ghost px-2.5 py-1.5 text-danger-400 hover:bg-danger-500/10" aria-label="Delete record">
                            <Trash2 size={14} />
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Record' : 'Add Record'} subtitle="Completed service entry" width="max-w-xl">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Vehicle" error={errors.vehicleId}>
              <select className={`field-input ${errors.vehicleId ? 'error' : ''}`} value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}>
                <option value="">Select vehicle…</option>
                {vehicles.map((v) => {
                  const owner = lookup.users.get(v.customerId);
                  return (
                    <option key={v.id} value={v.id}>
                      {v.make} {v.model} — {owner?.fullName ?? v.registrationNumber}
                    </option>
                  );
                })}
              </select>
            </Field>
            <Field label="Service" error={errors.serviceId}>
              <select className={`field-input ${errors.serviceId ? 'error' : ''}`} value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })}>
                <option value="">Select service…</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Service Date" error={errors.date}>
              <input type="date" className={`field-input ${errors.date ? 'error' : ''}`} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
            <Field label="Mileage" error={errors.mileage}>
              <input type="number" min={0} className={`field-input ${errors.mileage ? 'error' : ''}`} value={form.mileage} onChange={(e) => setForm({ ...form, mileage: Number(e.target.value) })} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Cost (TZS)" error={errors.cost}>
              <input type="number" min={0} className={`field-input ${errors.cost ? 'error' : ''}`} value={form.cost} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })} />
            </Field>
            <Field label="Mechanic">
              <select className="field-input" value={form.mechanic} onChange={(e) => setForm({ ...form, mechanic: e.target.value })}>
                {MECHANICS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Description" error={errors.description}>
            <textarea
              className={`field-input min-h-[100px] resize-y ${errors.description ? 'error' : ''}`}
              placeholder="Work performed…"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Record'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete record"
        message="Delete this maintenance record? The customer will no longer see it in their history."
        confirmLabel="Delete record"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
