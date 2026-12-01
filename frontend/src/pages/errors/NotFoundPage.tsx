import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-800 text-slate-400">
        <Compass className="h-8 w-8" />
      </div>
      <div>
        <h1 className="text-3xl font-bold text-slate-100">404</h1>
        <h2 className="mt-1 text-lg font-semibold text-slate-300">Page not found</h2>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          The page you're looking for doesn't exist or has been moved.
        </p>
      </div>
      <Link
        to="/"
        className="rounded-lg bg-accent-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-500"
      >
        Go to home
      </Link>
    </div>
  );
}
