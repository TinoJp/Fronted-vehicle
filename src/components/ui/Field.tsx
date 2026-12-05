import { CheckCircle2, AlertCircle, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useId } from 'react';

interface FieldProps {
  label: string;
  error?: string;
  ok?: boolean;
  hint?: string;
  children: React.ReactNode;
}

export function Field({ label, error, ok, hint, children }: FieldProps) {
  const id = useId();
  return (
    <div>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        {children}
        {ok && !error && (
          <CheckCircle2 size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-success-400" />
        )}
        {error && <AlertCircle size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-danger-400" />}
      </div>
      {error ? (
        <p className="field-error">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-mist-500">{hint}</p>
      ) : null}
      <span id={id} className="hidden" />
    </div>
  );
}

interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: boolean;
  autoComplete?: string;
}

export function PasswordInput({ value, onChange, placeholder, error, autoComplete }: PasswordInputProps) {
  const visibleId = useId();
  return (
    <div className="relative">
      <input
        id={visibleId}
        type="password"
        className={`field-input pr-11 ${error ? 'error' : ''}`}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        data-visible="false"
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => {
          if (e.target.dataset.visible === 'true') {
            e.target.type = 'text';
          }
        }}
      />
      <PasswordToggle targetId={visibleId} />
    </div>
  );
}

import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

function PasswordToggle({ targetId }: { targetId: string }) {
  const [visible, setVisible] = useState(false);
  const toggle = () => {
    setVisible((v) => {
      const next = !v;
      const input = document.getElementById(targetId) as HTMLInputElement | null;
      if (input) {
        input.type = next ? 'text' : 'password';
        input.dataset.visible = String(next);
      }
      return next;
    });
  };
  return (
    <button
      type="button"
      onClick={toggle}
      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-mist-400 transition-colors hover:text-electric-300"
      aria-label={visible ? 'Hide password' : 'Show password'}
    >
      {visible ? <EyeOff size={17} /> : <Eye size={17} />}
    </button>
  );
}

export { ShieldCheck, ShieldAlert };
