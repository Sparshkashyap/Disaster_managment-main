import { useState, useMemo, type ReactNode } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import type { Incident } from '@/types';
import { SeverityBadge } from '@/components/common/SeverityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { categoryConfig, severityOrder, statusFlow } from '@/utils/constants';
import { formatRelativeTime, formatDateTime, cn } from '@/utils';
import { Pagination } from '@/components/common/Pagination';
import { EmptyState } from '@/components/common/States';
import { Link } from 'react-router-dom';

type SortKey = 'reportedAt' | 'severity' | 'status' | 'title' | 'code';
type SortDir = 'asc' | 'desc';

interface Column {
  key: SortKey;
  label: string;
  sortable?: boolean;
}

const columns: Column[] = [
  { key: 'code', label: 'ID', sortable: true },
  { key: 'title', label: 'Incident', sortable: true },
  { key: 'severity', label: 'Severity', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'reportedAt', label: 'Reported', sortable: true },
];

interface Props {
  incidents: Incident[];
  pageSize?: number;
  emptyMessage?: string;
  detailLinkPrefix?: string;
  extraColumn?: { label: string; render: (inc: Incident) => ReactNode };
}

export function IncidentTable({
  incidents,
  pageSize = 8,
  emptyMessage = 'No incidents found.',
  detailLinkPrefix = '/map?incident=',
  extraColumn,
}: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('reportedAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    const result = [...incidents];
    result.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'severity') {
        cmp = severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity);
      } else if (sortKey === 'status') {
        cmp = statusFlow.indexOf(a.status) - statusFlow.indexOf(b.status);
      } else if (sortKey === 'reportedAt') {
        cmp = new Date(a.reportedAt).getTime() - new Date(b.reportedAt).getTime();
      } else {
        cmp = String(a[sortKey]).localeCompare(String(b[sortKey]));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [incidents, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
    setPage(1);
  };

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-slate-700/60">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700 bg-slate-850 text-left">
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3 font-medium text-slate-400">
                  {col.sortable ? (
                    <button
                      onClick={() => handleSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-slate-200"
                      aria-label={`Sort by ${col.label}`}
                    >
                      {col.label}
                      {sortKey === col.key ? (
                        sortDir === 'asc' ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )
                      ) : (
                        <ChevronsUpDown className="h-3.5 w-3.5 text-slate-600" />
                      )}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
              {extraColumn && (
                <th className="px-4 py-3 font-medium text-slate-400">{extraColumn.label}</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (extraColumn ? 1 : 0)}>
                  <EmptyState message={emptyMessage} />
                </td>
              </tr>
            ) : (
              pageItems.map((inc) => (
                <tr
                  key={inc.id}
                  className="border-b border-slate-800/50 transition-colors hover:bg-slate-800/30"
                >
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">
                    <Link
                      to={`${detailLinkPrefix}${inc.id}`}
                      className="hover:text-accent-400"
                    >
                      {inc.code}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`${detailLinkPrefix}${inc.id}`}
                      className="hover:text-accent-400"
                    >
                      <p className="font-medium text-slate-200">{inc.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {categoryConfig[inc.category].label} • {inc.location.label}
                      </p>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <SeverityBadge severity={inc.severity} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={inc.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400" title={formatDateTime(inc.reportedAt)}>
                    {formatRelativeTime(inc.reportedAt)}
                  </td>
                  {extraColumn && (
                    <td className="px-4 py-3">{extraColumn.render(inc)}</td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {sorted.length > pageSize && (
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
          className="mt-4"
        />
      )}
    </div>
  );
}
