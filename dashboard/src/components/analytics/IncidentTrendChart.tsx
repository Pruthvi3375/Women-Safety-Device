'use client';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Incident } from '../../types';
import { subDays, format, startOfDay, isAfter } from 'date-fns';

interface Props { incidents: Incident[]; days?: number; }

function buildChartData(incidents: Incident[], days: number) {
  return Array.from({ length: days }, (_, i) => {
    const day = subDays(new Date(), days - 1 - i);
    const start = startOfDay(day);
    const end = startOfDay(subDays(new Date(), days - 2 - i));
    const count = incidents.filter((inc) => {
      const d = new Date(inc.createdAt);
      return isAfter(d, start) && !isAfter(d, end);
    }).length;
    return { date: format(day, 'MMM dd'), count };
  });
}

export function IncidentTrendChart({ incidents, days = 14 }: Props) {
  const data = buildChartData(incidents, days);
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} interval={1} />
        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 10, color: '#f1f5f9' }} />
        <Area type="monotone" dataKey="count" stroke="#F43F5E" fill="url(#trendGrad)" strokeWidth={2} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
