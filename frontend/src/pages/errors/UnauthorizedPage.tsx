import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-critical/15 text-critical">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <div>
        <h1 className="text-3xl font-bold text-slate-100">403</h1>
        <h2 className="mt-1 text-lg font-semibold text-slate-300">Access denied</h2>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          You don't have permission to view this page. If you think this is a mistake, contact
          your administrator or sign in with a different account.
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
