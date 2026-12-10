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
import Input from '../../components/ui/Input.jsx';
import Textarea from '../../components/ui/Textarea.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useForm } from '../../hooks/useForm.js';
import { customersService } from '../../services/customersService.js';
import { formatDate } from '../../utils/format.js';

const EMPTY_FORM = { name: '', phone: '', email: '', address: '', notes: '' };

function validateCustomer(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Customer name is required';
  if (!values.phone.trim()) errors.phone = 'Phone number is required';
  return errors;
}

export default function CustomersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data, loading, error, refetch } = useFetch(
    () => customersService.list({ search: debouncedSearch || undefined, page }),
    [debouncedSearch, page]
  );

  const form = useForm(EMPTY_FORM, validateCustomer);

  const openCreate = () => {
    setEditing(null);
    form.reset(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (customer, e) => {
    e.stopPropagation();
    setEditing(customer);
    form.reset({
      name: customer.name || '',
      phone: customer.phone || '',
      email: customer.email || '',
      address: customer.address || '',
      notes: customer.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = form.handleSubmit(async (values) => {
    if (editing) {
      await customersService.update(editing._id, values);
      toast.success('Customer updated');
    } else {
      await customersService.create(values);
      toast.success('Customer added');
    }
    setModalOpen(false);
    refetch();
  });

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email', render: (row) => row.email || '—' },
    { key: 'createdAt', label: 'Added', render: (row) => formatDate(row.createdAt) },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (row) => (
        <Button variant="secondary" size="sm" onClick={(e) => openEdit(row, e)}>
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Customers"
        subtitle="Register and search customer profiles"
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add customer
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        placeholder="Search name, phone, or email..."
      />

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.items || []}
            loading={loading}
            emptyTitle="No customers yet"
            emptyDescription="Add your first customer to start recording inquiries and sales."
            emptyAction={
              <Button size="sm" onClick={openCreate}>
                Add customer
              </Button>
            }
            onRowClick={(row) => navigate(`/app/customers/${row._id}`)}
          />
          <Pagination meta={data?.meta} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit customer' : 'Add customer'}
      >
        <form onSubmit={handleSave} className="space-y-3" noValidate>
          {form.serverError && (
            <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2 text-[13px] text-danger-700">
              {form.serverError}
            </div>
          )}

          <FormField label="Full name" htmlFor="cust-name" error={form.errors.name} required>
            <Input
              id="cust-name"
              name="name"
              value={form.values.name}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.name)}
              placeholder="e.g. Peter Kamau"
            />
          </FormField>

          <FormField label="Phone" htmlFor="cust-phone" error={form.errors.phone} required>
            <Input
              id="cust-phone"
              name="phone"
              value={form.values.phone}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.phone)}
              placeholder="0712 345 678"
            />
          </FormField>

          <FormField label="Email" htmlFor="cust-email" error={form.errors.email}>
            <Input
              id="cust-email"
              name="email"
              type="email"
              value={form.values.email}
              onChange={form.handleChange}
              placeholder="Optional"
            />
          </FormField>

          <FormField label="Address" htmlFor="cust-address">
            <Input
              id="cust-address"
              name="address"
              value={form.values.address}
              onChange={form.handleChange}
              placeholder="Town or street"
            />
          </FormField>

          <FormField label="Notes" htmlFor="cust-notes">
            <Textarea
              id="cust-notes"
              name="notes"
              value={form.values.notes}
              onChange={form.handleChange}
              rows={2}
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.submitting}>
              {form.submitting ? 'Saving...' : editing ? 'Save changes' : 'Add customer'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
