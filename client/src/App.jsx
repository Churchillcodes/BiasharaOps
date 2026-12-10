import { useEffect, useState } from 'react';
import axios from 'axios';

export default function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .get('/api/v1/health')
      .then((res) => setHealth(res.data.data))
      .catch(() => setError('API unreachable'));
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-neutral-0 border border-neutral-200 rounded-md p-6 space-y-3">
        <h1>BiasharaOps</h1>
        <p className="text-neutral-600">
          Modular Business Operations Management System — Foundation ready.
        </p>
        {health && (
          <div className="text-[13px] bg-success-50 text-success-700 border border-neutral-200 rounded px-3 py-2">
            API status: {health.status} · Database: {health.database}
          </div>
        )}
        {error && (
          <div className="text-[13px] bg-warning-50 text-warning-700 border border-neutral-200 rounded px-3 py-2">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
