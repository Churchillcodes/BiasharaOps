import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import FormField from '../../components/common/FormField.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useForm } from '../../hooks/useForm.js';
import { platformService } from '../../services/platformService.js';
import { BUSINESS_STATUSES } from '../../constants/statuses.js';
import { formatDate } from '../../utils/format.js';

function validateAdmin(values) {
  const errors = {};
  if (!values.fullName.trim()) errors.fullName = 'Full name is required';
  if (!values.email.trim()) errors.email = 'Email is required';
  if (!values.password || values.password.length < 8) {
    errors.password = 'Temporary password must be at least 8 characters';
  }
  return errors;
}

export default function BusinessDetailPage() {
  const { id } = useParams();
  const { data: business, loading, error, refetch } = useFetch(
    () => platformService.getBusiness(id),
    [id]
  );

  const [confirmStatus, setConfirmStatus] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const adminForm = useForm(
    { fullName: '', email: '', password: '' },
    validateAdmin
  );

  const handleCreateAdmin = adminForm.handleSubmit(async (values) => {
    await platformService.createInitialAdmin(id, values);
    toast.success('Initial Business Administrator created');
    adminForm.reset({ fullName: '', email: '', password: '' });
    refetch();
  });

  const handleStatusConfirm = async () => {
    if (!confirmStatus) return;
    setUpdatingStatus(true);
    try {
      await platformService.updateStatus(id, confirmStatus);
      toast.success(
        confirmStatus === BUSINESS_STATUSES.ACTIVE
          ? 'Workspace activated'
          : 'Workspace suspended'
      );
      setConfirmStatus(null);
      refetch();
    } catch (err) {
      toast.error(err?.message || 'Unable to update workspace status');
    } finally {
      setUpdatingStatus(false);
    }
  };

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

  const hasAdmin = Boolean(business.initialAdmin);
  const isSuspended = business.status === BUSINESS_STATUSES.SUSPENDED;
  const isActive = business.status === BUSINESS_STATUSES.ACTIVE;

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumb={
          <Link to="/platform/businesses" className="text-primary-700 hover:underline">
            Businesses
          </Link>
        }
        title={business.name}
        subtitle={`${business.type} · Registered ${formatDate(business.createdAt)}`}
        action={
          <div className="flex items-center gap-2">
            <Badge status={business.status} />
            {!isActive && (
              <Button
                variant="primary"
                size="sm"
                disabled={!hasAdmin}
                title={
                  hasAdmin
                    ? 'Activate workspace'
                    : 'Create an initial Business Administrator first'
                }
                onClick={() => setConfirmStatus(BUSINESS_STATUSES.ACTIVE)}
              >
                Activate workspace
              </Button>
            )}
            {!isSuspended && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmStatus(BUSINESS_STATUSES.SUSPENDED)}
              >
                Suspend workspace
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2>Workspace profile</h2>
          <dl className="grid grid-cols-2 gap-y-2.5 text-[13px]">
            <dt className="text-neutral-600">Business name</dt>
            <dd className="font-medium text-neutral-900">{business.name}</dd>
            <dt className="text-neutral-600">Type</dt>
            <dd className="text-neutral-900">{business.type}</dd>
            <dt className="text-neutral-600">Email</dt>
            <dd className="text-neutral-900">{business.email}</dd>
            <dt className="text-neutral-600">Phone</dt>
            <dd className="text-neutral-900">{business.phone}</dd>
            <dt className="text-neutral-600">Status</dt>
            <dd>
              <Badge status={business.status} />
            </dd>
          </dl>
        </Card>

        <Card className="space-y-3">
          <h2>Business administrator</h2>
          {hasAdmin ? (
            <dl className="grid grid-cols-2 gap-y-2.5 text-[13px]">
              <dt className="text-neutral-600">Full name</dt>
              <dd className="font-medium text-neutral-900">{business.initialAdmin.fullName}</dd>
              <dt className="text-neutral-600">Email</dt>
              <dd className="text-neutral-900">{business.initialAdmin.email}</dd>
              <dt className="text-neutral-600">Account status</dt>
              <dd>
                <Badge status={business.initialAdmin.isActive ? 'active' : 'inactive'} />
              </dd>
            </dl>
          ) : (
            <form onSubmit={handleCreateAdmin} className="space-y-3" noValidate>
              <p className="text-[13px] text-neutral-600">
                Create the initial Business Administrator account before activating this workspace.
              </p>

              {adminForm.serverError && (
                <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2 text-[13px] text-danger-700">
                  {adminForm.serverError}
                </div>
              )}

              <FormField
                label="Full name"
                htmlFor="admin-name"
                error={adminForm.errors.fullName}
                required
              >
                <Input
                  id="admin-name"
                  name="fullName"
                  value={adminForm.values.fullName}
                  onChange={adminForm.handleChange}
                  hasError={Boolean(adminForm.errors.fullName)}
                />
              </FormField>

              <FormField
                label="Email"
                htmlFor="admin-email"
                error={adminForm.errors.email}
                required
              >
                <Input
                  id="admin-email"
                  name="email"
                  type="email"
                  value={adminForm.values.email}
                  onChange={adminForm.handleChange}
                  hasError={Boolean(adminForm.errors.email)}
                />
              </FormField>

              <FormField
                label="Temporary password"
                htmlFor="admin-password"
                error={adminForm.errors.password}
                hint="Minimum 8 characters. Share securely with the business owner."
                required
              >
                <Input
                  id="admin-password"
                  name="password"
                  type="password"
                  value={adminForm.values.password}
                  onChange={adminForm.handleChange}
                  hasError={Boolean(adminForm.errors.password)}
                />
              </FormField>

              <Button type="submit" disabled={adminForm.submitting}>
                {adminForm.submitting ? 'Creating...' : 'Create business administrator'}
              </Button>
            </form>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(confirmStatus)}
        onClose={() => setConfirmStatus(null)}
        onConfirm={handleStatusConfirm}
        loading={updatingStatus}
        variant={confirmStatus === BUSINESS_STATUSES.SUSPENDED ? 'danger' : 'primary'}
        title={
          confirmStatus === BUSINESS_STATUSES.ACTIVE
            ? 'Activate workspace'
            : 'Suspend workspace'
        }
        message={
          confirmStatus === BUSINESS_STATUSES.ACTIVE
            ? `Activate ${business.name} for daily business operations?`
            : `Suspend ${business.name}? Users will be blocked from signing in and active sessions will be rejected.`
        }
        confirmLabel={confirmStatus === BUSINESS_STATUSES.ACTIVE ? 'Activate' : 'Suspend'}
      />
    </div>
  );
}
