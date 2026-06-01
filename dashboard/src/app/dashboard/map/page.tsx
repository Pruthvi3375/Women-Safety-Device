'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { MapPin, Users, AlertTriangle, Filter } from 'lucide-react';
import { incidentApi } from '../../../lib/api';
import { Incident } from '../../../types';
import { useMapStore } from '../../../store/map.store';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

const LiveMap = dynamic(() => import('../../../components/map/LiveMap'), { ssr: false });

export default function MapPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const { users, filter, setFilter, setSelected, selectedUserId } = useMapStore();

  useEffect(() => {
    incidentApi.list({ page: 1, limit: 200, status: 'OPEN' }).then((d) => {
      setIncidents(d.items ?? []);
    }).finally(() => setLoading(false));
  }, []);

  const liveUsers = Object.values(users);
  const filteredIncidents = filter === 'sos'
    ? incidents.filter((i) => i.type === 'SOS')
    : filter === 'tamper'
    ? incidents.filter((i) => i.type === 'TAMPER')
    : incidents;

  return (
    <div className="flex gap-5 h-[calc(100vh-5.5rem)] -m-6 p-0 overflow-hidden">
      {/* Sidebar */}
      <div className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-800">
          <h3 className="font-bold text-slate-100 mb-3">Map Filters</h3>
          <div className="flex flex-wrap gap-2">
            {(['all', 'sos', 'tamper'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={clsx('px-3 py-1.5 rounded-lg text-xs font-semibold transition-all', filter === f ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-100')}
              >
                {f === 'all' ? 'All' : f === 'sos' ? 'SOS Only' : 'Tamper Only'}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 p-4 border-b border-slate-800">
          <div className="bg-slate-800 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-slate-100">{filteredIncidents.length}</p>
            <p className="text-xs text-slate-400">Incidents</p>
          </div>
          <div className="bg-slate-800 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-slate-100">{liveUsers.length}</p>
            <p className="text-xs text-slate-400">Live Users</p>
          </div>
        </div>

        {/* Incident List */}
        <div className="flex-1 overflow-y-auto">
          <p className="text-xs font-semibold text-slate-500 px-4 py-3 uppercase tracking-wider">Active Incidents</p>
          {filteredIncidents.filter((i) => i.latitude).map((inc) => (
            <div
              key={inc.id}
              onClick={() => setSelected(inc.userId)}
              className={clsx('px-4 py-3 border-b border-slate-800/60 cursor-pointer hover:bg-slate-800/50 transition-colors', selectedUserId === inc.userId && 'bg-slate-800/70')}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className={clsx('w-2 h-2 rounded-full', inc.type === 'SOS' ? 'bg-rose-400 animate-ping-slow' : 'bg-amber-400')} />
                <p className="text-sm font-semibold text-slate-100">{inc.user?.fullName ?? 'Unknown'}</p>
              </div>
              <p className="text-xs text-slate-400">{inc.type} · {inc.severity}</p>
              <p className="text-xs text-slate-500">{formatDistanceToNow(new Date(inc.createdAt), { addSuffix: true })}</p>
            </div>
          ))}
          {filteredIncidents.filter((i) => i.latitude).length === 0 && (
            <div className="px-4 py-8 text-center text-slate-500 text-sm">No active incidents with location</div>
          )}
        </div>

        {/* Legend */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Legend</p>
          {[['bg-red-500', 'SOS Emergency'], ['bg-amber-500', 'Tamper / Warning'], ['bg-emerald-500', 'Normal / Online']].map(([color, label]) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${color}`} />
              <span className="text-xs text-slate-400">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        {loading ? (
          <div className="h-full flex items-center justify-center bg-slate-900">
            <div className="text-slate-400">Loading map…</div>
          </div>
        ) : (
          <LiveMap incidents={filteredIncidents} height="100%" zoom={11} />
        )}
      </div>
    </div>
  );
}
