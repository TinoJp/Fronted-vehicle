import { useState } from 'react';
import type { FormEvent } from 'react';
import { Save, KeyRound, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Field, PasswordInput } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/States';

export default function CustomerSettings() {
  const { user, updateProfile, changePassword } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState({
    fullName: user?.fullName ?? '',
    phone: user?.phone ?? '',
    address: user?.address ?? '',
  });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const submitProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile.fullName.trim() || !profile.phone.trim()) {
      toast('Name and phone number are required.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile(user!.id, profile);
      toast('Profile updated successfully.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);
    if (!pw.current || !pw.next) {
      setPwError('Fill in both password fields.');
      return;
    }
    if (pw.next.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (pw.next !== pw.confirm) {
      setPwError('New passwords do not match.');
      return;
    }
    setSavingPw(true);
    try {
      await changePassword(user!.id, pw.current, pw.next);
      toast('Password changed successfully.', 'success');
      setPw({ current: '', next: '', confirm: '' });
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Password change failed.');
    } finally {
      setSavingPw(false);
    }
  };

  if (!user) return <Spinner full />;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Settings</h1>
        <p className="mt-1.5 text-sm text-mist-400">Manage your personal details and account security.</p>
      </div>

      <form onSubmit={submitProfile} className="glass glass-sheen space-y-5 rounded-2xl p-7">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-500/15 text-electric-300">
            <User size={18} />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-white">Profile</h2>
            <p className="text-xs text-mist-400">{user.email}</p>
          </div>
        </div>
        <Field label="Full Name">
          <input className="field-input" value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} />
        </Field>
        <Field label="Phone Number">
          <input className="field-input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
        </Field>
        <Field label="Address" hint="Optional — helps the workshop plan your visits.">
          <input className="field-input" placeholder="Street, city" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
        </Field>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={savingProfile}>
            {savingProfile ? 'Saving…' : <><Save size={16} /> Save Profile</>}
          </button>
        </div>
      </form>

      <form onSubmit={submitPassword} className="glass glass-sheen space-y-5 rounded-2xl p-7">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet2-500/15 text-violet2-300">
            <KeyRound size={18} />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-white">Change Password</h2>
            <p className="text-xs text-mist-400">Use at least 8 characters.</p>
          </div>
        </div>
        <Field label="Current Password">
          <PasswordInput value={pw.current} onChange={(v) => setPw({ ...pw, current: v })} autoComplete="current-password" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="New Password">
            <PasswordInput value={pw.next} onChange={(v) => setPw({ ...pw, next: v })} autoComplete="new-password" />
          </Field>
          <Field label="Confirm New Password">
            <PasswordInput value={pw.confirm} onChange={(v) => setPw({ ...pw, confirm: v })} autoComplete="new-password" />
          </Field>
        </div>
        {pwError && (
          <p className="flex items-center gap-2 rounded-xl border border-danger-400/30 bg-danger-500/10 px-4 py-3 text-sm text-danger-400">
            <ShieldCheck size={15} /> {pwError}
          </p>
        )}
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={savingPw}>
            {savingPw ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
