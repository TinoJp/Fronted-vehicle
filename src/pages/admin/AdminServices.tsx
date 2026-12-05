import { useState } from 'react';
import { Plus, Pencil, Trash2, Wrench, Power } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import type { Service } from '../../services/types';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { Field } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/States';
import { formatTzs } from '../../services/currency';

const ICON_OPTIONS = ['Droplets', 'Cpu', 'Disc3', 'LifeBuoy', 'BatteryCharging', 'Wrench', 'Gauge', 'Sparkles'];

export default function AdminServices() {
  const { loading, services, refresh } = useData();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState({ name: '', description: '', price: 0, durationMinutes: 60, icon: 'Wrench' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', description: '', price: 0, durationMinutes: 60, icon: 'Wrench' });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (s: Service) => {
    setEditing(s);
    setForm({ name: s.name, description: s.description, price: s.price, durationMinutes: s.durationMinutes, icon: s.icon });
    setErrors({});
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = 'Service name is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (form.price <= 0) next.price = 'Price must be greater than zero.';
    if (form.durationMinutes <= 0) next.duration = 'Duration must be positive.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), durationMinutes: Number(form.durationMinutes) };
      if (editing) {
        await api.updateService(editing.id, payload);
        toast('Service updated.', 'success');
      } else {
        await api.addService({ ...payload, active: true });
        toast('Service added to the catalog.', 'success');
      }
      setModalOpen(false);
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (s: Service) => {
    try {
      await api.updateService(s.id, { active: !s.active });
      toast(`${s.name} ${s.active ? 'deactivated' : 'activated'}.`, 'info');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteService(deleteTarget.id);
      toast('Service deleted.', 'success');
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
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Services</h1>
          <p className="mt-1.5 text-sm text-mist-400">Define the catalog customers can book, with pricing.</p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Add Service
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {services.map((s, i) => (
          <div key={s.id} className={`glass glass-sheen glass-hover rounded-2xl p-6 anim-delay-${(i % 3) + 1} ${!s.active ? 'opacity-55' : ''}`}>
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500/25 to-electric-500/25 text-electric-300 ring-1 ring-white/10">
                <Wrench size={20} />
              </span>
              <span className={`badge ${s.active ? 'badge-green' : 'badge-gray'}`}>{s.active ? 'Active' : 'Inactive'}</span>
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">{s.name}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-mist-400">{s.description}</p>
            <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
              <div>
                <p className="font-display text-lg font-bold text-electric-300">{formatTzs(s.price)}</p>
                <p className="text-[11px] text-mist-500">≈ {s.durationMinutes} min</p>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => toggleActive(s)} className="btn-ghost px-2.5 py-1.5" aria-label={s.active ? 'Deactivate' : 'Activate'} title={s.active ? 'Deactivate' : 'Activate'}>
                  <Power size={14} />
                </button>
                <button onClick={() => openEdit(s)} className="btn-ghost px-2.5 py-1.5" aria-label="Edit service">
                  <Pencil size={14} />
                </button>
                <button onClick={() => setDeleteTarget(s)} className="btn-ghost px-2.5 py-1.5 text-danger-400 hover:bg-danger-500/10" aria-label="Delete service">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Service' : 'Add Service'} subtitle="Catalog entry and pricing">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Service Name" error={errors.name}>
            <input className={`field-input ${errors.name ? 'error' : ''}`} placeholder="e.g. Transmission Flush" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Description" error={errors.description}>
            <textarea
              className={`field-input min-h-[90px] resize-y ${errors.description ? 'error' : ''}`}
              placeholder="What this service includes…"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (TZS)" error={errors.price}>
              <input type="number" min={0} className={`field-input ${errors.price ? 'error' : ''}`} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
            </Field>
            <Field label="Duration (minutes)" error={errors.duration}>
              <input type="number" min={15} step={15} className={`field-input ${errors.duration ? 'error' : ''}`} value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} />
            </Field>
          </div>
          <Field label="Icon">
            <select className="field-input" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
              {ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
            </select>
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Service'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete service"
        message={`Delete "${deleteTarget?.name}" from the catalog? Existing appointment history keeps its record.`}
        confirmLabel="Delete service"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
