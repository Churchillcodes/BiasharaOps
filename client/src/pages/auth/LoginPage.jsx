import { Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../../layout/AuthLayout.jsx';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import FormField from '../../components/common/FormField.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useForm } from '../../hooks/useForm.js';
import { ACCOUNT_TYPES } from '../../constants/roles.js';

function validateLogin(values) {
  const errors = {};
  if (!values.email.trim()) errors.email = 'Email is required';
  if (!values.password) errors.password = 'Password is required';
  return errors;
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const form = useForm({ email: '', password: '' }, validateLogin);

  if (user) {
    return (
      <Navigate
        to={user.accountType === ACCOUNT_TYPES.PLATFORM ? '/platform' : '/app'}
        replace
      />
    );
  }

  const onSubmit = form.handleSubmit(async (values) => {
    const signedInUser = await login({
      email: values.email.trim(),
      password: values.password,
    });
    navigate(
      signedInUser.accountType === ACCOUNT_TYPES.PLATFORM ? '/platform' : '/app',
      { replace: true }
    );
  });

  return (
    <AuthLayout>
      <div className="mb-5 text-center">
        <h1 className="text-[22px] font-semibold text-neutral-900">BiasharaOps</h1>
        <p className="mt-1 text-[13px] text-neutral-600">Sign in to your workspace</p>
      </div>

      <Card className="p-6">
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {form.serverError && (
            <div className="rounded border border-danger-600/30 bg-danger-50 px-3 py-2 text-[13px] text-danger-700">
              {form.serverError}
            </div>
          )}

          <FormField label="Email address" htmlFor="login-email" error={form.errors.email} required>
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.values.email}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.email)}
              placeholder="name@business.co.ke"
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="login-password"
            error={form.errors.password}
            required
          >
            <Input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.values.password}
              onChange={form.handleChange}
              hasError={Boolean(form.errors.password)}
            />
          </FormField>

          <Button type="submit" disabled={form.submitting} className="w-full">
            {form.submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
      </Card>
    </AuthLayout>
  );
}
