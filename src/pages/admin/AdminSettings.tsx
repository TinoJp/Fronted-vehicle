import { useState } from 'react';
import { Building2, Bell, Save, Clock3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Field } from '../../components/ui/Field';
import { load, save as persist } from '../../services/storage';

interface WorkshopProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  openTime: string;
  closeTime: string;
  notifyApprovals: boolean;
  notifyRepairs: boolean;
  notifyReports: boolean;
}

const defaults: WorkshopProfile = {
  name: 'Vehicle Care Service Center',
  email: 'care@vehiclecare.com',
  phone: '+1 (555) 010-2030',
  address: '480 Meridian Avenue, San Jose, CA',
  openTime: '08:00',
  closeTime: '19:00',
  notifyApprovals: true,
  notifyRepairs: true,
  notifyReports: false,
};

export default function AdminSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<WorkshopProfile>(() => load('workshop', defaults));
  const [saving, setSaving] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim() || !profile.email.trim()) {
      toast('Workshop name and email are required.', 'error');
      return;
    }
    setSaving(true);
    // simulate API latency; in production this writes to the Spring Boot backend
    window.setTimeout(() => {
      persist('workshop', profile);
      setSaving(false);
      toast('Workshop settings saved.', 'success');
    }, 400);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Settings</h1>
        <p className="mt-1.5 text-sm text-mist-400">Workshop profile and notification preferences.</p>
      </div>

      <form onSubmit={submit} className="glass glass-sheen space-y-5 rounded-2xl p-7">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-500/15 text-electric-300">
            <Building2 size={18} />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-white">Workshop Profile</h2>
            <p className="text-xs text-mist-400">Signed in as {user?.fullName}</p>
          </div>
        </div>
        <Field label="Workshop Name">
          <input className="field-input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Contact Email">
            <input type="email" className="field-input" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
          </Field>
          <Field label="Phone">
            <input className="field-input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
          </Field>
        </div>
        <Field label="Address">
          <input className="field-input" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Opens At">
            <input type="time" className="field-input" value={profile.openTime} onChange={(e) => setProfile({ ...profile, openTime: e.target.value })} />
          </Field>
          <Field label="Closes At">
            <input type="time" className="field-input" value={profile.closeTime} onChange={(e) => setProfile({ ...profile, closeTime: e.target.value })} />
          </Field>
        </div>

        <div className="border-t border-white/[0.07] pt-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet2-500/15 text-violet2-300">
              <Bell size={16} />
            </span>
            <h3 className="font-display text-sm font-semibold text-white">Notifications</h3>
          </div>
          <div className="mt-4 space-y-3">
            {(
              [
                ['notifyApprovals', 'Alert me when new appointment requests arrive'],
                ['notifyRepairs', 'Daily summary of repair stage changes'],
                ['notifyReports', 'Weekly business report digest'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="glass-soft flex cursor-pointer items-center justify-between gap-4 p-3.5">
                <span className="text-sm text-mist-200">{label}</span>
                <input
                  type="checkbox"
                  checked={profile[key]}
                  onChange={(e) => setProfile({ ...profile, [key]: e.target.checked })}
                  className="h-4 w-4 accent-electric-500"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving…' : <><Save size={16} /> Save Settings</>}
          </button>
        </div>
      </form>

      <div className="glass flex items-center gap-3 rounded-2xl p-5 text-sm text-mist-400">
        <Clock3 size={16} className="shrink-0 text-electric-300" />
        Opening hours apply to the booking time slots customers can choose from.
      </div>
    </div>
  );
}
