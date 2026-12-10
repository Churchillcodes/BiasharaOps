import Button from '../ui/Button.jsx';

export default function ErrorState({ message = 'Unable to load data.', onRetry }) {
  return (
    <div className="rounded-md border border-neutral-200 bg-neutral-0 px-6 py-8 text-center">
      <p className="font-medium text-danger-700">{message}</p>
      {onRetry && (
        <div className="mt-3">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </div>
      )}
    </div>
  );
}
