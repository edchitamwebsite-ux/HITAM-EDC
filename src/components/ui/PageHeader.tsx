'use client';

import * as React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { KineticHeading } from '@/components/motion/MotionPrimitives';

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
        'relative overflow-hidden bg-[#102F35] text-white border-b border-white/10 py-12 sm:py-16',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#D5A45D]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-56 w-56 rounded-full bg-[#65A88A]/10 blur-3xl"
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <Image
                src="/images/brand/edc-logo-white.png"
                alt="EDC HITAM Official Logo"
                width={106}
                height={49}
                unoptimized
                className="h-7 w-auto object-contain opacity-95 shrink-0"
              />
              <span className="h-4 w-px bg-white/20 hidden sm:inline-block" aria-hidden="true" />
              <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-[#65A88A] font-semibold tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D5A45D]" />
                {eyebrow}
              </span>
            </div>
            <KineticHeading
              as="h1"
              immediate
              className="text-3xl sm:text-4xl font-semibold text-white tracking-tight font-heading leading-tight"
            >
              {title}
            </KineticHeading>
            {description && (
              <p className="text-sm text-[#F5F2E9]/80 leading-relaxed">{description}</p>
            )}
          </div>
          {actions && (
            <div className="shrink-0 flex flex-wrap items-center gap-2.5">{actions}</div>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
