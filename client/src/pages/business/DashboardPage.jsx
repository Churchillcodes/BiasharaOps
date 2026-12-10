import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { dashboardService } from '../../services/dashboardService.js';
import { formatDate, formatKES } from '../../utils/format.js';

export default function DashboardPage() {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useFetch(() => dashboardService.getSummary(), []);

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  const showFinancials = can(PERMISSIONS.DASHBOARD_FINANCIALS) && Boolean(data?.financials);

  const lowStockColumns = [
    { key: 'name', label: 'Product' },
    { key: 'quantity', label: 'In stock', align: 'right' },
    { key: 'reorderThreshold', label: 'Threshold', align: 'right' },
  ];

  const inquiryColumns = [
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => row.customerId?.name || '—',
    },
    {
      key: 'description',
      label: 'Details',
      render: (row) => <span className="line-clamp-1 max-w-xs">{row.description}</span>,
    },
    { key: 'status', label: 'Status', render: (row) => <Badge status={row.status} /> },
    { key: 'createdAt', label: 'Date', render: (row) => formatDate(row.createdAt) },
  ];

  const saleColumns = [
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => row.customerId?.name || 'Walk-in customer',
    },
    {
      key: 'total',
      label: 'Total',
      align: 'right',
      render: (row) => formatKES(row.total),
    },
    {
      key: 'completedAt',
      label: 'Completed',
      render: (row) => formatDate(row.completedAt || row.createdAt),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business dashboard"
        subtitle={user?.business?.name || 'Operations overview'}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active products"
          value={loading ? '—' : data?.activeProductCount ?? 0}
          to={can(PERMISSIONS.PRODUCTS_MANAGE) ? '/app/products' : undefined}
        />
        <StatCard
          label="Total units in stock"
          value={loading ? '—' : data?.totalUnitsInStock ?? 0}
          to="/app/inventory"
        />
        <StatCard
          label="Low-stock alerts"
          value={loading ? '—' : data?.lowStockCount ?? 0}
          helper="At or below threshold"
          to="/app/inventory"
        />
        <StatCard
          label="Pending inquiries"
          value={loading ? '—' : data?.pendingInquiryCount ?? 0}
          to="/app/inquiries"
        />
      </div>

      {showFinancials && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard
            label="Completed sales revenue"
            value={loading ? '—' : formatKES(data.financials.totalCompletedSalesValue)}
            to="/app/sales"
          />
          <StatCard
            label="Completed sales count"
            value={loading ? '—' : data.financials.completedSalesCount}
            to="/app/sales"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2>Low-stock items</h2>
            <Link to="/app/inventory" className="text-[13px] font-medium text-primary-700 hover:underline">
              View inventory
            </Link>
          </div>
          <DataTable
            columns={lowStockColumns}
            rows={data?.topLowStockItems || []}
            loading={loading}
            emptyTitle="All active products are above threshold"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2>Recent inquiries</h2>
            <Link to="/app/inquiries" className="text-[13px] font-medium text-primary-700 hover:underline">
              View inquiries
            </Link>
          </div>
          <DataTable
            columns={inquiryColumns}
            rows={data?.recentInquiries || []}
            loading={loading}
            emptyTitle="No inquiries logged yet"
          />
        </div>
      </div>

      {showFinancials && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2>Recent completed sales</h2>
            <Link to="/app/sales" className="text-[13px] font-medium text-primary-700 hover:underline">
              View all sales
            </Link>
          </div>
          <DataTable
            columns={saleColumns}
            rows={data.financials.recentCompletedSales || []}
            loading={loading}
            emptyTitle="No completed sales yet"
            onRowClick={(row) => navigate(`/app/sales/${row._id}`)}
          />
        </div>
      )}
    </div>
  );
}
