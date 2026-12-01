import * as React from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  children,
  className,
}: PageHeaderProps) {
  return (
    <section className={cn('bg-[#F8FAFC] border-b border-[#E2E8F0] py-10 sm:py-12', className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block">
              {eyebrow}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D3461] tracking-tight font-heading leading-tight">
              {title}
            </h1>
            {description && (
              <p className="text-sm text-slate-600 leading-relaxed">
                {description}
              </p>
            )}
          </div>
          {actions && (
            <div className="shrink-0 flex flex-wrap items-center gap-2.5">
              {actions}
            </div>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
