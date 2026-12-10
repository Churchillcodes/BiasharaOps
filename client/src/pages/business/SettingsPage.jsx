import { useEffect } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import FormField from '../../components/common/FormField.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useForm } from '../../hooks/useForm.js';
import { settingsService } from '../../services/settingsService.js';

function validateSettings(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Business name is required';
  if (!values.type.trim()) errors.type = 'Business type is required';
  if (!values.email.trim()) errors.email = 'Email is required';
  if (!values.phone.trim()) errors.phone = 'Phone number is required';
  return errors;
}

export default function SettingsPage() {
  const { setUser } = useAuth();
  const { data, loading, error, refetch } = useFetch(() => settingsService.get(), []);

  const form = useForm({ name: '', type: '', email: '', phone: '' }, validateSettings);

  useEffect(() => {
    if (data) {
      form.reset({
        name: data.name || '',
        type: data.type || '',
        email: data.email || '',
        phone: data.phone || '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const onSubmit = form.handleSubmit(async (values) => {
    const updated = await settingsService.update(values);
    setUser((prev) =>
      prev
        ? {
            ...prev,
            business: prev.business
              ? { ...prev.business, name: updated.name, type: updated.type }
              : prev.business,
          }
        : prev
    );
    toast.success('Business profile updated');
    refetch();
  });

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

  return (
    <div className="space-y-5">
      <PageHeader
        title="Business settings"
        subtitle="Update your business workspace profile"
      />

      <Card className="max-w-xl">
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {form.serverError && (
            <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2 text-[13px] text-danger-700">
              {form.serverError}
            </div>
          )}

          <FormField label="Business name" htmlFor="set-name" error={form.errors.name} required>
            <Input
              id="set-name"
              name="name"
              value={form.values.name}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.name)}
            />
          </FormField>

          <FormField label="Business type" htmlFor="set-type" error={form.errors.type} required>
            <Input
              id="set-type"
              name="type"
              value={form.values.type}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.type)}
            />
          </FormField>

          <FormField label="Contact email" htmlFor="set-email" error={form.errors.email} required>
            <Input
              id="set-email"
              name="email"
              type="email"
              value={form.values.email}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.email)}
            />
          </FormField>

          <FormField label="Phone number" htmlFor="set-phone" error={form.errors.phone} required>
            <Input
              id="set-phone"
              name="phone"
              value={form.values.phone}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.phone)}
            />
          </FormField>

          <div className="pt-2">
            <Button type="submit" disabled={form.submitting}>
              {form.submitting ? 'Saving...' : 'Save settings'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
