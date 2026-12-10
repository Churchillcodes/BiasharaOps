import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Button from '../components/ui/Button.jsx';

const ROLE_LABELS = {
  platform_admin: 'Platform Admin',
  business_admin: 'Business Admin',
  staff: 'Staff',
};

export default function Topbar({ areaLabel, onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-14 items-center justify-between border-b border-neutral-200 bg-neutral-0 px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded p-1.5 text-neutral-700 hover:bg-neutral-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="text-[13px] font-medium text-neutral-600">{areaLabel}</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right leading-tight">
          <div className="text-[13px] font-medium text-neutral-900">{user?.fullName}</div>
          <div className="text-[12px] text-neutral-500">
            {ROLE_LABELS[user?.role] || user?.role}
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={logout}>
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
