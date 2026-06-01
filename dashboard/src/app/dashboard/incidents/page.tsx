'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { ChevronRight, RefreshCw } from 'lucide-react';
import { incidentApi } from '../../../lib/api';
import { Incident } from '../../../types';
import { IncidentFilters } from '../../../components/incidents/IncidentFilters';
import { StatusBadge, TypeBadge, SeverityBadge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { PageLoader } from '../../../components/ui/Spinner';

const PAGE_SIZE = 20;

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');

  const load = useCallback(async (p = page) => {
    setLoading(true);
    try {
      const data = await incidentApi.list({
        page: p,
        limit: PAGE_SIZE,
        ...(status && { status }),
        ...(type && { type }),
      });
      setIncidents(data.items ?? []);
      setTotal(data.total ?? 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, status, type]);

  useEffect(() => { load(1); setPage(1); }, [status, type]);
  useEffect(() => { load(page); }, [page]);

  const filtered = search
    ? incidents.filter((i) =>
        (i.user?.fullName ?? '').toLowerCase().includes(search.toLowerCase()) ||
        (i.message ?? '').toLowerCase().includes(search.toLowerCase())
      )
    : incidents;

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Incidents</h2>
          <p className="text-sm text-slate-400">{total} total incidents</p>
        </div>
        <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => load(page)}>
          Refresh
        </Button>
      </div>

      <IncidentFilters
        search={search} onSearch={setSearch}
        status={status} onStatus={setStatus}
        type={type} onType={setType}
        onReset={() => { setSearch(''); setStatus(''); setType(''); }}
      />

      <Card noPad>
        {loading ? (
          <PageLoader />
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">No incidents found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-left">
                  {['Type', 'User', 'Severity', 'Status', 'Location', 'Time', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3"><TypeBadge type={inc.type} /></td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-100">{inc.user?.fullName ?? '—'}</p>
                      <p className="text-xs text-slate-500">{inc.user?.email ?? ''}</p>
                    </td>
                    <td className="px-4 py-3"><SeverityBadge severity={inc.severity} /></td>
                    <td className="px-4 py-3"><StatusBadge status={inc.status} /></td>
                    <td className="px-4 py-3 text-slate-400 text-xs font-mono">
                      {inc.latitude ? `${inc.latitude.toFixed(3)}, ${inc.longitude?.toFixed(3)}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                      {formatDistanceToNow(new Date(inc.createdAt), { addSuffix: true })}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/incidents/${inc.id}`} className="text-rose-400 hover:text-rose-300 flex items-center gap-1 text-xs font-semibold">
                        View <ChevronRight size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800">
            <p className="text-xs text-slate-400">Page {page} of {totalPages} · {total} total</p>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <Button variant="secondary" size="sm" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
