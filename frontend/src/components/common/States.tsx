import type { ReactNode } from 'react';
import { Inbox, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

interface EmptyProps {
  title?: string;
  message?: string;
  icon?: ReactNode;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({
  title = 'Nothing here yet',
  message = 'There are no items to display.',
  icon,
  action,
}: EmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-800 text-slate-500">
        {icon ?? <Inbox className="h-7 w-7" />}
      </div>
      <div>
        <p className="font-medium text-slate-300">{title}</p>
        <p className="mt-1 text-sm text-slate-500">{message}</p>
      </div>
      {action && (
        <Button size="sm" variant="outline" leftIcon={<RefreshCw className="h-4 w-4" />} onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}

interface ErrorProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'Something went wrong.', onRetry }: ErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-critical/15 text-critical">
        <AlertCircle className="h-7 w-7" />
      </div>
      <div>
        <p className="font-medium text-slate-200">Failed to load</p>
        <p className="mt-1 text-sm text-slate-400">{message}</p>
      </div>
      {onRetry && (
        <Button size="sm" variant="outline" leftIcon={<RefreshCw className="h-4 w-4" />} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
