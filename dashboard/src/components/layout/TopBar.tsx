'use client';
import { usePathname } from 'next/navigation';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { useAlertsStore } from '../../store/alerts.store';
import clsx from 'clsx';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/map': 'Live Map',
  '/dashboard/incidents': 'Incidents',
  '/dashboard/alerts': 'Alert Monitor',
  '/dashboard/users': 'Users',
  '/dashboard/analytics': 'Analytics',
};

export function TopBar() {
  const pathname = usePathname();
  const isConnected = useAlertsStore((s) => s.isConnected);
  const unread = useAlertsStore((s) => s.unreadCount);

  const pageTitle =
    PAGE_TITLES[pathname] ??
    (pathname.includes('/incidents/') ? 'Incident Detail' : 'Dashboard');

  return (
    <header className="fixed top-0 right-0 left-60 h-14 bg-slate-950/95 backdrop-blur border-b border-slate-800 z-20 flex items-center justify-between px-6">
      <h1 className="font-bold text-slate-100">{pageTitle}</h1>

      <div className="flex items-center gap-4">
        {/* Live Indicator */}
        {unread > 0 && (
          <div className="flex items-center gap-1.5 bg-rose-500/15 text-rose-400 px-3 py-1.5 rounded-full text-xs font-bold border border-rose-500/20">
            <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-ping-slow" />
            {unread} new alert{unread > 1 ? 's' : ''}
          </div>
        )}

        {/* Connection Status */}
        <div className={clsx(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border',
          isConnected
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            : 'bg-slate-800 text-slate-400 border-slate-700'
        )}>
          {isConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
          {isConnected ? 'Live' : 'Disconnected'}
        </div>

        {/* Clock */}
        <span className="text-xs text-slate-500 font-mono">
          {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </header>
  );
}
