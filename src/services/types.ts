export type Role = 'CUSTOMER' | 'ADMIN';

export type AppointmentStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';

export type RepairStage =
  | 'APPOINTMENT_CONFIRMED'
  | 'VEHICLE_RECEIVED'
  | 'INSPECTION'
  | 'REPAIR_IN_PROGRESS'
  | 'QUALITY_CHECK'
  | 'COMPLETED';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password?: string;
  role: Role;
  createdAt: string;
  avatarColor: string;
  address?: string;
}

export interface Vehicle {
  id: string;
  customerId: string;
  registrationNumber: string;
  make: string;
  model: string;
  year?: number | null;
  color?: string | null;
  fuelType?: string | null;
  mileage?: number | null;
  imageUrl?: string | null;
  retrievalLocation?: string | null;
  createdAt: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  icon: string;
  active: boolean;
}

export interface Appointment {
  id: string;
  reference: string;
  customerId: string;
  vehicleId: string;
  serviceId: string;
  date: string;
  time: string;
  problem: string;
  status: AppointmentStatus;
  createdAt: string;
  statusNote?: string;
}

export interface Repair {
  id: string;
  appointmentId: string;
  stage: RepairStage;
  mechanic: string;
  notes: string;
  estimatedCompletion: string;
  updatedAt: string;
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  customerId: string;
  serviceId: string;
  date: string;
  mileage: number;
  cost: number;
  mechanic: string;
  description: string;
  appointmentRef?: string;
}

export interface ActivityEntry {
  id: string;
  message: string;
  date: string;
  type: 'info' | 'success' | 'warning';
}

export const REPAIR_STAGES: RepairStage[] = [
  'APPOINTMENT_CONFIRMED',
  'VEHICLE_RECEIVED',
  'INSPECTION',
  'REPAIR_IN_PROGRESS',
  'QUALITY_CHECK',
  'COMPLETED',
];

export const REPAIR_STAGE_LABELS: Record<RepairStage, string> = {
  APPOINTMENT_CONFIRMED: 'Appointment Confirmed',
  VEHICLE_RECEIVED: 'Vehicle Received',
  INSPECTION: 'Inspection',
  REPAIR_IN_PROGRESS: 'Repair In Progress',
  QUALITY_CHECK: 'Quality Check',
  COMPLETED: 'Completed',
};

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  COMPLETED: 'Completed',
};
