'use client';
import { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { RefreshCw } from 'lucide-react';
import { incidentApi } from '../../lib/api';
import { Incident, DashboardStats } from '../../types';
import { StatsCards } from '../../components/dashboard/StatsCards';
import { RecentAlerts } from '../../components/dashboard/RecentAlerts';
import { LiveAlertFeed } from '../../components/dashboard/LiveAlertFeed';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Spinner';
import { isToday } from 'date-fns';

const LiveMap = dynamic(() => import('../../components/map/LiveMap'), { ssr: false });

function computeStats(incidents: Incident[]): DashboardStats {
  return {
    totalIncidents: incidents.length,
    openIncidents: incidents.filter((i) => i.status === 'OPEN').length,
    sosToday: incidents.filter((i) => i.type === 'SOS' && isToday(new Date(i.createdAt))).length,
    resolvedToday: incidents.filter((i) => i.status === 'RESOLVED' && isToday(new Date(i.updatedAt))).length,
    criticalOpen: incidents.filter((i) => i.severity === 'CRITICAL' && i.status === 'OPEN').length,
    tamperAlerts: incidents.filter((i) => i.type === 'TAMPER').length,
  };
}

export default function DashboardPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const load = useCallback(async () => {
    try {
      const data = await incidentApi.list({ page: 1, limit: 100 });
      setIncidents(data.items ?? []);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('[Dashboard] load error', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const iv = setInterval(load, 30000);
    return () => clearInterval(iv);
  }, [load]);

  const stats = computeStats(incidents);
  const activeIncidents = incidents.filter((i) => i.status === 'OPEN' && i.latitude && i.longitude);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Overview</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Last updated {lastRefresh.toLocaleTimeString()}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={load} icon={<RefreshCw size={14} />}>
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <StatsCards stats={stats} loading={loading} />

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Recent + Map */}
        <div className="xl:col-span-2 space-y-6">
          <RecentAlerts incidents={incidents} />

          <Card noPad className="overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800">
              <CardHeader title="Active Incidents Map" subtitle={`${activeIncidents.length} active locations`} />
            </div>
            <div style={{ height: 320 }}>
              {loading ? (
                <div className="h-full flex items-center justify-center"><PageLoader /></div>
              ) : (
                <LiveMap incidents={activeIncidents} height="320px" />
              )}
            </div>
          </Card>
        </div>

        {/* Right: Live Feed */}
        <div className="xl:col-span-1" style={{ height: 'fit-content', maxHeight: 700 }}>
          <LiveAlertFeed />
        </div>
      </div>
    </div>
  );
}
