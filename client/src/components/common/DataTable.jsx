import Skeleton from '../ui/Skeleton.jsx';
import EmptyState from './EmptyState.jsx';

export default function DataTable({
  columns,
  rows = [],
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = '',
  emptyAction = null,
  onRowClick = null,
  rowKey = (row) => row._id || row.id,
}) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-md border border-neutral-200 bg-neutral-0">
        <div className="divide-y divide-neutral-200 p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="rounded-md border border-neutral-200 bg-neutral-0">
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-neutral-200 bg-neutral-0">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead className="border-b border-neutral-200 bg-neutral-50 text-[12px] font-medium text-neutral-600">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-2.5 ${col.align === 'right' ? 'text-right' : 'text-left'} ${col.headerClassName || ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`hover:bg-neutral-50 ${onRowClick ? 'cursor-pointer' : ''}`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-2.5 text-neutral-900 ${
                    col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                  } ${col.cellClassName || ''}`}
                >
                  {col.render ? col.render(row) : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
