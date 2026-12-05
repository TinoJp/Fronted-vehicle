import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../services/api';
import type { ActivityEntry, Appointment, MaintenanceRecord, Repair, Service, User, Vehicle } from '../services/types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface Lookup {
  users: Map<string, User>;
  vehicles: Map<string, Vehicle>;
  services: Map<string, Service>;
  appointments: Map<string, Appointment>;
}

interface DataContextValue {
  loading: boolean;
  refresh: () => Promise<void>;
  vehicles: Vehicle[];
  services: Service[];
  appointments: Appointment[];
  repairs: Repair[];
  records: MaintenanceRecord[];
  activities: ActivityEntry[];
  accounts: User[];
  lookup: Lookup;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [repairs, setRepairs] = useState<Repair[]>([]);
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [accounts, setAccounts] = useState<User[]>([]);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const isAdmin = user.role === 'ADMIN';
      const [v, s, a, rec, act, acc] = await Promise.all([
        api.getVehicles(isAdmin ? undefined : user.id),
        api.getServices(),
        api.getAppointments(isAdmin ? undefined : user.id),
        api.getRecords(isAdmin ? undefined : user.id),
        api.getActivities(),
        isAdmin ? api.getAccounts() : Promise.resolve([user]),
      ]);
      const r = isAdmin || a.length > 0
        ? await api.getRepairs(isAdmin ? undefined : a.map((appointment) => appointment.id))
        : [];
      setVehicles(v);
      setServices(s);
      setAppointments(a);
      setRepairs(r);
      setRecords(rec);
      setActivities(act);
      setAccounts(acc);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Failed to load account data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast, user]);

  useEffect(() => {
    if (user) {
      refresh();
    } else {
      setVehicles([]);
      setServices([]);
      setAppointments([]);
      setRepairs([]);
      setRecords([]);
      setActivities([]);
      setAccounts([]);
      setLoading(false);
    }
  }, [user, refresh]);

  const lookup = useMemo<Lookup>(
    () => ({
      users: new Map(accounts.map((u) => [u.id, u])),
      vehicles: new Map(vehicles.map((v) => [v.id, v])),
      services: new Map(services.map((s) => [s.id, s])),
      appointments: new Map(appointments.map((a) => [a.id, a])),
    }),
    [accounts, vehicles, services, appointments],
  );

  const value = useMemo(
    () => ({ loading, refresh, vehicles, services, appointments, repairs, records, activities, accounts, lookup }),
    [loading, refresh, vehicles, services, appointments, repairs, records, activities, accounts, lookup],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
