import clsx from 'clsx';
import { InputHTMLAttributes, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
}

export function Input({ label, error, icon, className, ...rest }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="text-xs font-semibold text-slate-400 tracking-wide uppercase">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">{icon}</span>}
        <input
          {...rest}
          className={clsx(
            'w-full bg-slate-800 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500',
            'focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 transition-all',
            icon ? 'pl-10 pr-4 py-2.5' : 'px-4 py-2.5',
            'text-sm',
            error && 'border-red-500 focus:ring-red-500/50',
            className
          )}
        />
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

export function Select({ label, children, className, ...rest }: { label?: string; children: ReactNode; className?: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="space-y-1.5">
      {label && <label className="text-xs font-semibold text-slate-400 tracking-wide uppercase">{label}</label>}
      <select
        {...rest}
        className={clsx('w-full bg-slate-800 border border-slate-700 rounded-xl text-slate-100 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500', className)}
      >
        {children}
      </select>
    </div>
  );
}
