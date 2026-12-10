import { Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ForbiddenPage from '../pages/shared/ForbiddenPage.jsx';

export default function RoleRoute({ accountType, permission }) {
  const { user, can } = useAuth();

  if (!user) return <ForbiddenPage />;
  if (accountType && user.accountType !== accountType) {
    return <ForbiddenPage />;
  }
  if (permission && !can(permission)) {
    return <ForbiddenPage />;
  }

  return <Outlet />;
}
