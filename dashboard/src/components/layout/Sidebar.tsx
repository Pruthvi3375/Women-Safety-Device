'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { Shield, LayoutDashboard, Map, AlertTriangle, Bell, BarChart3, Users, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import { useAlertsStore } from '../../store/alerts.store';
import { useRouter } from 'next/navigation';

const NAV = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { href: '/dashboard/map', icon: Map, label: 'Live Map' },
  { href: '/dashboard/incidents', icon: AlertTriangle, label: 'Incidents' },
  { href: '/dashboard/alerts', icon: Bell, label: 'Alerts' },
  { href: '/dashboard/users', icon: Users, label: 'Users' },
  { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
];

export function Sidebar() {
  const pathname = usePathname();
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  const unread = useAlertsStore((s) => s.unreadCount);
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-slate-950 border-r border-slate-800 flex flex-col z-30">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800">
        <div className="w-9 h-9 bg-rose-500 rounded-xl flex items-center justify-center flex-shrink-0">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-sm text-slate-100 leading-tight">SafeWatch</p>
          <p className="text-xs text-slate-500">Admin Console</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
                active
                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              )}
            >
              <Icon className={clsx('w-4.5 h-4.5 flex-shrink-0', active ? 'text-rose-400' : 'text-slate-500 group-hover:text-slate-300')} size={18} />
              {label}
              {label === 'Alerts' && unread > 0 && (
                <span className="ml-auto min-w-[20px] h-5 bg-rose-500 text-white text-xs font-bold rounded-full flex items-center justify-center px-1.5">
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-3 border-t border-slate-800">
        <div className="flex items-center gap-3 px-2 py-2.5 rounded-xl">
          <div className="w-8 h-8 bg-rose-500/20 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-rose-400 text-xs font-bold">{user?.fullName?.charAt(0).toUpperCase() ?? 'A'}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-100 truncate">{user?.fullName ?? 'Admin'}</p>
            <p className="text-xs text-slate-500 truncate">{user?.role}</p>
          </div>
          <button onClick={handleLogout} className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors" title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
