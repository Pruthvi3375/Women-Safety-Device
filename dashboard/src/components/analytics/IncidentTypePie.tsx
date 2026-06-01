'use client';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Incident, IncidentType } from '../../types';

const COLORS: Record<IncidentType, string> = {
  SOS: '#EF4444',
  TAMPER: '#F59E0B',
  ROUTE_DEVIATION: '#3B82F6',
  NEARBY_BROADCAST: '#8B5CF6',
};

const LABELS: Record<IncidentType, string> = {
  SOS: 'SOS',
  TAMPER: 'Tamper',
  ROUTE_DEVIATION: 'Route Dev.',
  NEARBY_BROADCAST: 'Nearby',
};

export function IncidentTypePie({ incidents }: { incidents: Incident[] }) {
  const counts = incidents.reduce((acc, inc) => {
    acc[inc.type] = (acc[inc.type] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const data = (Object.keys(counts) as IncidentType[]).map((k) => ({
    name: LABELS[k],
    value: counts[k],
    color: COLORS[k],
  }));

  if (data.length === 0) {
    return <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No data</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
          {data.map((entry, i) => <Cell key={i} fill={entry.color} stroke="transparent" />)}
        </Pie>
        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 10, color: '#f1f5f9' }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
