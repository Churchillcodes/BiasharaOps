import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader.jsx';
import SearchInput from '../../components/common/SearchInput.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import FormField from '../../components/common/FormField.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Select from '../../components/ui/Select.jsx';
import Textarea from '../../components/ui/Textarea.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useForm } from '../../hooks/useForm.js';
import { inquiriesService } from '../../services/inquiriesService.js';
import { customersService } from '../../services/customersService.js';
import { productsService } from '../../services/productsService.js';
import { INQUIRY_SOURCES, INQUIRY_STATUSES } from '../../constants/statuses.js';
import { formatDate } from '../../utils/format.js';

const SOURCE_LABELS = {
  walk_in: 'Walk-in',
  phone: 'Phone call',
  whatsapp: 'WhatsApp',
  other: 'Other',
};

function validateInquiry(values) {
  const errors = {};
  if (!values.customerId) errors.customerId = 'Customer is required';
  if (!values.description.trim() || values.description.trim().length < 3) {
    errors.description = 'Description is required (min 3 characters)';
  }
  return errors;
}

export default function InquiriesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [closeTarget, setCloseTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data, loading, error, refetch } = useFetch(
    () =>
      inquiriesService.list({
        search: debouncedSearch || undefined,
        status: status || undefined,
        page,
      }),
    [debouncedSearch, status, page]
  );

  const { data: custData } = useFetch(() => customersService.list({ limit: 100 }), []);
  const { data: prodData } = useFetch(
    () => productsService.list({ isActive: 'true', limit: 100 }),
    []
  );

  const customers = custData?.items || [];
  const products = prodData?.items || [];

  const form = useForm(
    { customerId: '', productId: '', source: INQUIRY_SOURCES.WALK_IN, description: '' },
    validateInquiry
  );

  const openCreate = () => {
    form.reset({
      customerId: customers[0]?._id || '',
      productId: '',
      source: INQUIRY_SOURCES.WALK_IN,
      description: '',
    });
    setModalOpen(true);
  };

  const handleCreate = form.handleSubmit(async (values) => {
    await inquiriesService.create({
      customerId: values.customerId,
      productId: values.productId || null,
      source: values.source,
      description: values.description.trim(),
    });
    toast.success('Inquiry logged');
    setModalOpen(false);
    refetch();
  });

  const handleStatusUpdate = async (inquiry, nextStatus) => {
    setBusyId(inquiry._id);
    try {
      await inquiriesService.update(inquiry._id, { status: nextStatus });
      toast.success('Inquiry status updated');
      setCloseTarget(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Unable to update inquiry');
    } finally {
      setBusyId(null);
    }
  };

  const handleConvert = async (inquiry) => {
    setBusyId(inquiry._id);
    try {
      const draftSale = await inquiriesService.convert(inquiry._id);
      toast.success('Draft sale created from inquiry');
      navigate(`/app/sales/${draftSale._id}/edit`);
    } catch (err) {
      toast.error(err?.message || 'Unable to convert inquiry');
    } finally {
      setBusyId(null);
    }
  };

  const columns = [
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => row.customerId?.name || '—',
    },
    {
      key: 'product',
      label: 'Product',
      render: (row) => row.productId?.name || '—',
    },
    {
      key: 'description',
      label: 'Details',
      render: (row) => <span className="line-clamp-2 max-w-xs">{row.description}</span>,
    },
    {
      key: 'source',
      label: 'Source',
      render: (row) => SOURCE_LABELS[row.source] || row.source,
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
      render: (row) => {
        const isFinal =
          row.status === INQUIRY_STATUSES.CONVERTED ||
          row.status === INQUIRY_STATUSES.CLOSED;
        if (row.saleId) {
          return (
            <Link
              to={
                row.status === INQUIRY_STATUSES.CONVERTED
                  ? `/app/sales/${row.saleId}`
                  : `/app/sales/${row.saleId}/edit`
              }
            >
              <Button variant="secondary" size="sm">
                {row.status === INQUIRY_STATUSES.CONVERTED ? 'View sale' : 'Open draft'}
              </Button>
            </Link>
          );
        }
        if (isFinal) return <span className="text-[12px] text-neutral-500">Closed</span>;

        return (
          <div className="flex items-center justify-end gap-1.5">
            {row.status === INQUIRY_STATUSES.NEW && (
              <Button
                variant="secondary"
                size="sm"
                disabled={busyId === row._id}
                onClick={() => handleStatusUpdate(row, INQUIRY_STATUSES.IN_PROGRESS)}
              >
                Mark in progress
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              disabled={busyId === row._id}
              onClick={() => handleConvert(row)}
            >
              Convert to sale
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={busyId === row._id}
              onClick={() => setCloseTarget(row)}
            >
              Close
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Customer inquiries"
        subtitle="Track inquiries from calls, walk-ins, and WhatsApp through to sale"
        action={
          <Button onClick={openCreate} disabled={customers.length === 0}>
            <Plus className="h-4 w-4" />
            Log inquiry
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search inquiry description..."
        />
        <div className="w-full sm:w-44">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value={INQUIRY_STATUSES.NEW}>New</option>
            <option value={INQUIRY_STATUSES.IN_PROGRESS}>In progress</option>
            <option value={INQUIRY_STATUSES.CONVERTED}>Converted</option>
            <option value={INQUIRY_STATUSES.CLOSED}>Closed</option>
          </Select>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.items || []}
            loading={loading}
            emptyTitle="No inquiries yet"
            emptyDescription={
              customers.length === 0
                ? 'Register a customer first before logging an inquiry.'
                : 'Log a customer inquiry to track interest and convert it into a sale.'
            }
            emptyAction={
              customers.length > 0 && (
                <Button size="sm" onClick={openCreate}>
                  Log inquiry
                </Button>
              )
            }
          />
          <Pagination meta={data?.meta} onPageChange={setPage} />
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log customer inquiry">
        <form onSubmit={handleCreate} className="space-y-3" noValidate>
          {form.serverError && (
            <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2 text-[13px] text-danger-700">
              {form.serverError}
            </div>
          )}

          <FormField label="Customer" htmlFor="inq-customer" error={form.errors.customerId} required>
            <Select
              id="inq-customer"
              name="customerId"
              value={form.values.customerId}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.customerId)}
            >
              <option value="">Select customer</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Product (optional)" htmlFor="inq-product">
            <Select
              id="inq-product"
              name="productId"
              value={form.values.productId}
              onChange={form.handleChange}
            >
              <option value="">None specified</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} (Stock: {p.quantity})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Source" htmlFor="inq-source" required>
            <Select
              id="inq-source"
              name="source"
              value={form.values.source}
              onChange={form.handleChange}
            >
              <option value={INQUIRY_SOURCES.WALK_IN}>Walk-in</option>
              <option value={INQUIRY_SOURCES.PHONE}>Phone call</option>
              <option value={INQUIRY_SOURCES.WHATSAPP}>WhatsApp</option>
              <option value={INQUIRY_SOURCES.OTHER}>Other</option>
            </Select>
          </FormField>

          <FormField
            label="Inquiry details"
            htmlFor="inq-desc"
            error={form.errors.description}
            required
          >
            <Textarea
              id="inq-desc"
              name="description"
              value={form.values.description}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.description)}
              rows={3}
              placeholder="What the customer asked about..."
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting}>
              {form.submitting ? 'Saving...' : 'Log inquiry'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(closeTarget)}
        onClose={() => setCloseTarget(null)}
        onConfirm={() => handleStatusUpdate(closeTarget, INQUIRY_STATUSES.CLOSED)}
        loading={busyId === closeTarget?._id}
        title="Close inquiry"
        message="Close this inquiry without converting it to a sale? Closed inquiries cannot be reopened."
        confirmLabel="Close inquiry"
      />
    </div>
  );
}
