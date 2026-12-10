import { Link } from 'react-router-dom';
import Card from '../ui/Card.jsx';

export default function StatCard({ label, value, helper, to }) {
  const content = (
    <Card className={to ? 'hover:border-primary-200 transition-colors' : ''}>
      <div className="text-[12px] font-medium text-neutral-600">{label}</div>
      <div className="mt-1.5 text-[22px] font-semibold text-neutral-900 tabular-nums">{value}</div>
      {helper && <div className="mt-1 text-[12px] text-neutral-500">{helper}</div>}
    </Card>
  );

  if (to) {
    return (
      <Link to={to} className="block">
        {content}
      </Link>
    );
  }
  return content;
}
