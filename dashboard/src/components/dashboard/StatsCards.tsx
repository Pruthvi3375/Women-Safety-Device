'use client';
import { AlertTriangle, Shield, Activity, CheckCircle2, Zap, HardDrive } from 'lucide-react';
import clsx from 'clsx';
import { DashboardStats } from '../../types';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  accent: string;
  change?: string;
  pulse?: boolean;
}

function StatCard({ label, value, icon, accent, change, pulse }: StatCardProps) {
  return (
    <div className={clsx('bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-start gap-4 hover:border-slate-700 transition-colors', pulse && 'animate-pulse-subtle')}>
      <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0', accent)}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-100">{value}</p>
        <p className="text-xs text-slate-400 mt-0.5">{label}</p>
        {change && <p className="text-xs text-slate-500 mt-1">{change}</p>}
      </div>
    </div>
  );
}

export function StatsCards({ stats, loading }: { stats: DashboardStats; loading?: boolean }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 h-24 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      <StatCard label="Total Incidents" value={stats.totalIncidents} icon={<Activity className="w-5 h-5 text-blue-400" />} accent="bg-blue-500/10" />
      <StatCard label="Open Incidents" value={stats.openIncidents} icon={<AlertTriangle className="w-5 h-5 text-amber-400" />} accent="bg-amber-500/10" pulse={stats.openIncidents > 0} />
      <StatCard label="SOS Today" value={stats.sosToday} icon={<Zap className="w-5 h-5 text-rose-400" />} accent="bg-rose-500/10" pulse={stats.sosToday > 0} />
      <StatCard label="Resolved Today" value={stats.resolvedToday} icon={<CheckCircle2 className="w-5 h-5 text-emerald-400" />} accent="bg-emerald-500/10" />
      <StatCard label="Critical Open" value={stats.criticalOpen} icon={<Shield className="w-5 h-5 text-red-400" />} accent="bg-red-500/10" />
      <StatCard label="Tamper Alerts" value={stats.tamperAlerts} icon={<HardDrive className="w-5 h-5 text-violet-400" />} accent="bg-violet-500/10" />
    </div>
  );
}
