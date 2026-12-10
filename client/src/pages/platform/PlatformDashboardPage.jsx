import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { platformService } from '../../services/platformService.js';
import { formatDate } from '../../utils/format.js';

export default function PlatformDashboardPage() {
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useFetch(() => platformService.getSummary(), []);

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  const counts = data?.counts || { total: 0, active: 0, onboarding: 0, suspended: 0 };
  const recent = data?.recentBusinesses || [];

  const columns = [
    { key: 'name', label: 'Business name' },
    { key: 'type', label: 'Type' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge status={row.status} />,
    },
    {
      key: 'createdAt',
      label: 'Registered',
      render: (row) => formatDate(row.createdAt),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Platform overview"
        subtitle="Manage client workspaces and assisted onboarding"
        action={
          <Link to="/platform/businesses">
            <Button>Manage businesses</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total businesses" value={loading ? '—' : counts.total} />
        <StatCard label="Active" value={loading ? '—' : counts.active} />
        <StatCard label="Onboarding" value={loading ? '—' : counts.onboarding} />
        <StatCard label="Suspended" value={loading ? '—' : counts.suspended} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2>Recently registered businesses</h2>
          <Link
            to="/platform/businesses"
            className="text-[13px] font-medium text-primary-700 hover:underline"
          >
            View all
          </Link>
        </div>
        <DataTable
          columns={columns}
          rows={recent}
          loading={loading}
          emptyTitle="No businesses registered yet"
          emptyDescription="Register your first client workspace from the Businesses page."
          onRowClick={(row) => navigate(`/platform/businesses/${row._id}`)}
        />
      </div>
    </div>
  );
}
