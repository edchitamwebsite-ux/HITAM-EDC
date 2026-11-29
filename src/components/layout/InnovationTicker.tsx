'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { getHeroConfig, getSystemControls, HeroConfig, SystemControls } from '@/lib/data-store';

export function InnovationTicker() {
  const [config, setConfig] = React.useState<HeroConfig | null>(null);
  const [controls, setControls] = React.useState<SystemControls | null>(null);

  const loadData = React.useCallback(() => {
    setConfig(getHeroConfig());
    setControls(getSystemControls());
  }, []);

  React.useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, [loadData]);

  const handleOpenRegistration = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_event_register_modal'));
    }
  };

  // 1. Emergency Red Alert Override
  if (controls?.emergencyAlertActive) {
    return (
      <aside aria-label="Emergency Notice" className="w-full bg-rose-700 text-white text-xs border-b border-rose-800 py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 overflow-hidden">
            <AlertTriangle className="h-4 w-4 shrink-0 text-white animate-pulse" />
            <span className="font-mono font-bold uppercase tracking-wider text-rose-200 shrink-0">
              {controls.emergencyAlertTitle}:
            </span>
            <span className="truncate text-white font-medium">
              {controls.emergencyAlertMessage}
            </span>
          </div>
          <span className="font-mono text-[10px] text-rose-200 hidden md:inline shrink-0">
            Official Broadcast
          </span>
        </div>
      </aside>
    );
  }

  // 2. Maintenance Mode Override
  if (controls?.maintenanceMode) {
    return (
      <aside aria-label="Maintenance Notice" className="w-full bg-amber-600 text-white text-xs border-b border-amber-700 py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold uppercase tracking-wider text-amber-100">
              CAMPUS NOTICE:
            </span>
            <span className="text-white font-medium">
              Scheduled infrastructure maintenance in progress. Portals remain accessible in read-only mode.
            </span>
          </div>
        </div>
      </aside>
    );
  }

  if (config && config.tickerActive === false) {
    return null;
  }

  const tickerText = config?.tickerText || 'Concept Fusion 2026: Registrations Open — Limited Venue Capacity';
  const isUrgent = config?.tickerUrgent ?? false;

  return (
    <aside aria-label="Announcement" className={`w-full text-white text-xs border-b ${isUrgent ? 'bg-rose-950 border-rose-800' : 'bg-[#174581] border-[#376996]/60'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
        
        {/* Single Line Announcement */}
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isUrgent ? 'bg-rose-400' : 'bg-[#F59E0B]'}`}></span>
            <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isUrgent ? 'bg-rose-400' : 'bg-[#F59E0B]'}`}></span>
          </span>
          <span className={`font-mono font-bold tracking-wider uppercase shrink-0 ${isUrgent ? 'text-rose-300' : 'text-[#5A83B5]'}`}>
            {isUrgent ? 'URGENT NOTICE' : 'EDC LIVE'}
          </span>
          <span className="text-[#376996] hidden sm:inline">·</span>
          <button
            onClick={handleOpenRegistration}
            className="truncate font-medium hover:text-[#5A83B5] transition-colors text-left flex items-center gap-1.5 group cursor-pointer"
          >
            <span suppressHydrationWarning className="text-slate-100">
              {tickerText}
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
