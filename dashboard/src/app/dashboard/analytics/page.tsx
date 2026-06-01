'use client';
import { useEffect, useState } from 'react';
import { incidentApi } from '../../../lib/api';
import { Incident } from '../../../types';
import { IncidentTrendChart } from '../../../components/analytics/IncidentTrendChart';
import { IncidentTypePie } from '../../../components/analytics/IncidentTypePie';
import { SeverityBarChart } from '../../../components/analytics/SeverityBarChart';
import { Card, CardHeader } from '../../../components/ui/Card';
import { PageLoader } from '../../../components/ui/Spinner';
import { isToday, isThisWeek, isThisMonth } from 'date-fns';

function StatBubble({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="text-center">
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-slate-400 mt-1">{label}</p>
    </div>
  );
}

export default function AnalyticsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<7 | 14 | 30>(14);

  useEffect(() => {
    incidentApi.list({ page: 1, limit: 500 }).then((d) => setIncidents(d.items ?? [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const sosIncidents = incidents.filter((i) => i.type === 'SOS');
  const openIncidents = incidents.filter((i) => i.status === 'OPEN');
  const resolvedIncidents = incidents.filter((i) => i.status === 'RESOLVED');
  const todayCount = incidents.filter((i) => isToday(new Date(i.createdAt))).length;
  const weekCount = incidents.filter((i) => isThisWeek(new Date(i.createdAt))).length;
  const monthCount = incidents.filter((i) => isThisMonth(new Date(i.createdAt))).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100">Analytics</h2>
        <p className="text-sm text-slate-400">Incident trends and statistics</p>
      </div>

      {/* Summary Bubbles */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { value: incidents.length, label: 'Total Incidents', color: 'text-slate-100' },
          { value: sosIncidents.length, label: 'SOS Events', color: 'text-rose-400' },
          { value: openIncidents.length, label: 'Currently Open', color: 'text-amber-400' },
          { value: resolvedIncidents.length, label: 'Resolved', color: 'text-emerald-400' },
          { value: todayCount, label: 'Today', color: 'text-blue-400' },
          { value: weekCount, label: 'This Week', color: 'text-violet-400' },
        ].map((s) => (
          <Card key={s.label} className="text-center">
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-5">
            <CardHeader title="Incident Trend" subtitle="Events over time" />
            <div className="flex gap-1">
              {([7, 14, 30] as const).map((d) => (
                <button key={d} onClick={() => setRange(d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${range === d ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-100'}`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
          <IncidentTrendChart incidents={incidents} days={range} />
        </Card>

        <Card>
          <CardHeader title="By Type" subtitle="Distribution of incident types" />
          <IncidentTypePie incidents={incidents} />
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="By Severity" subtitle="Severity breakdown" />
          <SeverityBarChart incidents={incidents} />
        </Card>

        <Card>
          <CardHeader title="Resolution Rate" subtitle="Status distribution" />
          <div className="space-y-4 mt-2">
            {(['OPEN', 'ACKNOWLEDGED', 'RESOLVED', 'CANCELLED'] as const).map((s) => {
              const count = incidents.filter((i) => i.status === s).length;
              const pct = incidents.length ? (count / incidents.length) * 100 : 0;
              const colors: Record<string, string> = { OPEN: 'bg-red-500', ACKNOWLEDGED: 'bg-amber-500', RESOLVED: 'bg-emerald-500', CANCELLED: 'bg-slate-500' };
              return (
                <div key={s}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-slate-300 font-medium">{s}</span>
                    <span className="text-slate-400">{count} ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${colors[s]}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
