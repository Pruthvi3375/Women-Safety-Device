'use client';
import { useState } from 'react';
import { format } from 'date-fns';
import { Bell, BellOff, Trash2, Filter } from 'lucide-react';
import { useAlertsStore } from '../../../store/alerts.store';
import { TypeBadge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { IncidentType } from '../../../types';
import clsx from 'clsx';

const FILTERS: { label: string; value: IncidentType | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'SOS', value: 'SOS' },
  { label: 'Tamper', value: 'TAMPER' },
  { label: 'Route Deviation', value: 'ROUTE_DEVIATION' },
  { label: 'Nearby', value: 'NEARBY_BROADCAST' },
];

export default function AlertsPage() {
  const { alerts, unreadCount, markAllRead, clearAlerts, markRead, isConnected } = useAlertsStore();
  const [activeFilter, setActiveFilter] = useState<IncidentType | 'ALL'>('ALL');

  const filtered = activeFilter === 'ALL' ? alerts : alerts.filter((a) => a.type === activeFilter);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-100">Alert Monitor</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={clsx('w-2 h-2 rounded-full', isConnected ? 'bg-emerald-400 animate-ping-slow' : 'bg-slate-500')} />
              <p className="text-sm text-slate-400">
                {isConnected ? 'Live' : 'Disconnected'} · {alerts.length} total · {unreadCount} unread
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" icon={<BellOff size={14} />} onClick={markAllRead}>
              Mark all read
            </Button>
          )}
          {alerts.length > 0 && (
            <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} onClick={clearAlerts}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setActiveFilter(f.value)}
            className={clsx('px-4 py-2 rounded-xl text-sm font-semibold transition-all border', activeFilter === f.value
              ? 'bg-rose-500 text-white border-rose-400'
              : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600 hover:text-slate-100'
            )}
          >
            {f.label}
            {f.value !== 'ALL' && (
              <span className="ml-1.5 text-xs opacity-70">
                {alerts.filter((a) => a.type === f.value).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Alert feed */}
      <Card noPad>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Bell className="w-12 h-12 text-slate-700 mb-4" />
            <p className="text-slate-400 font-medium">No alerts to display</p>
            <p className="text-slate-600 text-sm mt-1">
              {isConnected ? 'Monitoring live — alerts will appear here' : 'Connect to the backend to receive alerts'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {filtered.map((alert) => (
              <div
                key={alert.id}
                onClick={() => markRead(alert.id)}
                className={clsx('flex items-start gap-4 px-5 py-4 cursor-pointer hover:bg-slate-800/30 transition-colors', !alert.read && 'bg-slate-800/20')}
              >
                {!alert.read && <span className="w-2 h-2 bg-rose-500 rounded-full mt-2 flex-shrink-0" />}
                {alert.read && <span className="w-2 h-2 flex-shrink-0" />}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <TypeBadge type={alert.type} />
                    {!alert.read && <span className="text-xs font-bold text-rose-400">NEW</span>}
                  </div>
                  <p className="text-sm font-semibold text-slate-100">{alert.fullName ?? 'Unknown user'}</p>
                  {alert.message && <p className="text-sm text-slate-400 mt-0.5">{alert.message}</p>}
                  {alert.latitude && (
                    <p className="text-xs text-slate-500 font-mono mt-1">
                      {alert.latitude.toFixed(5)}, {alert.longitude?.toFixed(5)}
                    </p>
                  )}
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-slate-500">{format(new Date(alert.receivedAt), 'HH:mm:ss')}</p>
                  <p className="text-xs text-slate-600">{format(new Date(alert.receivedAt), 'dd MMM')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
