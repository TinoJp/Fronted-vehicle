import type {
  ActivityEntry,
  Appointment,
  AppointmentStatus,
  MaintenanceRecord,
  Repair,
  RepairStage,
  Service,
  User,
  Vehicle,
} from './types';
import { RestApi } from './restApi';

/** Shared API contract used by the application and REST backend client. */
export interface VehicleCareApi {
  login(email: string, password: string): Promise<User>;
  register(data: { fullName: string; email: string; phone: string; password: string }): Promise<User>;
  getAccounts(): Promise<User[]>;
  updateProfile(id: string, data: Partial<Pick<User, 'fullName' | 'phone' | 'address'>>): Promise<User>;
  changePassword(id: string, currentPassword: string, newPassword: string): Promise<User>;

  getVehicles(customerId?: string): Promise<Vehicle[]>;
  addVehicle(data: Omit<Vehicle, 'id' | 'createdAt'>): Promise<Vehicle>;
  updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle>;
  deleteVehicle(id: string): Promise<void>;

  getServices(): Promise<Service[]>;
  addService(data: Omit<Service, 'id'>): Promise<Service>;
  updateService(id: string, data: Partial<Service>): Promise<Service>;
  deleteService(id: string): Promise<void>;

  getAppointments(customerId?: string): Promise<Appointment[]>;
  createAppointment(data: Omit<Appointment, 'id' | 'reference' | 'status' | 'createdAt'>): Promise<Appointment>;
  setAppointmentStatus(id: string, status: AppointmentStatus, note?: string): Promise<Appointment>;

  getRepairs(appointmentIds?: string[]): Promise<Repair[]>;
  updateRepair(id: string, data: Partial<Omit<Repair, 'id'>>): Promise<Repair>;
  createRepairForAppointment(appointmentId: string): Promise<Repair>;

  getRecords(customerId?: string): Promise<MaintenanceRecord[]>;
  addRecord(data: Omit<MaintenanceRecord, 'id'>): Promise<MaintenanceRecord>;
  updateRecord(id: string, data: Partial<MaintenanceRecord>): Promise<MaintenanceRecord>;
  deleteRecord(id: string): Promise<void>;

  getActivities(): Promise<ActivityEntry[]>;
  logActivity(message: string, type?: ActivityEntry['type']): Promise<ActivityEntry>;
  logout(): void;
}

// Remove data created by the former local mock API so it cannot be mistaken
// for backend data in the browser.
try {
  for (const key of ['users', 'vehicles', 'services', 'appointments', 'repairs', 'records', 'activities']) {
    localStorage.removeItem(`vc_${key}`);
  }
  if (!localStorage.getItem('vc_jwt')) localStorage.removeItem('vc_session');
} catch {
  // Storage may be unavailable; the REST client does not depend on it.
}

export const api: VehicleCareApi = new RestApi();

/** Repair stage helpers shared by customer and admin views. */
export function stageIndex(stage: RepairStage): number {
  return ['APPOINTMENT_CONFIRMED', 'VEHICLE_RECEIVED', 'INSPECTION', 'REPAIR_IN_PROGRESS', 'QUALITY_CHECK', 'COMPLETED'].indexOf(stage);
}
