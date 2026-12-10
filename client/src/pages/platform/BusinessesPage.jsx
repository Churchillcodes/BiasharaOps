import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useForm } from '../../hooks/useForm.js';
import { platformService } from '../../services/platformService.js';
import { BUSINESS_STATUSES } from '../../constants/statuses.js';
import { formatDate } from '../../utils/format.js';

function validateBusiness(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Business name is required';
  if (!values.type.trim()) errors.type = 'Business type is required';
  if (!values.email.trim()) errors.email = 'Contact email is required';
  if (!values.phone.trim()) errors.phone = 'Phone number is required';
  return errors;
}

export default function BusinessesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const { data, loading, error, refetch } = useFetch(
    () =>
      platformService.listBusinesses({
        search: debouncedSearch || undefined,
        status: status || undefined,
        page,
      }),
    [debouncedSearch, status, page]
  );

  const form = useForm(
    { name: '', type: '', email: '', phone: '' },
    validateBusiness
  );

  const handleOpenCreate = () => {
    form.reset({ name: '', type: '', email: '', phone: '' });
    setModalOpen(true);
  };

  const handleCreate = form.handleSubmit(async (values) => {
    const created = await platformService.createBusiness(values);
    toast.success('Business workspace registered');
    setModalOpen(false);
    navigate(`/platform/businesses/${created._id}`);
  });

  const columns = [
    { key: 'name', label: 'Business name' },
    { key: 'type', label: 'Type' },
    { key: 'email', label: 'Contact email' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge status={row.status} />,
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row) => formatDate(row.createdAt),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Businesses"
        subtitle="Register and manage client workspaces"
        action={
          <Button onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            Register business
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
          placeholder="Search name, type, or email..."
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
            <option value={BUSINESS_STATUSES.ONBOARDING}>Onboarding</option>
            <option value={BUSINESS_STATUSES.ACTIVE}>Active</option>
            <option value={BUSINESS_STATUSES.SUSPENDED}>Suspended</option>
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
            emptyTitle="No businesses match your filters"
            emptyDescription="Register a new client business workspace to start onboarding."
            emptyAction={
              <Button size="sm" onClick={handleOpenCreate}>
                Register business
              </Button>
            }
            onRowClick={(row) => navigate(`/platform/businesses/${row._id}`)}
          />
          <Pagination meta={data?.meta} onPageChange={setPage} />
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register business">
        <form onSubmit={handleCreate} className="space-y-4" noValidate>
          {form.serverError && (
            <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2 text-[13px] text-danger-700">
              {form.serverError}
            </div>
          )}

          <FormField label="Business name" htmlFor="biz-name" error={form.errors.name} required>
            <Input
              id="biz-name"
              name="name"
              value={form.values.name}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.name)}
              placeholder="e.g. Nakuru Timber & Hardware"
            />
          </FormField>

          <FormField label="Business type" htmlFor="biz-type" error={form.errors.type} required>
            <Input
              id="biz-type"
              name="type"
              value={form.values.type}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.type)}
              placeholder="e.g. Hardware & Building Supplies"
            />
          </FormField>

          <FormField label="Contact email" htmlFor="biz-email" error={form.errors.email} required>
            <Input
              id="biz-email"
              name="email"
              type="email"
              value={form.values.email}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.email)}
              placeholder="owner@business.co.ke"
            />
          </FormField>

          <FormField label="Phone number" htmlFor="biz-phone" error={form.errors.phone} required>
            <Input
              id="biz-phone"
              name="phone"
              value={form.values.phone}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.phone)}
              placeholder="0712 345 678"
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting}>
              {form.submitting ? 'Registering...' : 'Register business'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
