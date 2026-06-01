'use client';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { AlertTriangle, Zap, Navigation, Radio } from 'lucide-react';
import { Incident } from '../../types';
import { StatusBadge, SeverityBadge, TypeBadge } from '../ui/Badge';
import { Card, CardHeader } from '../ui/Card';

const TYPE_ICONS = {
  SOS: <Zap size={16} className="text-rose-400" />,
  TAMPER: <AlertTriangle size={16} className="text-amber-400" />,
  ROUTE_DEVIATION: <Navigation size={16} className="text-blue-400" />,
  NEARBY_BROADCAST: <Radio size={16} className="text-violet-400" />,
};

export function RecentAlerts({ incidents }: { incidents: Incident[] }) {
  return (
    <Card noPad>
      <div className="px-5 pt-5 pb-4 border-b border-slate-800">
        <CardHeader
          title="Recent Incidents"
          subtitle="Latest emergency events"
          action={<Link href="/dashboard/incidents" className="text-xs text-rose-400 hover:text-rose-300 font-semibold">View all →</Link>}
        />
      </div>
      <div className="divide-y divide-slate-800/60">
        {incidents.length === 0 ? (
          <div className="px-5 py-10 text-center text-slate-500 text-sm">No incidents recorded</div>
        ) : (
          incidents.slice(0, 8).map((inc) => (
            <Link key={inc.id} href={`/dashboard/incidents/${inc.id}`} className="flex items-start gap-4 px-5 py-3.5 hover:bg-slate-800/40 transition-colors group">
              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-slate-700 transition-colors">
                {TYPE_ICONS[inc.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <TypeBadge type={inc.type} />
                  <SeverityBadge severity={inc.severity} />
                </div>
                <p className="text-sm text-slate-300 mt-1 truncate">{inc.user?.fullName ?? 'Unknown user'}</p>
                {inc.message && <p className="text-xs text-slate-500 truncate">{inc.message}</p>}
              </div>
              <div className="text-right flex-shrink-0">
                <StatusBadge status={inc.status} />
                <p className="text-xs text-slate-500 mt-1">{formatDistanceToNow(new Date(inc.createdAt), { addSuffix: true })}</p>
              </div>
            </Link>
          ))
        )}
      </div>
    </Card>
  );
}
