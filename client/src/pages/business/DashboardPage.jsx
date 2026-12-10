import PageHeader from '../../components/common/PageHeader.jsx';
import Card from '../../components/ui/Card.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-4">
      <PageHeader
        title="Business dashboard"
        subtitle={user?.business?.name || 'Operations overview'}
      />
      <Card>
        <p className="text-neutral-600">
          Operational metrics will appear once business modules are connected.
        </p>
      </Card>
    </div>
  );
}
