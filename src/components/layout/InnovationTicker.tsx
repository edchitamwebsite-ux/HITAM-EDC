'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function InnovationTicker() {
  const handleOpenRegistration = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_event_register_modal'));
    }
  };

  return (
    <aside aria-label="Announcement" className="w-full bg-[#174581] text-white text-xs border-b border-[#376996]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
        
        {/* Single Line Announcement */}
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F59E0B] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#F59E0B]"></span>
          </span>
          <span className="font-mono font-bold tracking-wider text-[#5A83B5] uppercase shrink-0">
            EDC LIVE
          </span>
          <span className="text-[#376996] hidden sm:inline">·</span>
          <button
            onClick={handleOpenRegistration}
            className="truncate font-medium hover:text-[#5A83B5] transition-colors text-left flex items-center gap-1.5 group cursor-pointer"
          >
            <span className="text-slate-100">
              Concept Fusion 2026: <strong>74/100 Teams Registered</strong> — Final 26 Seats Available
            </span>
            <ArrowRight className="h-3 w-3 text-[#5A83B5] shrink-0 group-hover:translate-x-0.5 transition-transform hidden sm:inline" />
          </button>
        </div>

        {/* Action Link */}
        <div className="shrink-0 flex items-center gap-3">
          <button
            onClick={handleOpenRegistration}
            className="text-[11px] font-mono font-semibold underline underline-offset-4 text-white hover:text-[#5A83B5] transition-colors hidden md:inline"
          >
            Claim Entry Pass →
          </button>
        </div>

      </div>
    </aside>
  );
}
