import { useMemo, useState } from 'react';
import { Users, ShieldCheck, Search, UserCheck, UserX } from 'lucide-react';
import type { User } from '@/types';
import { useUI } from '@/context/UIContext';
import { useFetch } from '@/hooks/useFetch';
import { mockUsers } from '@/data/users';
import { Card, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { ConfirmationModal } from '@/components/common/ConfirmationModal';
import { EmptyState, ErrorState } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingState';
import { formatRelativeTime, cn } from '@/utils';

const roleBadge: Record<string, string> = {
  citizen: 'bg-low/15 text-low border-low/40',
  responder: 'bg-accent-500/15 text-accent-300 border-accent-500/40',
  admin: 'bg-medium/15 text-medium border-medium/40',
};

export default function AdminUsersPage() {
  const { toast } = useUI();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [confirmDeactivate, setConfirmDeactivate] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);

  // mockUsers is a static import; simulate activate/deactivate in local state
  const filtered = useMemo(() => {
    let result = [...users];
    if (roleFilter !== 'all') result = result.filter((u) => u.role === roleFilter);
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(s) ||
          u.email.toLowerCase().includes(s) ||
          (u.agency?.toLowerCase().includes(s) ?? false)
      );
    }
    return result;
  }, [users, search, roleFilter]);

  const pendingResponders = users.filter((u) => u.role === 'responder' && u.approved === false);

  const handleApprove = async (u: User) => {
    setBusy(true);
    try {
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, approved: true } : x)));
      toast({ title: `${u.name} approved`, type: 'success' });
    } finally {
      setBusy(false);
    }
  };

  const handleDeactivate = async () => {
    if (!confirmDeactivate) return;
    setBusy(true);
    try {
      setUsers((prev) => prev.filter((x) => x.id !== confirmDeactivate.id));
      toast({
        title: `${confirmDeactivate.name} deactivated`,
        message: 'In production this would suspend the account, not delete it.',
        type: 'success',
      });
      setConfirmDeactivate(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Users & Responders</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage platform accounts, approve responder registrations (demo data).
        </p>
      </div>

      {/* Pending responder approvals */}
      {pendingResponders.length > 0 && (
        <Card className="border-warning/40 bg-warning/5">
          <CardHeader
            title="Pending responder approvals"
            subtitle={`${pendingResponders.length} account(s) awaiting approval`}
            icon={<ShieldCheck className="h-5 w-5 text-warning" />}
          />
          <div className="mt-4 space-y-2">
            {pendingResponders.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-slate-900/50 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-200">{u.name}</p>
                  <p className="text-xs text-slate-400">
                    {u.agency} — {u.specialization} • {u.email}
                  </p>
                </div>
                <Button size="sm" loading={busy} onClick={() => handleApprove(u)} leftIcon={<UserCheck className="h-4 w-4" />}>
                  Approve
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Search & filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, agency…"
            className="w-full rounded-lg border border-slate-700 bg-slate-900/60 py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
            aria-label="Search users"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'citizen', 'responder', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors',
                roleFilter === r
                  ? 'bg-accent-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Users table */}
      {false ? (
        <TableSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState title="No users found" message="Try a different search or filter." icon={<Users className="h-7 w-7" />} />
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-700/60">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700 bg-slate-850 text-left">
                <th className="px-4 py-3 font-medium text-slate-400">User</th>
                <th className="px-4 py-3 font-medium text-slate-400">Role</th>
                <th className="px-4 py-3 font-medium text-slate-400">Agency</th>
                <th className="px-4 py-3 font-medium text-slate-400">Joined</th>
                <th className="px-4 py-3 font-medium text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((u) => (
                <tr key={u.id} className="transition-colors hover:bg-slate-800/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-600 text-xs font-semibold text-white">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-200">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize',
                        roleBadge[u.role]
                      )}
                    >
                      {u.role}
                      {u.role === 'responder' && u.approved === false && ' (pending)'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">{u.agency ?? '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">{formatRelativeTime(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    {u.role === 'responder' && u.approved === false ? (
                      <Button size="sm" variant="outline" onClick={() => handleApprove(u)} loading={busy}>
                        Approve
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<UserX className="h-3.5 w-3.5" />}
                        onClick={() => setConfirmDeactivate(u)}
                      >
                        Deactivate
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmationModal
        open={!!confirmDeactivate}
        title="Deactivate this user?"
        message={`${confirmDeactivate?.name} will lose access to the platform. This is a demo action — no real account is affected.`}
        confirmLabel="Deactivate"
        onCancel={() => setConfirmDeactivate(null)}
        onConfirm={handleDeactivate}
      />
    </div>
  );
}
