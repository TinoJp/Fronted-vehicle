import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { DataProvider } from './context/DataContext';
import RequireAuth, { AuthGate } from './routes/guards';
import DashboardLayout from './layouts/DashboardLayout';
import { adminNav, customerNav } from './layouts/navItems';
import AuroraBackground from './components/AuroraBackground';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Logout from './pages/Logout';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import MyVehicles from './pages/customer/MyVehicles';
import BookService from './pages/customer/BookService';
import MyAppointments from './pages/customer/MyAppointments';
import RepairTracking from './pages/customer/RepairTracking';
import MaintenanceHistory from './pages/customer/MaintenanceHistory';
import CustomerSettings from './pages/customer/CustomerSettings';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminVehicles from './pages/admin/AdminVehicles';
import AdminServices from './pages/admin/AdminServices';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminRepairs from './pages/admin/AdminRepairs';
import AdminRecords from './pages/admin/AdminRecords';
import AdminReports from './pages/admin/AdminReports';
import AdminSettings from './pages/admin/AdminSettings';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <DataProvider>
            <AuroraBackground />
            <Routes>
              {/* Public */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<AuthGate><Login /></AuthGate>} />
              <Route path="/register" element={<AuthGate><Register /></AuthGate>} />
              <Route path="/logout" element={<RequireAuth><Logout /></RequireAuth>} />

              {/* Customer portal */}
              <Route
                path="/customer"
                element={
                  <RequireAuth role="CUSTOMER">
                    <DashboardLayout items={customerNav} homePath="/customer" />
                  </RequireAuth>
                }
              >
                <Route index element={<CustomerDashboard />} />
                <Route path="vehicles" element={<MyVehicles />} />
                <Route path="book" element={<BookService />} />
                <Route path="appointments" element={<MyAppointments />} />
                <Route path="tracking" element={<RepairTracking />} />
                <Route path="history" element={<MaintenanceHistory />} />
                <Route path="settings" element={<CustomerSettings />} />
              </Route>

              {/* Admin console */}
              <Route
                path="/admin"
                element={
                  <RequireAuth role="ADMIN">
                    <DashboardLayout items={adminNav} homePath="/admin" />
                  </RequireAuth>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="vehicles" element={<AdminVehicles />} />
                <Route path="services" element={<AdminServices />} />
                <Route path="appointments" element={<AdminAppointments />} />
                <Route path="repairs" element={<AdminRepairs />} />
                <Route path="records" element={<AdminRecords />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </DataProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
