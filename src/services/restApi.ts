/**
 * Spring Boot REST implementation. See BACKEND_API.md for the endpoint contract.
 */
import type { VehicleCareApi } from './api';
import type {
  ActivityEntry,
  Appointment,
  AppointmentStatus,
  MaintenanceRecord,
  Repair,
  Service,
  User,
  Vehicle,
} from './types';

const TOKEN_KEY = 'vc_jwt';

function baseUrl(): string {
  return (import.meta.env.VITE_API_BASE_URL?.trim() || '/api').replace(/\/+$/, '');
}

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...(options.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error((body as { message?: string } | null)?.message ?? `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

interface AuthResponse {
  token: string;
  user: User;
}

export class RestApi implements VehicleCareApi {
  private async authenticate(path: string, data: object): Promise<User> {
    const response = await request<AuthResponse>(path, { method: 'POST', body: JSON.stringify(data) });
    if (!response?.token || !response.user) {
      throw new Error('Invalid authentication response from the server.');
    }
    localStorage.setItem(TOKEN_KEY, response.token);
    return response.user;
  }

  login(email: string, password: string): Promise<User> {
    return this.authenticate('/auth/login', { email, password });
  }

  register(data: { fullName: string; email: string; phone: string; password: string }): Promise<User> {
    return this.authenticate('/auth/register', data);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  getAccounts(): Promise<User[]> {
    return request<User[]>('/admin/users');
  }

  updateProfile(id: string, data: Partial<Pick<User, 'fullName' | 'phone' | 'address'>>): Promise<User> {
    return request<User>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  changePassword(id: string, currentPassword: string, newPassword: string): Promise<User> {
    return request<User>(`/users/${id}/password`, {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  getVehicles(customerId?: string): Promise<Vehicle[]> {
    const q = customerId ? `?customerId=${encodeURIComponent(customerId)}` : '';
    return request<Vehicle[]>(`/vehicles${q}`);
  }

  addVehicle(data: Omit<Vehicle, 'id' | 'createdAt'>): Promise<Vehicle> {
    return request<Vehicle>('/vehicles', { method: 'POST', body: JSON.stringify(data) });
  }

  updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle> {
    return request<Vehicle>(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  deleteVehicle(id: string): Promise<void> {
    return request<void>(`/vehicles/${id}`, { method: 'DELETE' });
  }

  getServices(): Promise<Service[]> {
    return request<Service[]>('/services');
  }

  addService(data: Omit<Service, 'id'>): Promise<Service> {
    return request<Service>('/services', { method: 'POST', body: JSON.stringify(data) });
  }

  updateService(id: string, data: Partial<Service>): Promise<Service> {
    return request<Service>(`/services/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  deleteService(id: string): Promise<void> {
    return request<void>(`/services/${id}`, { method: 'DELETE' });
  }

  getAppointments(customerId?: string): Promise<Appointment[]> {
    const q = customerId ? `?customerId=${encodeURIComponent(customerId)}` : '';
    return request<Appointment[]>(`/appointments${q}`);
  }

  createAppointment(data: Omit<Appointment, 'id' | 'reference' | 'status' | 'createdAt'>): Promise<Appointment> {
    return request<Appointment>('/appointments', { method: 'POST', body: JSON.stringify(data) });
  }

  setAppointmentStatus(id: string, status: AppointmentStatus, note?: string): Promise<Appointment> {
    return request<Appointment>(`/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    });
  }

  getRepairs(appointmentIds?: string[]): Promise<Repair[]> {
    const q = appointmentIds ? `?appointmentIds=${encodeURIComponent(appointmentIds.join(','))}` : '';
    return request<Repair[]>(`/repairs${q}`);
  }

  updateRepair(id: string, data: Partial<Omit<Repair, 'id'>>): Promise<Repair> {
    return request<Repair>(`/repairs/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  createRepairForAppointment(appointmentId: string): Promise<Repair> {
    return request<Repair>('/repairs', { method: 'POST', body: JSON.stringify({ appointmentId }) });
  }

  getRecords(customerId?: string): Promise<MaintenanceRecord[]> {
    const q = customerId ? `?customerId=${customerId}` : '';
    return request<MaintenanceRecord[]>(`/maintenance-records${q}`);
  }

  addRecord(data: Omit<MaintenanceRecord, 'id'>): Promise<MaintenanceRecord> {
    return request<MaintenanceRecord>('/maintenance-records', { method: 'POST', body: JSON.stringify(data) });
  }

  updateRecord(id: string, data: Partial<MaintenanceRecord>): Promise<MaintenanceRecord> {
    return request<MaintenanceRecord>(`/maintenance-records/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  deleteRecord(id: string): Promise<void> {
    return request<void>(`/maintenance-records/${id}`, { method: 'DELETE' });
  }

  getActivities(): Promise<ActivityEntry[]> {
    return request<ActivityEntry[]>('/activities');
  }

  logActivity(message: string, type: ActivityEntry['type'] = 'info'): Promise<ActivityEntry> {
    return request<ActivityEntry>('/activities', { method: 'POST', body: JSON.stringify({ message, type }) });
  }
}
