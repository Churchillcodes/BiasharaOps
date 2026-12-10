import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { reportsService } from '../../services/reportsService.js';
import { formatDate, formatKES } from '../../utils/format.js';

function defaultDateRange() {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - 30);
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

export default function ReportsPage() {
  const defaults = defaultDateRange();
  const [from, setFrom] = useState(defaults.from);
  const [to, setTo] = useState(defaults.to);
  const [tab, setTab] = useState('sales');

  const {
    data: salesData,
    loading: salesLoading,
    error: salesError,
    refetch: refetchSales,
  } = useFetch(() => reportsService.getSales({ from, to }), [from, to]);

  const {
    data: invData,
    loading: invLoading,
    error: invError,
    refetch: refetchInv,
  } = useFetch(() => reportsService.getInventory(), []);

  const dayColumns = [
    { key: 'date', label: 'Date', render: (row) => formatDate(row.date) },
    { key: 'count', label: 'Completed sales', align: 'right' },
    { key: 'total', label: 'Revenue', align: 'right', render: (row) => formatKES(row.total) },
  ];

  const topProductColumns = [
    { key: 'productName', label: 'Product' },
    { key: 'unitsSold', label: 'Units sold', align: 'right' },
    { key: 'revenue', label: 'Revenue', align: 'right', render: (row) => formatKES(row.revenue) },
  ];

  const stockColumns = [
    { key: 'name', label: 'Product' },
    { key: 'category', label: 'Category', render: (row) => row.categoryId?.name || '—' },
    { key: 'quantity', label: 'In stock', align: 'right' },
    { key: 'reorderThreshold', label: 'Threshold', align: 'right' },
    {
      key: 'sellingPrice',
      label: 'Unit price',
      align: 'right',
      render: (row) => formatKES(row.sellingPrice),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) =>
        row.quantity <= row.reorderThreshold ? (
          <Badge status="low_stock" />
        ) : (
          <Badge status="in_stock" />
        ),
    },
  ];

  const movementSummaryColumns = [
    { key: 'type', label: 'Movement type', render: (row) => <Badge status={row.type} /> },
    { key: 'count', label: 'Entries', align: 'right' },
    { key: 'totalUnitsChanged', label: 'Net units changed', align: 'right' },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        subtitle="Operational sales and inventory summaries"
        action={
          <div className="flex items-center gap-2">
            <Button
              variant={tab === 'sales' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTab('sales')}
            >
              Sales summary
            </Button>
            <Button
              variant={tab === 'inventory' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTab('inventory')}
            >
              Inventory report
            </Button>
          </div>
        }
      />

      {tab === 'sales' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-neutral-600">From</label>
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-neutral-600">To</label>
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
          </div>

          {salesError ? (
            <ErrorState message={salesError} onRetry={refetchSales} />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <StatCard
                  label="Completed sales in range"
                  value={salesLoading ? '—' : salesData?.count ?? 0}
                />
                <StatCard
                  label="Total sales revenue"
                  value={salesLoading ? '—' : formatKES(salesData?.total ?? 0)}
                />
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-2">
                  <h2>Sales by day</h2>
                  <DataTable
                    columns={dayColumns}
                    rows={salesData?.byDay || []}
                    loading={salesLoading}
                    rowKey={(row) => row.date}
                    emptyTitle="No completed sales in selected date range"
                  />
                </div>
                <div className="space-y-2">
                  <h2>Top 5 products</h2>
                  <DataTable
                    columns={topProductColumns}
                    rows={salesData?.topProducts || []}
                    loading={salesLoading}
                    rowKey={(row) => row.productId}
                    emptyTitle="No product sales in selected date range"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      ) : invError ? (
        <ErrorState message={invError} onRetry={refetchInv} />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Active products"
              value={invLoading ? '—' : invData?.activeProductCount ?? 0}
            />
            <StatCard
              label="Total units"
              value={invLoading ? '—' : invData?.totalUnits ?? 0}
            />
            <StatCard
              label="Retail stock value"
              value={invLoading ? '—' : formatKES(invData?.stockValue ?? 0)}
            />
            <StatCard
              label="Low-stock items"
              value={invLoading ? '—' : invData?.lowStockCount ?? 0}
            />
          </div>

          <div className="space-y-2">
            <h2>Movements summary</h2>
            <DataTable
              columns={movementSummaryColumns}
              rows={invData?.movementsSummary || []}
              loading={invLoading}
              rowKey={(row) => row.type}
              emptyTitle="No inventory movements recorded"
            />
          </div>

          <div className="space-y-2">
            <h2>Current stock levels</h2>
            <DataTable
              columns={stockColumns}
              rows={invData?.stockLevels || []}
              loading={invLoading}
              emptyTitle="No active products"
            />
          </div>
        </div>
      )}
    </div>
  );
}
