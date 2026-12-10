import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { ACCOUNT_TYPES } from '../../constants/roles.js';

export default function ForbiddenPage() {
  const { user } = useAuth();
  const home = user?.accountType === ACCOUNT_TYPES.PLATFORM ? '/platform' : '/app';

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md rounded-md border border-neutral-200 bg-neutral-0 p-6 text-center space-y-3">
        <h1>Access denied</h1>
        <p className="text-[13px] text-neutral-600">
          You do not have permission to view this page.
        </p>
        <div className="pt-2">
          <Link to={home}>
            <Button variant="secondary" size="sm">
              Return to dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
