import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Car, Wrench, CalendarDays, Clock, MessageSquare, CheckCircle2, ChevronLeft, ChevronRight, PartyPopper, Copy,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import type { Appointment } from '../../services/types';
import { EmptyState, Spinner } from '../../components/ui/States';
import { StatusBadge } from '../../components/ui/Badges';
import { VehicleImage } from '../../components/ui/vehicleUtils';
import { formatTzs } from '../../services/currency';

const TIME_SLOTS = ['08:00', '09:30', '11:00', '12:30', '14:00', '15:30', '17:00'];

export default function BookService() {
  const { user } = useAuth();
  const { loading, vehicles, services, appointments, refresh } = useData();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [vehicleId, setVehicleId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [problem, setProblem] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<Appointment | null>(null);

  const myVehicles = useMemo(() => vehicles.filter((v) => v.customerId === user!.id), [vehicles, user]);
  const activeServices = services.filter((s) => s.active);
  const selectedService = activeServices.find((s) => s.id === serviceId);
  const selectedVehicle = myVehicles.find((v) => v.id === vehicleId);

  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);

  const maxDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 60);
    return d.toISOString().slice(0, 10);
  }, []);

  const canNext =
    (step === 1 && !!vehicleId) ||
    (step === 2 && !!serviceId) ||
    (step === 3 && !!date) ||
    (step === 4 && !!time) ||
    (step === 5 && problem.trim().length >= 10);

  const submit = async () => {
    setSubmitting(true);
    try {
      const appt = await api.createAppointment({
        customerId: user!.id,
        vehicleId,
        serviceId,
        date,
        time,
        problem: problem.trim(),
      });
      setConfirmation(appt);
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Booking failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setStep(1);
    setVehicleId('');
    setServiceId('');
    setDate('');
    setTime('');
    setProblem('');
    setConfirmation(null);
  };

  const appointmentsTaken = (slot: string): boolean =>
    appointments.some((a) => a.date === date && a.time === slot && a.status !== 'REJECTED');

  if (loading) return <Spinner full />;

  /* ---------- Confirmation screen ---------- */
  if (confirmation) {
    return (
      <div className="mx-auto max-w-xl animate-fade-up">
        <div className="glass-strong glass-sheen rounded-2xl p-8 text-center sm:p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-500/15 text-success-400 ring-1 ring-success-400/30">
            <PartyPopper size={28} />
          </span>
          <h1 className="mt-6 font-display text-2xl font-bold text-white">Appointment Requested!</h1>
          <p className="mt-2 text-sm text-mist-400">
            Your request has been submitted. The service center will review and approve it shortly.
          </p>
          <div className="glass mt-7 flex items-center justify-between gap-3 rounded-xl px-5 py-4 text-left">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">Reference number</p>
              <p className="mt-0.5 font-display text-xl font-bold text-electric-300">{confirmation.reference}</p>
            </div>
            <button
              className="btn-ghost"
              onClick={() => {
                navigator.clipboard?.writeText(confirmation.reference);
                toast('Reference copied to clipboard.', 'info');
              }}
            >
              <Copy size={15} /> Copy
            </button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-left text-sm">
            <div className="glass-soft p-3.5">
              <p className="text-xs text-mist-400">Vehicle</p>
              <p className="mt-0.5 font-medium text-white">{selectedVehicle?.make} {selectedVehicle?.model}</p>
            </div>
            <div className="glass-soft p-3.5">
              <p className="text-xs text-mist-400">Service</p>
              <p className="mt-0.5 font-medium text-white">{selectedService?.name}</p>
            </div>
            <div className="glass-soft p-3.5">
              <p className="text-xs text-mist-400">Date</p>
              <p className="mt-0.5 font-medium text-white">{confirmation.date}</p>
            </div>
            <div className="glass-soft p-3.5">
              <p className="text-xs text-mist-400">Time</p>
              <p className="mt-0.5 font-medium text-white">{confirmation.time}</p>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/customer/appointments" className="btn-primary">View My Appointments</Link>
            <button onClick={reset} className="btn-secondary">Book Another Service</button>
          </div>
        </div>
      </div>
    );
  }

  const steps = [
    { n: 1, label: 'Vehicle' },
    { n: 2, label: 'Service' },
    { n: 3, label: 'Date' },
    { n: 4, label: 'Time' },
    { n: 5, label: 'Details' },
    { n: 6, label: 'Submit' },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Book a Service</h1>
        <p className="mt-1.5 text-sm text-mist-400">Six quick steps to reserve your service bay.</p>
      </div>

      {/* Stepper */}
      <div className="glass flex items-center gap-1 overflow-x-auto rounded-2xl px-4 py-3 sm:gap-0 sm:px-6">
        {steps.map((s, i) => (
          <div key={s.n} className="flex flex-1 items-center gap-1 sm:gap-2">
            <div className="flex flex-col items-center gap-1">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                  step > s.n
                    ? 'bg-success-500/20 text-success-400 ring-1 ring-success-400/40'
                    : step === s.n
                      ? 'bg-gradient-to-br from-royal-500 to-electric-500 text-white shadow-glow'
                      : 'bg-white/[0.07] text-mist-500'
                }`}
              >
                {step > s.n ? <CheckCircle2 size={15} /> : s.n}
              </span>
              <span className={`hidden text-[10px] font-semibold uppercase tracking-wide sm:block ${step >= s.n ? 'text-mist-200' : 'text-mist-500'}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && <div className={`h-px flex-1 ${step > s.n ? 'bg-success-400/50' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      <div className="glass glass-sheen rounded-2xl p-6 sm:p-8">
        {step === 1 && (
          <div className="animate-fade-up">
            <StepHeader icon={Car} title="Select your vehicle" subtitle="Which vehicle are we servicing?" />
            {myVehicles.length === 0 ? (
              <EmptyState
                icon={Car}
                title="No vehicles registered"
                message="You need to register a vehicle before booking a service."
                action={<Link to="/customer/vehicles" className="btn-primary mt-2">Add a Vehicle</Link>}
              />
            ) : (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {myVehicles.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVehicleId(v.id)}
                    className={`glass-soft flex items-center gap-3 p-3 text-left transition-all duration-200 hover:bg-white/[0.08] ${
                      vehicleId === v.id ? 'ring-2 ring-electric-400/60 bg-electric-500/10' : ''
                    }`}
                  >
                    <VehicleImage src={v.imageUrl} className="h-12 w-[70px]" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{v.make} {v.model}</p>
                      <p className="text-xs text-mist-400">{v.registrationNumber}{v.year ? ` · ${v.year}` : ''}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-up">
            <StepHeader icon={Wrench} title="Select a service" subtitle="What does your vehicle need?" />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {activeServices.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setServiceId(s.id)}
                  className={`glass-soft p-4 text-left transition-all duration-200 hover:bg-white/[0.08] ${
                    serviceId === s.id ? 'ring-2 ring-electric-400/60 bg-electric-500/10' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">{s.name}</p>
                    <span className="font-display text-sm font-bold text-electric-300">{formatTzs(s.price)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-mist-400">{s.description}</p>
                  <p className="mt-2 text-[11px] text-mist-500">≈ {s.durationMinutes} minutes</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-up">
            <StepHeader icon={CalendarDays} title="Pick a date" subtitle="When should we expect you?" />
            <div className="mt-6">
              <input
                type="date"
                min={minDate}
                max={maxDate}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="field-input sm:max-w-xs"
              />
              {date && (
                <p className="mt-3 text-sm text-mist-400">
                  Selected: <span className="font-semibold text-white">{new Date(date + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-fade-up">
            <StepHeader icon={Clock} title="Pick a time" subtitle="Available bay slots for {date}" date={date} />
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {TIME_SLOTS.map((t) => {
                const taken = appointmentsTaken(t);
                return (
                  <button
                    key={t}
                    disabled={taken}
                    onClick={() => setTime(t)}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                      taken
                        ? 'cursor-not-allowed border-white/[0.06] bg-white/[0.03] text-mist-500 line-through'
                        : time === t
                          ? 'border-electric-400/60 bg-electric-500/15 text-electric-300'
                          : 'border-white/10 bg-white/[0.05] text-mist-200 hover:border-white/25 hover:bg-white/[0.09]'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-mist-500">Crossed-out slots are already reserved for the selected date.</p>
          </div>
        )}

        {step === 5 && (
          <div className="animate-fade-up">
            <StepHeader icon={MessageSquare} title="Describe the problem" subtitle="The more detail, the faster the diagnosis." />
            <textarea
              className="field-input mt-6 min-h-[130px] resize-y leading-relaxed"
              placeholder="e.g. Check engine light came on; slight hesitation when accelerating from low speed…"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
            />
            <p className="mt-2 text-xs text-mist-500">{problem.trim().length}/10 characters minimum</p>
          </div>
        )}

        {step === 6 && (
          <div className="animate-fade-up">
            <StepHeader icon={CheckCircle2} title="Review & submit" subtitle="Confirm the details below." />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <SummaryRow label="Vehicle" value={selectedVehicle ? `${selectedVehicle.make} ${selectedVehicle.model}` : '—'} />
              <SummaryRow label="Service" value={selectedService ? `${selectedService.name} · ${formatTzs(selectedService.price)}` : '—'} />
              <SummaryRow label="Date" value={date || '—'} />
              <SummaryRow label="Time" value={time || '—'} />
            </div>
            <div className="glass-soft mt-3 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">Problem description</p>
              <p className="mt-1.5 text-sm leading-relaxed text-mist-200">{problem}</p>
            </div>
          </div>
        )}

        {/* Nav buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-white/[0.07] pt-6">
          <button onClick={() => setStep((s) => Math.max(1, s - 1))} className="btn-secondary" disabled={step === 1 || submitting}>
            <ChevronLeft size={16} /> Back
          </button>
          {step < 6 ? (
            <button onClick={() => setStep((s) => s + 1)} className="btn-primary" disabled={!canNext}>
              Continue <ChevronRight size={16} />
            </button>
          ) : (
            <button onClick={submit} className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting…' : <>Confirm Booking <CheckCircle2 size={16} /></>}
            </button>
          )}
        </div>
      </div>
    </div>
  );

}

function StepHeader({ icon: Icon, title, subtitle, date }: { icon: typeof Car; title: string; subtitle: string; date?: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500/25 to-electric-500/25 text-electric-300 ring-1 ring-white/10">
        <Icon size={20} />
      </span>
      <div>
        <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
        <p className="text-sm text-mist-400">{date ? subtitle.replace('{date}', date) : subtitle}</p>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-soft p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-mist-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-white">{value}</p>
    </div>
  );
}
