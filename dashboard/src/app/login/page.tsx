'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import { AuthProvider } from '../../providers/AuthProvider';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

function LoginForm() {
  const router = useRouter();
  const { login, isLoading, error, clearError, isAuthenticated, init } = useAuthStore();
  const [email, setEmail] = useState('admin@safety.local');
  const [password, setPassword] = useState('Admin@123');

  useEffect(() => { init(); }, [init]);
  useEffect(() => { if (isAuthenticated) router.push('/dashboard'); }, [isAuthenticated, router]);
  useEffect(() => { return () => { clearError(); }; }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await login(email, password); } catch { /* handled in store */ }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-rose-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-rose-500/30">
            <Shield className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100">SafeWatch</h1>
          <p className="text-sm text-slate-400 mt-1">Emergency Monitoring Console</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <h2 className="text-lg font-bold text-slate-100 mb-1">Admin Sign In</h2>
          <p className="text-sm text-slate-400 mb-6">Access restricted to Admin & Protection Team</p>

          {error && (
            <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-5">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email" type="email" value={email}
              onChange={(e) => { setEmail(e.target.value); clearError(); }}
              placeholder="admin@safety.local"
              icon={<Mail size={16} />}
              required
            />
            <Input
              label="Password" type="password" value={password}
              onChange={(e) => { setPassword(e.target.value); clearError(); }}
              placeholder="Your password"
              icon={<Lock size={16} />}
              required
            />

            <Button type="submit" loading={isLoading} className="w-full mt-2" size="lg">
              {isLoading ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800">
            <p className="text-xs text-slate-500 text-center">Demo credentials</p>
            <div className="mt-2 space-y-1.5 text-xs text-slate-400 font-mono">
              <p>admin@safety.local / Admin@123</p>
              <p>protection@safety.local / Admin@123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <AuthProvider><LoginForm /></AuthProvider>;
}
