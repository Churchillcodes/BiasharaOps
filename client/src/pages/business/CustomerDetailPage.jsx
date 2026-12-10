import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { customersService } from '../../services/customersService.js';
import { formatDate, formatKES } from '../../utils/format.js';

export default function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useFetch(
    () => customersService.getActivity(id),
    [id]
  );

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

  const { customer, inquiries = [], sales = [] } = data;

  const inquiryColumns = [
    { key: 'description', label: 'Inquiry' },
    { key: 'source', label: 'Source' },
    { key: 'status', label: 'Status', render: (row) => <Badge status={row.status} /> },
    { key: 'createdAt', label: 'Date', render: (row) => formatDate(row.createdAt) },
  ];

  const saleColumns = [
    { key: 'createdAt', label: 'Date', render: (row) => formatDate(row.createdAt) },
    { key: 'items', label: 'Items', align: 'right', render: (row) => row.items?.length || 0 },
    { key: 'total', label: 'Total', align: 'right', render: (row) => formatKES(row.total) },
    { key: 'status', label: 'Status', render: (row) => <Badge status={row.status} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb={
          <Link to="/app/customers" className="text-primary-700 hover:underline">
            Customers
          </Link>
        }
        title={customer.name}
        subtitle={`Registered ${formatDate(customer.createdAt)}`}
      />

      <Card>
        <h2 className="mb-3">Customer profile</h2>
        <dl className="grid grid-cols-1 gap-y-2 gap-x-6 text-[13px] sm:grid-cols-2">
          <div>
            <dt className="text-neutral-600">Phone</dt>
            <dd className="font-medium text-neutral-900">{customer.phone}</dd>
          </div>
          <div>
            <dt className="text-neutral-600">Email</dt>
            <dd className="text-neutral-900">{customer.email || '—'}</dd>
          </div>
          <div>
            <dt className="text-neutral-600">Address</dt>
            <dd className="text-neutral-900">{customer.address || '—'}</dd>
          </div>
          <div>
            <dt className="text-neutral-600">Notes</dt>
            <dd className="text-neutral-900">{customer.notes || '—'}</dd>
          </div>
        </dl>
      </Card>

      <div className="space-y-2">
        <h2>Linked inquiries</h2>
        <DataTable
          columns={inquiryColumns}
          rows={inquiries}
          emptyTitle="No inquiries recorded for this customer"
        />
      </div>

      <div className="space-y-2">
        <h2>Sales history</h2>
        <DataTable
          columns={saleColumns}
          rows={sales}
          emptyTitle="No sales recorded for this customer"
          onRowClick={(row) => navigate(`/app/sales/${row._id}`)}
        />
      </div>
    </div>
  );
}
