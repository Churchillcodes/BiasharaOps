import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ACCOUNT_TYPES } from '../constants/roles.js';
import { PERMISSIONS } from '../constants/permissions.js';
import ProtectedRoute from './ProtectedRoute.jsx';
import RoleRoute from './RoleRoute.jsx';
import PlatformLayout from '../layout/PlatformLayout.jsx';
import BusinessLayout from '../layout/BusinessLayout.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import PlatformDashboardPage from '../pages/platform/PlatformDashboardPage.jsx';
import BusinessesPage from '../pages/platform/BusinessesPage.jsx';
import BusinessDetailPage from '../pages/platform/BusinessDetailPage.jsx';
import AuditLogPage from '../pages/platform/AuditLogPage.jsx';
import DashboardPage from '../pages/business/DashboardPage.jsx';
import CustomersPage from '../pages/business/CustomersPage.jsx';
import CustomerDetailPage from '../pages/business/CustomerDetailPage.jsx';
import ProductsPage from '../pages/business/ProductsPage.jsx';
import InventoryPage from '../pages/business/InventoryPage.jsx';
import InquiriesPage from '../pages/business/InquiriesPage.jsx';
import SalesPage from '../pages/business/SalesPage.jsx';
import SaleFormPage from '../pages/business/SaleFormPage.jsx';
import SaleDetailPage from '../pages/business/SaleDetailPage.jsx';
import StaffPage from '../pages/business/StaffPage.jsx';
import ReportsPage from '../pages/business/ReportsPage.jsx';
import SettingsPage from '../pages/business/SettingsPage.jsx';
import NotFoundPage from '../pages/shared/NotFoundPage.jsx';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={user.accountType === ACCOUNT_TYPES.PLATFORM ? '/platform' : '/app'}
      replace
    />
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route
          element={
            <RoleRoute accountType={ACCOUNT_TYPES.PLATFORM} permission={PERMISSIONS.PLATFORM_MANAGE} />
          }
        >
          <Route path="/platform" element={<PlatformLayout />}>
            <Route index element={<PlatformDashboardPage />} />
            <Route path="businesses" element={<BusinessesPage />} />
            <Route path="businesses/:id" element={<BusinessDetailPage />} />
            <Route path="audit-logs" element={<AuditLogPage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute accountType={ACCOUNT_TYPES.BUSINESS} />}>
          <Route path="/app" element={<BusinessLayout />}>
            <Route element={<RoleRoute permission={PERMISSIONS.DASHBOARD_VIEW} />}>
              <Route index element={<DashboardPage />} />
            </Route>
            <Route element={<RoleRoute permission={PERMISSIONS.CUSTOMERS_MANAGE} />}>
              <Route path="customers" element={<CustomersPage />} />
              <Route path="customers/:id" element={<CustomerDetailPage />} />
            </Route>
            <Route element={<RoleRoute permission={PERMISSIONS.PRODUCTS_MANAGE} />}>
              <Route path="products" element={<ProductsPage />} />
            </Route>
            <Route element={<RoleRoute permission={PERMISSIONS.INVENTORY_VIEW} />}>
              <Route path="inventory" element={<InventoryPage />} />
            </Route>
            <Route element={<RoleRoute permission={PERMISSIONS.INQUIRIES_MANAGE} />}>
              <Route path="inquiries" element={<InquiriesPage />} />
            </Route>
            <Route element={<RoleRoute permission={PERMISSIONS.SALES_MANAGE} />}>
              <Route path="sales" element={<SalesPage />} />
              <Route path="sales/new" element={<SaleFormPage />} />
              <Route path="sales/:id" element={<SaleDetailPage />} />
              <Route path="sales/:id/edit" element={<SaleFormPage />} />
            </Route>
            <Route element={<RoleRoute permission={PERMISSIONS.USERS_MANAGE} />}>
              <Route path="staff" element={<StaffPage />} />
            </Route>
            <Route element={<RoleRoute permission={PERMISSIONS.REPORTS_VIEW} />}>
              <Route path="reports" element={<ReportsPage />} />
            </Route>
            <Route element={<RoleRoute permission={PERMISSIONS.SETTINGS_MANAGE} />}>
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
