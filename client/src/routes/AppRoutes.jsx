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
import DashboardPage from '../pages/business/DashboardPage.jsx';
import StaffPage from '../pages/business/StaffPage.jsx';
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
        <Route element={<RoleRoute accountType={ACCOUNT_TYPES.PLATFORM} permission={PERMISSIONS.PLATFORM_MANAGE} />}>
          <Route path="/platform" element={<PlatformLayout />}>
            <Route index element={<PlatformDashboardPage />} />
            <Route path="businesses" element={<BusinessesPage />} />
            <Route path="businesses/:id" element={<BusinessDetailPage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute accountType={ACCOUNT_TYPES.BUSINESS} />}>
          <Route path="/app" element={<BusinessLayout />}>
            <Route element={<RoleRoute permission={PERMISSIONS.DASHBOARD_VIEW} />}>
              <Route index element={<DashboardPage />} />
            </Route>
            <Route element={<RoleRoute permission={PERMISSIONS.USERS_MANAGE} />}>
              <Route path="staff" element={<StaffPage />} />
            </Route>
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
