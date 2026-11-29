'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Trophy, MapPin, Users, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getHeroConfig, HeroConfig, getEvents } from '@/lib/data-store';
import { computeEventLifecycle } from '@/lib/event-manager';
import { EventItem } from '@/types';

export function FlagshipConclaveCard() {
  const [config, setConfig] = React.useState<HeroConfig | null>(null);
  const [featuredEvent, setFeaturedEvent] = React.useState<EventItem | null>(null);

  const loadData = React.useCallback(() => {
    setConfig(getHeroConfig());
    const evts = getEvents();
    const activeFeatured = evts.find(e => (e.show_on_homepage || e.is_featured) && e.publication_status === 'Published');
    setFeaturedEvent(activeFeatured || null);
  }, []);

  React.useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('edc_store_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [loadData]);

  const handleOpenRegister = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_event_register_modal'));
    }
  };

  const totalCapacity = featuredEvent ? (featuredEvent.max_registrations || 50) : (config?.conclaveSpotsTotal ?? 50);
  const registeredTeams = featuredEvent ? (featuredEvent.current_registrations || 0) : (config?.conclaveSpotsRegistered ?? 0);
  const spotsLeft = Math.max(0, totalCapacity - registeredTeams);
  const progressPercent = Math.min(100, (registeredTeams / (totalCapacity || 1)) * 100);
  const prizePool = featuredEvent ? (featuredEvent.prize_pool_inr > 0 ? `₹${featuredEvent.prize_pool_inr.toLocaleString('en-IN')} Prize Pool` : 'Complimentary Entry') : (config?.conclavePrize || '₹2,50,000 Prize Pool');
  const eventDates = featuredEvent ? (featuredEvent.start_time ? new Date(featuredEvent.start_time).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : 'December 11, 2026') : (config?.conclaveDates || 'December 11, 2026');
  const eventVenue = featuredEvent ? (featuredEvent.venue || 'HITAM Green Campus') : 'HITAM Green Campus';
  const eventTitle = featuredEvent ? featuredEvent.title : (config?.conclaveTitle || 'Concept Fusion 2026');
  const eventTagline = featuredEvent ? (featuredEvent.tagline || featuredEvent.description) : (config?.conclaveTagline || 'Multidisciplinary innovation sprint bringing hardware prototypes, faculty mentors, and venture capital syndicates under one campus roof.');
  const eventSlug = featuredEvent ? featuredEvent.slug : 'concept-fusion-2026';

  // Compute live deterministic lifecycle
  const virtualEvent: Partial<EventItem> = featuredEvent || {
    title: eventTitle,
    start_time: '2026-12-11T09:00:00Z',
    end_time: '2026-12-13T18:00:00Z',
    registration_deadline: '2026-12-10T23:59:59Z',
    max_registrations: totalCapacity,
    current_registrations: registeredTeams,
    publication_status: 'Published',
    registration_status: 'Open',
  };
  const lifecycle = computeEventLifecycle(virtualEvent);

  return (
    <div className="bg-[#174581] border border-[#376996] rounded-md p-6 text-white shadow-sm flex flex-col justify-between">
      
      {/* Top Tag & Status */}
      <div>
        <div className="flex items-center justify-between gap-3 border-b border-[#376996]/60 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${lifecycle.is_active ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'}`}></span>
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-200 uppercase">
              {lifecycle.lifecycle_status.replace(/_/g, ' ')}
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-300 px-2 py-0.5 rounded bg-[#1D3461] border border-[#376996]">
            {lifecycle.can_register && spotsLeft > 0 ? 'Registrations Open' : lifecycle.lifecycle_status === 'Completed' ? 'Concluded' : '3-Day Immersion'}
          </span>
        </div>

        {/* Title & Scope */}
        <div className="space-y-1.5">
          <h3 className="text-2xl font-bold tracking-tight text-white font-heading">
            {eventTitle}
          </h3>
          <p className="text-xs text-slate-200 leading-relaxed">
            {eventTagline}
          </p>
        </div>

        {/* Metadata Details */}
        <div className="mt-5 grid grid-cols-2 gap-2 text-xs border-t border-[#376996]/60 pt-4">
          <div className="flex items-center gap-2 text-slate-200">
            <Trophy className="h-3.5 w-3.5 text-[#5A83B5] shrink-0" />
            <span className="font-mono text-[11px]">{prizePool}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-[#5A83B5] shrink-0" />
            <span className="truncate text-[11px]">{eventVenue}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <Calendar className="h-3.5 w-3.5 text-[#5A83B5] shrink-0" />
            <span className="font-mono text-[11px]">{eventDates}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <Users className="h-3.5 w-3.5 text-[#5A83B5] shrink-0" />
            <span className="font-mono text-[11px]">Team Cap: 2–4 Builders</span>
          </div>
        </div>

        {/* Tracks List */}
        <div className="mt-4 pt-3 border-t border-[#376996]/60">
          <span className="text-[10px] font-mono text-slate-300 block mb-1.5 uppercase tracking-wide">
            Evaluated Tracks:
          </span>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
            {['AI/ML & Edge', 'CleanTech & Energy', 'AgriTech & Hardware', 'Biomedical Sensors'].map((track, i) => (
              <span key={i} className="px-2 py-0.5 rounded bg-[#1D3461] border border-[#376996] text-slate-200">
                {track}
              </span>
            ))}
          </div>
        </div>

        {/* Capacity Bar */}
        <div className="mt-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-300 text-[11px]">Registration Quota:</span>
            <span className="text-white font-bold text-[11px]">
              {spotsLeft} spots remaining ({registeredTeams}/{totalCapacity})
            </span>
          </div>
          <div className="w-full h-1.5 rounded bg-[#1D3461] overflow-hidden border border-[#376996]/60">
            <div 
              className="h-full bg-[#5A83B5] rounded transition-all duration-300" 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Action Buttons - Respecting Real Lifecycle Status */}
      <div suppressHydrationWarning className="mt-6 pt-4 border-t border-[#376996]/60 flex items-center gap-3">
        {lifecycle.lifecycle_status === 'Completed' ? (
          <Link
            href={`/events/${eventSlug}`}
            className="flex-1 inline-flex items-center justify-center font-bold rounded-md bg-white hover:bg-slate-100 text-[#1D3461] border border-transparent shadow-sm text-xs gap-1.5 py-2.5 px-4"
          >
            Conclave Concluded · View Highlights →
          </Link>
        ) : lifecycle.lifecycle_status === 'Ongoing' ? (
          <Link
            href={`/events/${eventSlug}`}
            className="flex-1 inline-flex items-center justify-center font-bold rounded-md text-xs gap-1.5 bg-emerald-100 text-emerald-950 hover:bg-emerald-200 border border-transparent shadow-sm py-2.5 px-4"
          >
            Live Now · Event In Progress →
          </Link>
        ) : lifecycle.can_register && spotsLeft > 0 ? (
          <Button
            variant="white-primary"
            size="md"
            onClick={handleOpenRegister}
            className="flex-1 text-xs gap-1.5"
          >
            Register Team →
          </Button>
        ) : spotsLeft <= 0 || lifecycle.registration_status === 'Capacity_Full' ? (
          <Button
            variant="white-primary"
            size="md"
            onClick={handleOpenRegister}
            className="flex-1 text-xs gap-1.5 bg-amber-100 text-amber-950 hover:bg-amber-200"
          >
            Join Waitlist →
          </Button>
        ) : (
          <Button
            variant="outline-dark"
            size="md"
            disabled
            className="flex-1 text-xs opacity-60 cursor-not-allowed"
          >
            Registrations Closed
          </Button>
        )}

        <Link
          href={`/events/${eventSlug}`}
          className="inline-flex items-center justify-center font-medium rounded-md bg-transparent hover:bg-white/10 text-white border border-[#376996] text-xs py-2 px-3 transition-colors"
        >
          Details
        </Link>
      </div>

    </div>
  );
}
