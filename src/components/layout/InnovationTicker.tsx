'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { getHeroConfig, getSystemControls, getEvents, HeroConfig, SystemControls } from '@/lib/data-store';
import { computeEventLifecycle } from '@/lib/event-manager';

interface InnovationTickerProps {
  forceInline?: boolean;
}

export function InnovationTicker({ forceInline = false }: InnovationTickerProps) {
  const [config, setConfig] = React.useState<HeroConfig | null>(null);
  const [controls, setControls] = React.useState<SystemControls | null>(null);
  const [activeOpenEventSlug, setActiveOpenEventSlug] = React.useState<string | null>(null);
  const [activeOpenEventTitle, setActiveOpenEventTitle] = React.useState<string | null>(null);
  const pathname = usePathname();

  const loadData = React.useCallback(() => {
    setConfig(getHeroConfig());
    setControls(getSystemControls());
    const evts = getEvents().filter((e) => e.publication_status === 'Published' && !e.hide_from_public);
    const now = new Date();
    const openEvt = evts.find((e) => {
      const lc = computeEventLifecycle(e, now);
      return lc.can_register && lc.lifecycle_status !== 'Completed' && lc.lifecycle_status !== 'Cancelled';
    });
    setActiveOpenEventSlug(openEvt?.slug || null);
    setActiveOpenEventTitle(openEvt?.title || null);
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

  // Keep full-screen Aurora hero unobstructed above the fold on homepage unless emergency/maintenance overrides
  if (!forceInline && pathname === '/' && !controls?.emergencyAlertActive && !controls?.maintenanceMode) {
    return null;
  }

  // 1. Emergency Red Alert Override
  if (controls?.emergencyAlertActive) {
    return (
      <aside aria-label="Emergency Notice" className="w-full bg-rose-950/95 text-white text-xs border-b border-rose-500/40 py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 overflow-hidden">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
            <span className="font-mono font-bold uppercase tracking-wider text-rose-200 shrink-0">
              {controls.emergencyAlertTitle}:
            </span>
            <span className="truncate text-white font-medium">
              {controls.emergencyAlertMessage}
            </span>
          </div>
          <span className="font-mono text-[10px] text-rose-300 hidden md:inline shrink-0">
            Official Broadcast
          </span>
        </div>
      </aside>
    );
  }

  // 2. Maintenance Mode Override
  if (controls?.maintenanceMode) {
    return (
      <aside aria-label="Maintenance Notice" className="w-full bg-amber-950/95 text-white text-xs border-b border-amber-500/30 py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold uppercase tracking-wider text-amber-300">
              CAMPUS NOTICE:
            </span>
            <span className="text-amber-100 font-medium">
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

  const hasActiveOpenReg = Boolean(activeOpenEventSlug) && !controls?.registrationFreeze;
  const fallbackNotice = activeOpenEventTitle
    ? `${activeOpenEventTitle} — Registrations Open`
    : 'Entrepreneurship Development Cell, HITAM · Explore Programs, Startups & Events';
  const tickerText =
    config?.tickerText && (!config.tickerText.includes('Concept Fusion 2026') || hasActiveOpenReg)
      ? config.tickerText
      : fallbackNotice;
  const isUrgent = config?.tickerUrgent ?? false;

  return (
    <aside
      aria-label="Announcement"
      className={`w-full text-[#E4ECEF] text-xs border-b ${
        isUrgent
          ? 'bg-rose-950/90 border-rose-500/30'
          : 'bg-[#0A1318] border-white/[0.08]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 text-[11px] sm:text-xs">
        {/* Single Line Announcement */}
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            <span
              className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                isUrgent ? 'bg-rose-400' : 'bg-emerald-400'
              }`}
            />
          </span>
          <span
            className={`font-mono font-semibold tracking-wider uppercase shrink-0 ${
              isUrgent ? 'text-rose-300' : 'text-emerald-400'
            }`}
          >
            {isUrgent ? 'URGENT NOTICE' : 'EDC LIVE'}
          </span>
          <span className="text-white/25 hidden sm:inline">·</span>
          {hasActiveOpenReg ? (
            <button
              type="button"
              onClick={handleOpenRegistration}
              className="truncate font-medium hover:text-emerald-300 transition-colors text-left flex items-center gap-1.5 group cursor-pointer"
            >
              <span suppressHydrationWarning className="text-white/85 group-hover:text-white">
                {tickerText}
              </span>
              <ArrowRight className="h-3 w-3 text-emerald-400 shrink-0 hidden sm:inline transition-transform group-hover:translate-x-0.5" />
            </button>
          ) : (
            <Link
              href="/events"
              className="truncate font-medium hover:text-emerald-300 transition-colors text-left flex items-center gap-1.5 group"
            >
              <span suppressHydrationWarning className="text-white/85 group-hover:text-white">
                {tickerText}
              </span>
              <ArrowRight className="h-3 w-3 text-emerald-400 shrink-0 hidden sm:inline transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>

        {/* Action Link */}
        <div className="shrink-0 flex items-center gap-3">
          {hasActiveOpenReg ? (
            <button
              type="button"
              onClick={handleOpenRegistration}
              className="text-[11px] font-mono font-semibold text-emerald-300 hover:text-white transition-colors hidden md:inline cursor-pointer"
            >
              Register Team →
            </button>
          ) : (
            <Link
              href="/events"
              className="text-[11px] font-mono font-semibold text-emerald-300 hover:text-white transition-colors hidden md:inline"
            >
              Events Archive →
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
