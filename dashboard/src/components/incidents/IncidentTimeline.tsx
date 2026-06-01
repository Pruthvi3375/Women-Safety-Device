import { format } from 'date-fns';
import { AlertTriangle, CheckCircle2, Clock, XCircle, Eye } from 'lucide-react';
import { Incident } from '../../types';

interface TimelineEvent {
  time: string;
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
  color: string;
}

function buildTimeline(incident: Incident): TimelineEvent[] {
  const events: TimelineEvent[] = [
    {
      time: incident.createdAt,
      label: 'Incident Created',
      sublabel: `Type: ${incident.type} | Severity: ${incident.severity}`,
      icon: <AlertTriangle size={14} />,
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    },
  ];

  if (incident.status === 'ACKNOWLEDGED' || incident.status === 'RESOLVED') {
    events.push({
      time: incident.updatedAt,
      label: 'Acknowledged',
      sublabel: 'Incident acknowledged by response team',
      icon: <Eye size={14} />,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    });
  }

  if (incident.status === 'RESOLVED' && incident.resolvedAt) {
    events.push({
      time: incident.resolvedAt,
      label: 'Resolved',
      sublabel: `Resolved by ${incident.resolvedBy?.slice(0, 8) ?? 'team'}`,
      icon: <CheckCircle2 size={14} />,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    });
  }

  if (incident.status === 'CANCELLED') {
    events.push({
      time: incident.updatedAt,
      label: 'Cancelled',
      icon: <XCircle size={14} />,
      color: 'text-slate-400 bg-slate-700/30 border-slate-600/30',
    });
  }

  if (incident.status === 'OPEN') {
    events.push({
      time: new Date().toISOString(),
      label: 'Awaiting Response',
      sublabel: 'Active — monitoring ongoing',
      icon: <Clock size={14} />,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
    });
  }

  return events;
}

export function IncidentTimeline({ incident }: { incident: Incident }) {
  const events = buildTimeline(incident);
  return (
    <div className="space-y-4">
      {events.map((ev, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 ${ev.color}`}>
              {ev.icon}
            </div>
            {i < events.length - 1 && <div className="w-px flex-1 bg-slate-700 mt-2" />}
          </div>
          <div className="pb-6">
            <p className="text-sm font-semibold text-slate-100">{ev.label}</p>
            {ev.sublabel && <p className="text-xs text-slate-400 mt-0.5">{ev.sublabel}</p>}
            <p className="text-xs text-slate-600 mt-1">{format(new Date(ev.time), 'dd MMM yyyy, HH:mm:ss')}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
