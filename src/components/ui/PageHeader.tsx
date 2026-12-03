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
    <section
      className={cn(
        'relative overflow-hidden bg-gradient-to-b from-[#0A161B] via-[#081014] to-[#070D10] border-b border-white/[0.08] py-12 sm:py-16',
        className
      )}
    >
      {/* Subtle atmospheric emerald-teal glow matching Aurora visual language */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-emerald-500/[0.07] blur-3xl"
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-emerald-400 font-semibold tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {eyebrow}
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold text-[#F3F6F7] tracking-tight font-heading leading-tight">
              {title}
            </h1>
            {description && (
              <p className="text-sm text-[#9CB0B8] leading-relaxed">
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
