import { useMemo, useState } from 'react';
import { Car, Search, Plus, Pencil, Trash2, UserRound, ImagePlus, X } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { uploadImage } from '../../services/apiClient';
import type { Vehicle } from '../../services/types';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { EmptyState, Spinner } from '../../components/ui/States';
import { Field } from '../../components/ui/Field';
import { FUEL_TYPES, VehicleImage, VehicleSpecs } from '../../components/ui/vehicleUtils';

const emptyForm = {
  customerId: '',
  registrationNumber: '',
  make: '',
  model: '',
  year: new Date().getFullYear(),
  color: '',
  fuelType: 'Petrol',
  mileage: 0,
  imageUrl: '',
};

export default function AdminVehicles() {
  const { loading, vehicles, accounts, refresh } = useData();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);
  const [deleting, setDeleting] = useState(false);

  const customers = accounts.filter((u) => u.role === 'CUSTOMER');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (!q) return true;
      const owner = lookupOwner(v.customerId);
      return [v.make, v.model, v.registrationNumber, owner].join(' ').toLowerCase().includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicles, search, accounts]);

  const lookupOwner = (id: string) => accounts.find((u) => u.id === id)?.fullName ?? 'Unknown';

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, customerId: customers[0]?.id ?? '' });
    setImageFile(null);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (v: Vehicle) => {
    setEditing(v);
    setImageFile(null);
    setForm({
      customerId: v.customerId,
      registrationNumber: v.registrationNumber,
      make: v.make,
      model: v.model,
      year: v.year ?? new Date().getFullYear(),
      color: v.color ?? '',
      fuelType: v.fuelType ?? 'Petrol',
      mileage: v.mileage ?? 0,
      imageUrl: v.imageUrl ?? '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.customerId) next.customerId = 'Select an owner.';
    if (!form.registrationNumber.trim()) next.registrationNumber = 'Registration number is required.';
    if (!form.make.trim()) next.make = 'Make is required.';
    if (!form.model.trim()) next.model = 'Model is required.';
    const yr = Number(form.year);
    if (!yr || yr < 1950 || yr > new Date().getFullYear() + 1) next.year = 'Enter a valid year.';
    if (!form.color.trim()) next.color = 'Color is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const imageUrl = imageFile ? await uploadImage(imageFile) : form.imageUrl || null;
      const payload = {
        ...form,
        year: Number(form.year),
        mileage: Number(form.mileage),
        imageUrl,
      };
      if (editing) {
        await api.updateVehicle(editing.id, payload);
        toast('Vehicle updated.', 'success');
      } else {
        await api.addVehicle(payload);
        toast('Vehicle registered.', 'success');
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
      await api.deleteVehicle(deleteTarget.id);
      toast('Vehicle removed.', 'success');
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
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Vehicles</h1>
          <p className="mt-1.5 text-sm text-mist-400">All customer vehicles registered with the center.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Register Vehicle
        </button>
      </div>

      <div className="glass flex items-center gap-3 rounded-xl px-4 py-2.5 sm:max-w-md">
        <Search size={16} className="shrink-0 text-mist-500" />
        <input
          className="w-full bg-transparent text-sm text-mist-100 outline-none placeholder:text-mist-500"
          placeholder="Search by plate, model or owner…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Car} title="No vehicles found" message="Adjust your search or register a new vehicle." />
      ) : (
        <div className="glass glass-sheen overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-white/[0.08] bg-white/[0.03]">
                <tr>
                  <th className="table-head">Vehicle</th>
                  <th className="table-head">Plate</th>
                  <th className="table-head">Owner</th>
                  <th className="table-head">Specs</th>
                  <th className="table-head">Mileage</th>
                  <th className="table-head text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <tr key={v.id} className="table-row">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <VehicleImage src={v.imageUrl} className="h-9 w-14" />
                        <span className="font-medium text-white">{v.make} {v.model}</span>
                      </div>
                    </td>
                    <td className="table-cell font-mono text-xs text-electric-300">{v.registrationNumber}</td>
                    <td className="table-cell">
                      <span className="inline-flex items-center gap-1.5 text-mist-300">
                        <UserRound size={13} className="text-mist-500" /> {lookupOwner(v.customerId)}
                      </span>
                    </td>
                    <td className="table-cell">
                      <VehicleSpecs year={v.year} color={v.color} fuelType={v.fuelType} mileage={v.mileage} />
                    </td>
                    <td className="table-cell text-mist-300">{v.mileage != null ? `${v.mileage.toLocaleString()} mi` : '—'}</td>
                    <td className="table-cell">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openEdit(v)} className="btn-ghost px-2.5 py-1.5" aria-label="Edit vehicle">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setDeleteTarget(v)} className="btn-ghost px-2.5 py-1.5 text-danger-400 hover:bg-danger-500/10" aria-label="Delete vehicle">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Vehicle' : 'Register Vehicle'} subtitle="Vehicle details">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Owner" error={errors.customerId}>
            <select className="field-input" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="">Select customer…</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.fullName}</option>
              ))}
            </select>
          </Field>
          <Field label="Registration Number" error={errors.registrationNumber}>
            <input
              className={`field-input ${errors.registrationNumber ? 'error' : ''}`}
              placeholder="e.g. NYC-9A 12Q"
              value={form.registrationNumber}
              onChange={(e) => setForm({ ...form, registrationNumber: e.target.value.toUpperCase() })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Make" error={errors.make}>
              <input className={`field-input ${errors.make ? 'error' : ''}`} placeholder="BMW" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} />
            </Field>
            <Field label="Model" error={errors.model}>
              <input className={`field-input ${errors.model ? 'error' : ''}`} placeholder="5 Series" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Year" error={errors.year}>
              <input type="number" className={`field-input ${errors.year ? 'error' : ''}`} value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} />
            </Field>
            <Field label="Color" error={errors.color}>
              <input className={`field-input ${errors.color ? 'error' : ''}`} placeholder="Obsidian Black" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Fuel Type">
              <select className="field-input" value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })}>
                {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </Field>
            <Field label="Current Mileage">
              <input type="number" min={0} className="field-input" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: Number(e.target.value) })} />
            </Field>
          </div>
          <Field label="Vehicle Image">
            <div className="space-y-2">
              <label className="field-input flex cursor-pointer items-center gap-2 text-mist-400">
                <ImagePlus size={16} />
                <span>{form.imageUrl ? 'Choose a different image' : 'Upload a vehicle photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (!file.type.startsWith('image/')) {
                      toast('Choose an image file.', 'error');
                      e.target.value = '';
                      return;
                    }
                    if (file.size > 3 * 1024 * 1024) {
                      toast('Choose an image smaller than 3 MB.', 'error');
                      e.target.value = '';
                      return;
                    }
                    setImageFile(file);
                    const reader = new FileReader();
                    reader.onload = () => setForm((current) => ({ ...current, imageUrl: String(reader.result ?? '') }));
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              {form.imageUrl && (
                <div className="relative w-fit">
                  <img src={form.imageUrl} alt="Vehicle preview" className="h-24 w-36 rounded-lg object-cover" />
                  <button type="button" onClick={() => { setForm({ ...form, imageUrl: '' }); setImageFile(null); }} className="absolute -right-2 -top-2 rounded-full bg-navy-900 p-1 text-white" aria-label="Remove vehicle image">
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Vehicle'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Remove vehicle"
        message={`Remove ${deleteTarget?.make ?? ''} ${deleteTarget?.model ?? ''} (${deleteTarget?.registrationNumber})? This cannot be undone.`}
        confirmLabel="Delete vehicle"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
