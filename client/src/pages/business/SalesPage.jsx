import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Select from '../../components/ui/Select.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { salesService } from '../../services/salesService.js';
import { SALE_STATUSES } from '../../constants/statuses.js';
import { formatDateTime, formatKES } from '../../utils/format.js';

export default function SalesPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data, loading, error, refetch } = useFetch(
    () =>
      salesService.list({
        status: status || undefined,
        page,
      }),
    [status, page]
  );

  const columns = [
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => row.customerId?.name || 'Walk-in customer',
    },
    {
      key: 'items',
      label: 'Items',
      align: 'right',
      render: (row) => row.items?.length || 0,
    },
    {
      key: 'total',
      label: 'Total',
      align: 'right',
      render: (row) => formatKES(row.total),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Link
          to={
            row.status === SALE_STATUSES.DRAFT
              ? `/app/sales/${row._id}/edit`
              : `/app/sales/${row._id}`
          }
          onClick={(e) => e.stopPropagation()}
        >
          <Button variant="secondary" size="sm">
            {row.status === SALE_STATUSES.DRAFT ? 'Edit / Complete' : 'View'}
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Sales"
        subtitle="Create sales, manage drafts, and review completed transactions"
        action={
          <Link to="/app/sales/new">
            <Button>
              <Plus className="h-4 w-4" />
              New sale
            </Button>
          </Link>
        }
      />

      <div className="w-full sm:w-44">
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter sales by status"
        >
          <option value="">All statuses</option>
          <option value={SALE_STATUSES.DRAFT}>Draft</option>
          <option value={SALE_STATUSES.COMPLETED}>Completed</option>
          <option value={SALE_STATUSES.CANCELLED}>Cancelled</option>
        </Select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.items || []}
            loading={loading}
            emptyTitle="No sales recorded yet"
            emptyDescription="Create a new sale or convert an open customer inquiry."
            emptyAction={
              <Link to="/app/sales/new">
                <Button size="sm">New sale</Button>
              </Link>
            }
            onRowClick={(row) =>
              navigate(
                row.status === SALE_STATUSES.DRAFT
                  ? `/app/sales/${row._id}/edit`
                  : `/app/sales/${row._id}`
              )
            }
          />
          <Pagination meta={data?.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
