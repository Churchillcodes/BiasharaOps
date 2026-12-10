import { useState } from 'react';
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
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useForm } from '../../hooks/useForm.js';
import { usersService } from '../../services/usersService.js';
import { formatDate } from '../../utils/format.js';

function validateStaff(values) {
  const errors = {};
  if (!values.fullName.trim()) errors.fullName = 'Full name is required';
  if (!values.email.trim()) errors.email = 'Email is required';
  if (!values.password || values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  }
  return errors;
}

export default function StaffPage() {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [toggleTarget, setToggleTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const { data, loading, error, refetch } = useFetch(
    () => usersService.list({ search: debouncedSearch || undefined, page }),
    [debouncedSearch, page]
  );

  const form = useForm({ fullName: '', email: '', password: '' }, validateStaff);

  const handleOpenCreate = () => {
    form.reset({ fullName: '', email: '', password: '' });
    setModalOpen(true);
  };

  const handleCreate = form.handleSubmit(async (values) => {
    await usersService.create(values);
    toast.success('Staff account created');
    setModalOpen(false);
    refetch();
  });

  const handleConfirmToggle = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      await usersService.updateStatus(toggleTarget._id, !toggleTarget.isActive);
      toast.success(toggleTarget.isActive ? 'User deactivated' : 'User activated');
      setToggleTarget(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Unable to update user status');
    } finally {
      setToggling(false);
    }
  };

  const columns = [
    { key: 'fullName', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (row.role === 'business_admin' ? 'Business Admin' : 'Staff'),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => <Badge status={row.isActive ? 'active' : 'inactive'} />,
    },
    {
      key: 'createdAt',
      label: 'Added',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => {
        const isSelf = row._id === currentUser?.id;
        return (
          <Button
            variant="secondary"
            size="sm"
            disabled={isSelf}
            onClick={() => setToggleTarget(row)}
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Staff management"
        subtitle="Create and manage staff accounts in your business workspace"
        action={
          <Button onClick={handleOpenCreate}>
            <Plus className="h-4 w-4" />
            Add staff
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        placeholder="Search by name or email..."
      />

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.items || []}
            loading={loading}
            emptyTitle="No staff accounts yet"
            emptyDescription="Add a staff member so they can record customers, inquiries, and sales."
            emptyAction={
              <Button size="sm" onClick={handleOpenCreate}>
                Add staff
              </Button>
            }
          />
          <Pagination meta={data?.meta} onPageChange={setPage} />
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add staff account">
        <form onSubmit={handleCreate} className="space-y-4" noValidate>
          {form.serverError && (
            <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2 text-[13px] text-danger-700">
              {form.serverError}
            </div>
          )}

          <FormField label="Full name" htmlFor="staff-name" error={form.errors.fullName} required>
            <Input
              id="staff-name"
              name="fullName"
              value={form.values.fullName}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.fullName)}
            />
          </FormField>

          <FormField label="Email" htmlFor="staff-email" error={form.errors.email} required>
            <Input
              id="staff-email"
              name="email"
              type="email"
              value={form.values.email}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.email)}
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="staff-password"
            error={form.errors.password}
            hint="Minimum 8 characters"
            required
          >
            <Input
              id="staff-password"
              name="password"
              type="password"
              value={form.values.password}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.password)}
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting}>
              {form.submitting ? 'Creating...' : 'Create staff'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleConfirmToggle}
        loading={toggling}
        variant={toggleTarget?.isActive ? 'danger' : 'primary'}
        title={toggleTarget?.isActive ? 'Deactivate user' : 'Activate user'}
        message={
          toggleTarget?.isActive
            ? `Deactivate ${toggleTarget?.fullName}? They will no longer be able to sign in.`
            : `Reactivate ${toggleTarget?.fullName}?`
        }
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
      />
    </div>
  );
}
