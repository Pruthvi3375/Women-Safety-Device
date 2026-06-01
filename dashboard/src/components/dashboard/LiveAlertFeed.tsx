'use client';
import { formatDistanceToNow } from 'date-fns';
import { Shield, Wifi } from 'lucide-react';
import { useAlertsStore } from '../../store/alerts.store';
import { TypeBadge } from '../ui/Badge';
import { Card, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';

export function LiveAlertFeed() {
  const { alerts, unreadCount, markAllRead, isConnected } = useAlertsStore();

  return (
    <Card noPad className="flex flex-col h-full">
      <div className="px-5 pt-5 pb-4 border-b border-slate-800 flex-shrink-0">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-100">Live Feed</h3>
              <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${isConnected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-ping-slow' : 'bg-slate-500'}`} />
                {isConnected ? 'Connected' : 'Offline'}
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{alerts.length} events • {unreadCount} unread</p>
          </div>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllRead}>Mark all read</Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center px-4">
            <Shield className="w-10 h-10 text-slate-700 mb-3" />
            <p className="text-slate-400 text-sm font-medium">No alerts yet</p>
            <p className="text-slate-600 text-xs mt-1">Real-time events will appear here</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-slate-800/30 ${!alert.read ? 'bg-slate-800/20' : ''}`}>
              {!alert.read && <span className="w-1.5 h-1.5 bg-rose-500 rounded-full mt-1.5 flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <TypeBadge type={alert.type} />
                <p className="text-xs text-slate-300 mt-1">{alert.fullName ?? 'Unknown'}</p>
                {alert.message && <p className="text-xs text-slate-500 truncate">{alert.message}</p>}
                <p className="text-xs text-slate-600 mt-0.5">
                  {formatDistanceToNow(new Date(alert.receivedAt), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
