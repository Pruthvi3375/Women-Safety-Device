'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '../../components/layout/Sidebar';
import { TopBar } from '../../components/layout/TopBar';
import { AuthProvider } from '../../providers/AuthProvider';
import { SocketProvider } from '../../providers/SocketProvider';
import { useAuthStore } from '../../store/auth.store';

function DashboardContent({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated && typeof window !== 'undefined') {
      const hasToken = document.cookie.includes('access_token');
      if (!hasToken) router.push('/login');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-60 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto pt-14">
          <div className="p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <SocketProvider>
        <DashboardContent>{children}</DashboardContent>
      </SocketProvider>
    </AuthProvider>
  );
}
