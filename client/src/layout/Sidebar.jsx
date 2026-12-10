import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Sidebar({ items, title, subtitle, open, onClose }) {
  const { can } = useAuth();
  const visibleItems = items.filter((item) => !item.permission || can(item.permission));

  const navContent = (
    <div className="flex h-full flex-col bg-primary-900 text-neutral-100">
      <div className="flex items-center justify-between border-b border-primary-800 px-4 py-4">
        <div className="min-w-0">
          <div className="truncate text-[15px] font-semibold text-neutral-0">{title}</div>
          {subtitle && <div className="truncate text-[12px] text-primary-200">{subtitle}</div>}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded p-1 text-primary-200 hover:bg-primary-800 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded px-3 py-2 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'border-l-2 border-primary-200 bg-primary-800 text-neutral-0'
                    : 'border-l-2 border-transparent text-primary-200 hover:bg-primary-800/60 hover:text-neutral-0'
                }`
              }
            >
              {Icon && <Icon className="h-4 w-4 shrink-0" />}
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-56 shrink-0 lg:block">{navContent}</aside>

      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-neutral-900/40" onClick={onClose} />
          <aside className="relative z-10 w-60 max-w-full">{navContent}</aside>
        </div>
      )}
    </>
  );
}
