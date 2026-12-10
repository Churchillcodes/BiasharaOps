import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import { BUSINESS_NAV } from '../constants/navigation.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function BusinessLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const businessName = user?.business?.name || 'Business workspace';

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <Sidebar
        items={BUSINESS_NAV}
        title={businessName}
        subtitle="Operations workspace"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar areaLabel={businessName} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 px-4 py-5 lg:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
