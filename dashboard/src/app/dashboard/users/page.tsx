'use client';
import { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Search, User2 } from 'lucide-react';
import { incidentApi } from '../../../lib/api';
import { Incident } from '../../../types';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';
import { PageLoader } from '../../../components/ui/Spinner';

interface UserSummary {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  incidentCount: number;
  openCount: number;
  lastActivity: string;
  hasSOS: boolean;
}

function buildUserSummaries(incidents: Incident[]): UserSummary[] {
  const map = new Map<string, UserSummary>();
  incidents.forEach((inc) => {
    if (!inc.user) return;
    const existing = map.get(inc.userId);
    if (!existing) {
      map.set(inc.userId, {
        id: inc.userId,
        fullName: inc.user.fullName,
        email: inc.user.email,
        phone: inc.user.phone ?? null,
        incidentCount: 1,
        openCount: inc.status === 'OPEN' ? 1 : 0,
        lastActivity: inc.createdAt,
        hasSOS: inc.type === 'SOS',
      });
    } else {
      existing.incidentCount++;
      if (inc.status === 'OPEN') existing.openCount++;
      if (inc.type === 'SOS') existing.hasSOS = true;
      if (inc.createdAt > existing.lastActivity) existing.lastActivity = inc.createdAt;
    }
  });
  return Array.from(map.values()).sort((a, b) => b.incidentCount - a.incidentCount);
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    incidentApi.list({ page: 1, limit: 500 }).then((d) => {
      setUsers(buildUserSummaries(d.items ?? []));
    }).finally(() => setLoading(false));
  }, []);

  const filtered = search
    ? users.filter((u) =>
        u.fullName.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
      )
    : users;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Users</h2>
          <p className="text-sm text-slate-400">{users.length} users with incidents</p>
        </div>
      </div>

      <div className="max-w-sm">
        <Input placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} icon={<Search size={16} />} />
      </div>

      {loading ? (
        <PageLoader />
      ) : (
        <Card noPad>
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-slate-400">No users found</div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {filtered.map((user) => (
                <div key={user.id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-800/30 transition-colors">
                  <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center flex-shrink-0">
                    <User2 size={18} className="text-slate-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-100">{user.fullName}</p>
                      {user.hasSOS && <span className="px-2 py-0.5 bg-rose-500/15 text-rose-400 text-xs font-bold rounded-full">SOS History</span>}
                      {user.openCount > 0 && <span className="px-2 py-0.5 bg-amber-500/15 text-amber-400 text-xs font-bold rounded-full">{user.openCount} open</span>}
                    </div>
                    <p className="text-sm text-slate-400">{user.email}</p>
                    {user.phone && <p className="text-xs text-slate-500">{user.phone}</p>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-slate-100">{user.incidentCount} incidents</p>
                    <p className="text-xs text-slate-400">{formatDistanceToNow(new Date(user.lastActivity), { addSuffix: true })}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
