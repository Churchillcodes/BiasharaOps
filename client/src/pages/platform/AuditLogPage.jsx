import { useState } from 'react';
import PageHeader from '../../components/common/PageHeader.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Select from '../../components/ui/Select.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { platformService } from '../../services/platformService.js';
import { formatDateTime } from '../../utils/format.js';

const ACTIONS = [
  'BUSINESS_CREATED',
  'BUSINESS_UPDATED',
  'BUSINESS_STATUS_CHANGED',
  'INITIAL_ADMIN_CREATED',
  'FORBIDDEN_PERMISSION_ATTEMPT',
  'FORBIDDEN_BUSINESS_ROUTE_ATTEMPT',
];

export default function AuditLogPage() {
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);

  const { data, loading, error, refetch } = useFetch(
    () =>
      platformService.listAuditLogs({
        action: action || undefined,
        page,
      }),
    [action, page]
  );

  const columns = [
    { key: 'createdAt', label: 'Timestamp', render: (row) => formatDateTime(row.createdAt) },
    { key: 'action', label: 'Action' },
    {
      key: 'actor',
      label: 'Actor',
      render: (row) => row.actorId?.fullName || row.actorRole || 'System',
    },
    {
      key: 'business',
      label: 'Business',
      render: (row) => row.businessId?.name || 'Platform',
    },
    {
      key: 'metadata',
      label: 'Details',
      render: (row) =>
        row.metadata && Object.keys(row.metadata).length > 0
          ? JSON.stringify(row.metadata)
          : '—',
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Audit logs"
        subtitle="Platform administration and security event trail"
      />

      <div className="w-full sm:w-64">
        <Select
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by action"
        >
          <option value="">All actions</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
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
            emptyTitle="No audit log entries found"
          />
          <Pagination meta={data?.meta} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
