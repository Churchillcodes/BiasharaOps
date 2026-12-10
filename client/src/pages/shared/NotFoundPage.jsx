import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6">
      <div className="max-w-md rounded-md border border-neutral-200 bg-neutral-0 p-6 text-center space-y-3">
        <h1>Page not found</h1>
        <p className="text-[13px] text-neutral-600">
          The page you requested does not exist or has been moved.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button variant="secondary" size="sm">
              Go home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
