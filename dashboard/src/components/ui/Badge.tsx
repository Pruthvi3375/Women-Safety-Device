import clsx from 'clsx';
import { IncidentStatus, AlertSeverity, IncidentType } from '../../types';

type Variant = 'red' | 'amber' | 'green' | 'blue' | 'purple' | 'slate';

interface BadgeProps { label: string; variant?: Variant; dot?: boolean; className?: string; }

const variantMap: Record<Variant, string> = {
  red: 'bg-red-500/15 text-red-400 ring-red-500/30',
  amber: 'bg-amber-500/15 text-amber-400 ring-amber-500/30',
  green: 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/30',
  blue: 'bg-blue-500/15 text-blue-400 ring-blue-500/30',
  purple: 'bg-violet-500/15 text-violet-400 ring-violet-500/30',
  slate: 'bg-slate-700/50 text-slate-300 ring-slate-600/30',
};

export function Badge({ label, variant = 'slate', dot, className }: BadgeProps) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ring-inset uppercase tracking-wide', variantMap[variant], className)}>
      {dot && <span className={clsx('w-1.5 h-1.5 rounded-full', {
        'bg-red-400': variant === 'red',
        'bg-amber-400': variant === 'amber',
        'bg-emerald-400': variant === 'green',
        'bg-blue-400': variant === 'blue',
        'bg-violet-400': variant === 'purple',
        'bg-slate-400': variant === 'slate',
      })} />}
      {label}
    </span>
  );
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  const map: Record<IncidentStatus, { label: string; variant: Variant }> = {
    OPEN: { label: 'Open', variant: 'red' },
    ACKNOWLEDGED: { label: 'Acknowledged', variant: 'amber' },
    RESOLVED: { label: 'Resolved', variant: 'green' },
    CANCELLED: { label: 'Cancelled', variant: 'slate' },
  };
  return <Badge dot {...map[status]} />;
}

export function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  const map: Record<AlertSeverity, { label: string; variant: Variant }> = {
    LOW: { label: 'Low', variant: 'blue' },
    MEDIUM: { label: 'Medium', variant: 'amber' },
    HIGH: { label: 'High', variant: 'red' },
    CRITICAL: { label: 'Critical', variant: 'red' },
  };
  return <Badge {...map[severity]} />;
}

export function TypeBadge({ type }: { type: IncidentType }) {
  const map: Record<IncidentType, { label: string; variant: Variant }> = {
    SOS: { label: 'SOS', variant: 'red' },
    TAMPER: { label: 'Tamper', variant: 'amber' },
    ROUTE_DEVIATION: { label: 'Route Deviation', variant: 'blue' },
    NEARBY_BROADCAST: { label: 'Nearby', variant: 'purple' },
  };
  return <Badge {...map[type]} />;
}
