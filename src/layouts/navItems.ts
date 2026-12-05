import { LayoutDashboard, Users, Car, Wrench, CalendarDays, ClipboardList, FolderOpen, BarChart3, Settings } from 'lucide-react';
import type { NavItem } from '../layouts/DashboardLayout';

export const adminNav: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/vehicles', label: 'Vehicles', icon: Car },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/admin/repairs', label: 'Repair Management', icon: ClipboardList },
  { to: '/admin/records', label: 'Maintenance Records', icon: FolderOpen },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export const customerNav: NavItem[] = [
  { to: '/customer', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/customer/vehicles', label: 'My Vehicles', icon: Car },
  { to: '/customer/book', label: 'Book Service', icon: Wrench },
  { to: '/customer/appointments', label: 'My Appointments', icon: CalendarDays },
  { to: '/customer/tracking', label: 'Repair Tracking', icon: ClipboardList },
  { to: '/customer/history', label: 'Maintenance History', icon: FolderOpen },
  { to: '/customer/settings', label: 'Settings', icon: Settings },
];
