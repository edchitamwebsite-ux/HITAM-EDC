'use client';

import * as React from 'react';
import Link from 'next/link';
import { Trophy, MapPin, Users, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getHeroConfig, HeroConfig, getEvents } from '@/lib/data-store';
import { computeEventLifecycle } from '@/lib/event-manager';
import { EventItem } from '@/types';
import { MagneticButton, TiltCard } from '@/components/motion/MotionPrimitives';

export function FlagshipConclaveCard() {
  const [config, setConfig] = React.useState<HeroConfig | null>(null);
  const [featuredEvent, setFeaturedEvent] = React.useState<EventItem | null>(null);

  const loadData = React.useCallback(() => {
    setConfig(getHeroConfig());
    const evts = getEvents();
    const activeFeatured = evts.find(
      (e) => (e.show_on_homepage || e.is_featured) && e.publication_status === 'Published'
    );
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

  const totalCapacity = featuredEvent ? featuredEvent.max_registrations || 50 : config?.conclaveSpotsTotal ?? 50;
  const registeredTeams = featuredEvent ? featuredEvent.current_registrations || 0 : config?.conclaveSpotsRegistered ?? 0;
  const spotsLeft = Math.max(0, totalCapacity - registeredTeams);
  const progressPercent = Math.min(100, (registeredTeams / (totalCapacity || 1)) * 100);
  const prizePool = featuredEvent
    ? featuredEvent.prize_pool_inr > 0
      ? `₹${featuredEvent.prize_pool_inr.toLocaleString('en-IN')} Prize Pool`
      : 'Complimentary Entry'
    : config?.conclavePrize || '₹2,50,000 Prize Pool';
  const eventDates = featuredEvent
    ? featuredEvent.start_time
      ? new Date(featuredEvent.start_time).toLocaleDateString('en-IN', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : 'December 11, 2026'
    : config?.conclaveDates || 'December 11, 2026';
  const eventVenue = featuredEvent ? featuredEvent.venue || 'HITAM Green Campus' : 'HITAM Green Campus';
  const eventTitle = featuredEvent ? featuredEvent.title : config?.conclaveTitle || 'Concept Fusion 2026';
  const eventTagline = featuredEvent
    ? featuredEvent.tagline || featuredEvent.description
    : config?.conclaveTagline ||
      'Multidisciplinary innovation sprint bringing hardware prototypes, faculty mentors, and venture leads together.';
  const eventSlug = featuredEvent ? featuredEvent.slug : 'concept-fusion-2026';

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
    <TiltCard>
      <div className="bg-[#102F35] border border-white/15 rounded-2xl p-6 sm:p-8 text-white shadow-elevated flex flex-col justify-between transition-colors hover:border-[#65A88A]/50">
        <div>
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5 mb-5">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  lifecycle.is_active ? 'bg-[#65A88A]' : 'bg-[#D5A45D]'
                }`}
              />
              <span className="text-[10px] font-mono font-semibold tracking-wider text-white/85 uppercase">
                Flagship Spotlight · {lifecycle.lifecycle_status.replace(/_/g, ' ')}
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#D5A45D] px-3 py-0.5 rounded-full bg-[#D5A45D]/10 border border-[#D5A45D]/35">
              {lifecycle.can_register && spotsLeft > 0
                ? 'Registrations Open'
                : lifecycle.lifecycle_status === 'Completed'
                ? 'Concluded'
                : '3-Day Immersion'}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white font-heading">
              {eventTitle}
            </h3>
            <p className="text-xs sm:text-sm text-[#F5F2E9]/80 leading-relaxed max-w-3xl">
              {eventTagline}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-t border-white/10 pt-4">
            <div className="flex items-center gap-2 text-[#F5F2E9]">
              <Trophy className="h-3.5 w-3.5 text-[#D5A45D] shrink-0" />
              <span className="font-mono text-[11px] truncate">{prizePool}</span>
            </div>
            <div className="flex items-center gap-2 text-[#F5F2E9]">
              <MapPin className="h-3.5 w-3.5 text-[#65A88A] shrink-0" />
              <span className="truncate text-[11px]">{eventVenue}</span>
            </div>
            <div className="flex items-center gap-2 text-[#F5F2E9]">
              <Calendar className="h-3.5 w-3.5 text-[#65A88A] shrink-0" />
              <span className="font-mono text-[11px]">{eventDates}</span>
            </div>
            <div className="flex items-center gap-2 text-[#F5F2E9]">
              <Users className="h-3.5 w-3.5 text-[#65A88A] shrink-0" />
              <span className="font-mono text-[11px]">Team Cap: 2–4</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
              {['AI/ML & Edge', 'CleanTech & Energy', 'AgriTech & Hardware', 'Biomedical Sensors'].map(
                (track, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-0.5 rounded-full bg-white/[0.07] border border-white/15 text-[#F5F2E9]"
                  >
                    {track}
                  </span>
                )
              )}
            </div>
            <span className="text-[11px] font-mono text-white/80">
              <strong className="text-[#D5A45D]">{spotsLeft}</strong> / {totalCapacity} spots left
            </span>
          </div>

          <div className="mt-3 w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#65A88A] to-[#D5A45D] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div suppressHydrationWarning className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
          <MagneticButton>
            {lifecycle.lifecycle_status === 'Completed' ? (
              <Link
                href={`/events/${eventSlug}`}
                className="inline-flex items-center justify-center font-semibold rounded-full bg-white hover:bg-[#F5F2E9] text-[#15191A] text-xs gap-1.5 py-2.5 px-6 transition-all shadow-sm"
              >
                Conclave Concluded · View Highlights →
              </Link>
            ) : lifecycle.lifecycle_status === 'Ongoing' ? (
              <Link
                href={`/events/${eventSlug}`}
                className="inline-flex items-center justify-center font-semibold rounded-full text-xs gap-1.5 bg-[#65A88A] text-[#15191A] hover:bg-white py-2.5 px-6 transition-all"
              >
                Live Now · Event In Progress →
              </Link>
            ) : lifecycle.can_register && spotsLeft > 0 ? (
              <Button variant="white-primary" size="md" onClick={handleOpenRegister} className="text-xs gap-1.5">
                Register Team →
              </Button>
            ) : spotsLeft <= 0 || lifecycle.registration_status === 'Capacity_Full' ? (
              <Button
                variant="white-primary"
                size="md"
                onClick={handleOpenRegister}
                className="text-xs gap-1.5 bg-[#D5A45D] text-[#15191A] hover:bg-white"
              >
                Join Waitlist →
              </Button>
            ) : (
              <Button variant="outline-dark" size="md" disabled className="text-xs opacity-60 cursor-not-allowed">
                Registrations Closed
              </Button>
            )}
          </MagneticButton>

          <Link
            href={`/events/${eventSlug}`}
            className="inline-flex items-center justify-center font-medium rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-white border border-white/20 text-xs py-2.5 px-5 transition-colors"
          >
            Event Details
          </Link>
        </div>
      </div>
    </TiltCard>
  );
}
