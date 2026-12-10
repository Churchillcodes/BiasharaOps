import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { salesService } from '../../services/salesService.js';
import { SALE_STATUSES } from '../../constants/statuses.js';
import { formatDateTime, formatKES } from '../../utils/format.js';

export default function SaleDetailPage() {
  const { id } = useParams();
  const { data: sale, loading, error, refetch } = useFetch(() => salesService.get(id), [id]);

  if (loading) {
    return (
      <div className="py-12 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  const itemColumns = [
    { key: 'productName', label: 'Product' },
    {
      key: 'unitPrice',
      label: 'Unit price',
      align: 'right',
      render: (row) => formatKES(row.unitPrice),
    },
    { key: 'quantity', label: 'Quantity', align: 'right' },
    {
      key: 'lineTotal',
      label: 'Line total',
      align: 'right',
      render: (row) => formatKES(row.lineTotal),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb={
          <Link to="/app/sales" className="text-primary-700 hover:underline">
            Sales
          </Link>
        }
        title="Sale details"
        subtitle={`Created ${formatDateTime(sale.createdAt)}`}
        action={
          <div className="flex items-center gap-2">
            <Badge status={sale.status} />
            {sale.status === SALE_STATUSES.DRAFT && (
              <Link to={`/app/sales/${sale._id}/edit`}>
                <Button size="sm">Edit / Complete</Button>
              </Link>
            )}
          </div>
        }
      />

      <Card>
        <dl className="grid grid-cols-1 gap-y-2.5 gap-x-6 text-[13px] sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-neutral-600">Customer</dt>
            <dd className="font-medium text-neutral-900">
              {sale.customerId?.name || 'Walk-in customer'}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-600">Created by</dt>
            <dd className="text-neutral-900">{sale.createdBy?.fullName || '—'}</dd>
          </div>
          <div>
            <dt className="text-neutral-600">Completed at</dt>
            <dd className="text-neutral-900">
              {sale.completedAt ? formatDateTime(sale.completedAt) : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-600">Total</dt>
            <dd className="text-[16px] font-semibold text-neutral-900 tabular-nums">
              {formatKES(sale.total)}
            </dd>
          </div>
        </dl>
      </Card>

      <div className="space-y-2">
        <h2>Line items</h2>
        <DataTable
          columns={itemColumns}
          rows={sale.items || []}
          rowKey={(row) => row.productId}
          emptyTitle="No line items on this sale"
        />
      </div>
    </div>
  );
}
