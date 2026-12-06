import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Car, Plus, Pencil, Trash2, Fuel, Gauge, Search, ImagePlus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { uploadImage } from '../../services/apiClient';
import type { Vehicle } from '../../services/types';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { EmptyState, Spinner } from '../../components/ui/States';
import { Field } from '../../components/ui/Field';
import { FUEL_TYPES, VehicleSpecs } from '../../components/ui/vehicleUtils';

const emptyForm = {
  registrationNumber: '',
  make: '',
  model: '',
  year: '',
  color: '',
  fuelType: '',
  mileage: '',
  imageUrl: '',
  retrievalLocation: '',
};

export default function MyVehicles() {
  const { user } = useAuth();
  const { loading, vehicles, refresh } = useData();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [moreDetailsOpen, setMoreDetailsOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);
  const [deleting, setDeleting] = useState(false);

  const mine = useMemo(
    () =>
      vehicles
        .filter((v) => v.customerId === user!.id)
        .filter((v) => {
          const q = search.trim().toLowerCase();
          if (!q) return true;
          return [v.make, v.model, v.registrationNumber, v.color, String(v.year)]
            .join(' ')
            .toLowerCase()
            .includes(q);
        }),
    [vehicles, user, search],
  );

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setImageFile(null);
    setMoreDetailsOpen(false);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (v: Vehicle) => {
    setEditing(v);
    setImageFile(null);
    setForm({
      registrationNumber: v.registrationNumber,
      make: v.make,
      model: v.model,
      year: v.year ? String(v.year) : '',
      color: v.color ?? '',
      fuelType: v.fuelType ?? '',
      mileage: v.mileage != null ? String(v.mileage) : '',
      imageUrl: v.imageUrl ?? '',
      retrievalLocation: v.retrievalLocation ?? '',
    });
    setMoreDetailsOpen(true);
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.registrationNumber.trim()) next.registrationNumber = 'Registration number is required.';
    else if (form.registrationNumber.trim().length < 4) next.registrationNumber = 'Enter a valid registration number.';
    if (!form.make.trim()) next.make = 'Make is required.';
    if (!form.model.trim()) next.model = 'Model is required.';
    const yr = form.year ? Number(form.year) : undefined;
    if (yr != null && (yr < 1950 || yr > new Date().getFullYear() + 1)) next.year = 'Enter a valid year.';
    if (form.mileage && Number(form.mileage) < 0) next.mileage = 'Mileage cannot be negative.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const imageUrl = imageFile ? await uploadImage(imageFile) : form.imageUrl || null;
      const payload = {
        ...form,
        year: form.year ? Number(form.year) : null,
        color: form.color.trim() || null,
        fuelType: form.fuelType || null,
        mileage: form.mileage ? Number(form.mileage) : null,
        customerId: user!.id,
        imageUrl,
        retrievalLocation: form.retrievalLocation.trim() || null,
      };
      if (editing) {
        await api.updateVehicle(editing.id, payload);
        toast('Vehicle updated successfully.', 'success');
      } else {
        await api.addVehicle(payload);
        toast(`${form.make} ${form.model} added to your garage.`, 'success');
      }
      setModalOpen(false);
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Something went wrong.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteVehicle(deleteTarget.id);
      toast(`${deleteTarget.make} ${deleteTarget.model} removed.`, 'success');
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
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">My Vehicles</h1>
          <p className="mt-1.5 text-sm text-mist-400">Manage the vehicles registered under your account.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Add Vehicle
        </button>
      </div>

      <div className="glass flex items-center gap-3 rounded-xl px-4 py-2.5 sm:max-w-md">
        <Search size={16} className="shrink-0 text-mist-500" />
        <input
          className="w-full bg-transparent text-sm text-mist-100 outline-none placeholder:text-mist-500"
          placeholder="Search by make, model, plate or color…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {mine.length === 0 ? (
        <EmptyState
          icon={Car}
          title={search ? 'No vehicles match your search' : 'No vehicles yet'}
          message={search ? 'Try a different make, model or plate number.' : 'Register your first vehicle to start booking services.'}
          action={!search ? <button onClick={openAdd} className="btn-primary mt-2"><Plus size={16} /> Add Vehicle</button> : undefined}
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {mine.map((v, i) => (
            <div key={v.id} className={`glass glass-sheen glass-hover overflow-hidden rounded-2xl anim-delay-${(i % 3) + 1}`}>
              <div className="relative">
                {v.imageUrl ? (
                  <img src={v.imageUrl} alt={`${v.make} ${v.model}`} className="h-44 w-full object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-44 items-center justify-center bg-white/[0.04] text-mist-500"><Car size={36} /></div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />
                <span className="badge badge-cyan absolute left-4 top-4 backdrop-blur-md">{v.registrationNumber}</span>
                <div className="absolute bottom-3.5 left-4 right-4">
                  <h3 className="font-display text-lg font-bold text-white">{v.make} {v.model}</h3>
                </div>
              </div>
              <div className="p-5">
                <VehicleSpecs year={v.year} color={v.color} fuelType={v.fuelType} mileage={v.mileage} />
                <div className="mt-5 flex gap-2.5 border-t border-white/[0.07] pt-4">
                  <button onClick={() => openEdit(v)} className="btn-secondary flex-1 py-2 text-xs">
                    <Pencil size={14} /> Edit
                  </button>
                  <button onClick={() => setDeleteTarget(v)} className="btn-danger flex-1 py-2 text-xs">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Vehicle' : 'Register a Vehicle'}
        subtitle={editing ? `Updating ${editing.make} ${editing.model}` : 'Add your vehicle details below'}
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Vehicle Registration Number" error={errors.registrationNumber}>
            <input
              className={`field-input ${errors.registrationNumber ? 'error' : ''}`}
              placeholder="e.g. CAL-4D 78X"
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
          <details
            open={moreDetailsOpen}
            onToggle={(e) => setMoreDetailsOpen(e.currentTarget.open)}
            className="rounded-xl border border-white/20 bg-white/[0.12] px-4"
          >
            <summary className="cursor-pointer py-3 text-sm font-semibold text-mist-200">
              Add more details <span className="font-normal text-mist-400">(optional)</span>
            </summary>
            <div className="space-y-4 pb-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Year" error={errors.year}>
                  <input
                    type="number"
                    className={`field-input ${errors.year ? 'error' : ''}`}
                    placeholder="e.g. 2022"
                    value={form.year}
                    min={1950}
                    max={new Date().getFullYear() + 1}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                  />
                </Field>
                <Field label="Color">
                  <input className="field-input" placeholder="e.g. Black" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Fuel Type">
                  <div className="relative">
                    <Fuel size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500" />
                    <select className="field-input pl-10" value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })}>
                      <option value="">Select later</option>
                      {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                </Field>
                <Field label="Current Mileage" error={errors.mileage}>
                  <div className="relative">
                    <Gauge size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mist-500" />
                    <input
                      type="number"
                      min={0}
                      className={`field-input pl-10 ${errors.mileage ? 'error' : ''}`}
                      placeholder="Add later"
                      value={form.mileage}
                      onChange={(e) => setForm({ ...form, mileage: e.target.value })}
                    />
                  </div>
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
              <Field label="Vehicle Retrieval Location">
                <input
                  className="field-input"
                  placeholder="Pickup address (you can add this later)"
                  value={form.retrievalLocation}
                  onChange={(e) => setForm({ ...form, retrievalLocation: e.target.value })}
                />
              </Field>
            </div>
          </details>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Remove vehicle"
        message={`Remove ${deleteTarget?.make ?? ''} ${deleteTarget?.model ?? ''} (${deleteTarget?.registrationNumber}) from your garage? This cannot be undone.`}
        confirmLabel="Delete vehicle"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
