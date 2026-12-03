'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  MapPin,
  Users,
  ShieldCheck,
  Lightbulb,
  Wrench,
  Rocket,
  Layers,
  Play,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FlagshipConclaveCard } from '@/components/events/FlagshipConclaveCard';
import { VentureLifecycleStepper } from '@/components/ui/VentureLifecycleStepper';
import { VentureShowcaseGrid } from '@/components/startups/VentureShowcaseGrid';
import { TalentLedger } from '@/components/opportunities/TalentLedger';
import { InnovationTicker } from '@/components/layout/InnovationTicker';
import {
  getHeroConfig,
  DEFAULT_HERO_CONFIG,
  HeroConfig,
  getEvents,
  getStartups,
  getMentors,
  getMakerspaceBays,
  MakerspaceBay,
  MentorMember,
} from '@/lib/data-store';
import { getSiteContent, DEFAULT_SITE_CONTENT, SiteContent } from '@/lib/site-content';
import { EventItem } from '@/types';
import { computeEventLifecycle } from '@/lib/event-manager';
import { ProtectedImage } from '@/components/security/ProtectedImage';
import {
  RevealSection,
  prefersReducedMotion,
  scrollToHomepageSection,
} from '@/components/home/MotionPrimitives';
import { CampusMakerspaceSpotlight } from '@/components/home/CampusMakerspaceSpotlight';
import '@/components/home/homepageMotion.css';

export default function HomePage() {
  const [heroConfig, setHeroConfig] = React.useState<HeroConfig>(DEFAULT_HERO_CONFIG);
  const [siteContent, setSiteContent] = React.useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [publishedEvents, setPublishedEvents] = React.useState<EventItem[]>([]);
  const [bays, setBays] = React.useState<MakerspaceBay[]>([]);
  const [mentors, setMentors] = React.useState<MentorMember[]>([]);
  const [isMounted, setIsMounted] = React.useState(false);
  const [showcaseRevealed, setShowcaseRevealed] = React.useState(false);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  const loadData = React.useCallback(() => {
    setHeroConfig(getHeroConfig());
    setSiteContent(getSiteContent());
    const evts = getEvents().filter(
      (e) =>
        e.publication_status !== 'Draft' &&
        e.publication_status !== 'Unpublished' &&
        e.publication_status !== 'Archived'
    );
    setPublishedEvents(evts);
    getStartups();
    setBays(getMakerspaceBays());
    setMentors(getMentors());
  }, []);

  React.useEffect(() => {
    setIsMounted(true);
    loadData();

    // Respect reduced-motion on cinematic background video
    if (prefersReducedMotion() && videoRef.current) {
      videoRef.current.pause();
    }

    fetch('/api/system-config')
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json?.data) {
          const configData = json.data;
          const currentLocal = getHeroConfig();
          const extraMeta =
            configData.stats && typeof configData.stats === 'object' && !Array.isArray(configData.stats)
              ? configData.stats
              : {};
          const statsList = Array.isArray(configData.stats)
            ? configData.stats
            : Array.isArray(extraMeta.metrics)
            ? extraMeta.metrics
            : currentLocal.stats;

          const freshConfig: HeroConfig = {
            headline: configData.headline || extraMeta.headline || currentLocal.headline,
            subheadline: configData.subheadline || extraMeta.subheadline || currentLocal.subheadline,
            eyebrow: configData.eyebrow || extraMeta.eyebrow || currentLocal.eyebrow,
            primaryCtaText: configData.primary_cta_text || extraMeta.primaryCtaText || currentLocal.primaryCtaText,
            secondaryCtaText: configData.secondary_cta_text || extraMeta.secondaryCtaText || currentLocal.secondaryCtaText,
            endorsements:
              Array.isArray(configData.endorsements) && configData.endorsements.length > 0
                ? configData.endorsements
                : Array.isArray(extraMeta.endorsements) && extraMeta.endorsements.length > 0
                ? extraMeta.endorsements
                : currentLocal.endorsements,
            conclaveTitle: configData.conclave_title || extraMeta.conclaveTitle || currentLocal.conclaveTitle,
            conclaveTagline: configData.conclave_tagline || extraMeta.conclaveTagline || currentLocal.conclaveTagline,
            tickerText: configData.ticker_text || currentLocal.tickerText,
            tickerActive: configData.ticker_active ?? currentLocal.tickerActive,
            tickerUrgent: configData.ticker_urgent ?? currentLocal.tickerUrgent,
            conclaveSpotsTotal: configData.conclave_spots_total ?? currentLocal.conclaveSpotsTotal,
            conclaveSpotsRegistered: configData.conclave_spots_registered ?? currentLocal.conclaveSpotsRegistered,
            conclavePrize: configData.conclave_prize || currentLocal.conclavePrize,
            conclaveDates: configData.conclave_dates || currentLocal.conclaveDates,
            stats: statsList,
          };

          if (typeof window !== 'undefined') {
            localStorage.setItem('edc_hero_config', JSON.stringify(freshConfig));
            if (extraMeta.siteContent) {
              localStorage.setItem('edc_site_content', JSON.stringify(extraMeta.siteContent));
            }
          }
          setHeroConfig(freshConfig);
          if (extraMeta.siteContent) {
            setSiteContent(getSiteContent());
          }
        }
      })
      .catch(() => {});

    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('edc_store_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [loadData]);

  const handleOpenPitchModal = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_pitch_modal'));
    }
  };

  const handleRegisterSpecificEvent = (evt: EventItem) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('open_event_register_modal', { detail: { event: evt } }));
    }
  };

  const handleShowcaseRevealed = React.useCallback(() => {
    setShowcaseRevealed(true);
  }, []);

  const currentHero = isMounted ? heroConfig : DEFAULT_HERO_CONFIG;
  const currentSite = isMounted ? siteContent : DEFAULT_SITE_CONTENT;

  // Preserve admin-customized headlines while defaulting cleanly to Aurora's exact 2-line cadence
  const customHeadline =
    currentHero?.headline &&
    currentHero.headline !== 'Ideas Start Here. Ventures Grow Here.' &&
    currentHero.headline !== DEFAULT_HERO_CONFIG.headline
      ? currentHero.headline
      : null;

  const pillarsOverview = [
    {
      step: '01',
      title: 'Think · Ideation & Discovery',
      summary: 'Design thinking sprints, problem statement validation, and lean canvas bootcamps.',
      href: '/about#catalyst',
      linkLabel: 'Explore Discovery Track',
      icon: Lightbulb,
    },
    {
      step: '02',
      title: 'Build · Prototyping & Labs',
      summary: 'Hands-on Makerspace bay bookings, hardware prototyping, and technical mentor reviews.',
      href: '/about#makerspace',
      linkLabel: 'View Campus Labs',
      icon: Wrench,
    },
    {
      step: '03',
      title: 'Launch · Incubation & Scale',
      summary: 'Patent filing support, co-founder team building, and connections to grants and pitch stages.',
      href: '/startups',
      linkLabel: 'Browse Student Ventures',
      icon: Rocket,
    },
  ];

  const upcomingHomeEvents = publishedEvents.filter((evt) => {
    const lc = computeEventLifecycle(evt, new Date());
    return lc.lifecycle_status !== 'Completed' && lc.lifecycle_status !== 'Cancelled';
  });
  const displayEvents =
    upcomingHomeEvents.length > 0 ? upcomingHomeEvents.slice(0, 4) : publishedEvents.slice(0, 4);

  return (
    <div className="edc-aurora-home flex flex-col min-h-screen bg-[#070D10] text-[#E4ECEF]">
      {/* =========================================================================
          1. AURORA CINEMATIC FULL-SCREEN HERO — EXACT COMPOSITION & ATMOSPHERE
      ========================================================================= */}
      <section className="relative w-full h-[100svh] min-h-[680px] max-h-[1080px] overflow-hidden bg-[#060E12] flex flex-col justify-between">
        {/* Seamless Looping Cinematic Video (Desert, Clouds, Glowing Doorway & Vintage Car) */}
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/images/hero/edc-aurora-poster.jpg"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[64%_center] select-none pointer-events-none"
        >
          <source src="/videos/edc-aurora-hero.mp4" type="video/mp4" />
        </video>

        {/* Cinematic Lighting & Text-Readability Overlays (Matches Aurora Reference) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#051015]/78 via-[#071820]/32 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#040C10]/55 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#070D10] via-[#070D10]/25 to-transparent pointer-events-none"
        />

        {/* Top Spacer for Fixed Transparent Navbar */}
        <div className="h-20 shrink-0" aria-hidden="true" />

        {/* Left-Aligned Hero Content Column */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-14 flex-1 flex items-center">
          <div className="max-w-[560px] space-y-6">
            {/* Glass-Style Trusted-By Badge */}
            <div className="edc-hero-reveal edc-hero-delay-0 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.08] backdrop-blur-md px-3.5 py-1.5 shadow-sm">
              <span className="flex -space-x-1.5" aria-hidden="true">
                <span className="h-4 w-4 rounded-full bg-emerald-500/80 border border-[#0B171D]" />
                <span className="h-4 w-4 rounded-full bg-emerald-400/75 border border-[#0B171D]" />
                <span className="h-4 w-4 rounded-full bg-teal-300/75 border border-[#0B171D]" />
              </span>
              <span className="text-[12px] text-white/80 tracking-tight">
                Trusted by <strong className="font-semibold text-white">HITAM student founders</strong>
              </span>
            </div>

            {/* Large Crisp White Heading */}
            {customHeadline ? (
              <h1
                suppressHydrationWarning
                className="edc-hero-reveal edc-hero-delay-1 text-4xl sm:text-5xl lg:text-[62px] font-semibold tracking-[-0.025em] leading-[1.06] text-white font-heading"
              >
                {customHeadline}
              </h1>
            ) : (
              <h1 className="edc-hero-reveal edc-hero-delay-1 text-4xl sm:text-5xl lg:text-[62px] font-semibold tracking-[-0.025em] leading-[1.06] text-white font-heading">
                Ventures That
                <br />
                Light the Way
              </h1>
            )}

            {/* Supporting Off-White Description */}
            <p className="edc-hero-reveal edc-hero-delay-2 text-[15px] sm:text-[16px] text-white/75 leading-[1.58] max-w-[400px]">
              EDC HITAM helps student founders launch ventures that feel effortless and alive.
            </p>

            {/* Primary Black Pill + Circular Play Secondary CTA */}
            <div className="edc-hero-reveal edc-hero-delay-3 flex items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={handleOpenPitchModal}
                className="edc-cta-motion rounded-full bg-[#0A0B0D] hover:bg-[#17191F] text-white border border-white/10 px-7 py-3.5 text-[13.5px] font-medium shadow-lg cursor-pointer"
              >
                Join EDC
              </button>

              <button
                type="button"
                onClick={() => scrollToHomepageSection('ecosystem')}
                aria-label="Explore EDC"
                title="Explore EDC"
                className="edc-cta-motion h-11 w-11 rounded-full bg-white/[0.16] hover:bg-white/[0.26] border border-white/20 backdrop-blur-md text-white flex items-center justify-center cursor-pointer shadow-md"
              >
                <Play className="h-3.5 w-3.5 fill-white text-white ml-0.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom-Left Social Icons (Exact Footprint & Style from Aurora Reference) */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-14 pb-7 flex items-center justify-between">
          <div className="edc-hero-reveal edc-hero-delay-4 flex items-center gap-2.5">
            {/* X / HITAM Social Hub */}
            <a
              href="https://linktr.ee/hitam_hyd"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="HITAM Social Channels on X"
              title="EDC HITAM · Official Links"
              className="edc-cta-motion h-9 w-9 rounded-full bg-white/[0.10] hover:bg-white/[0.22] border border-white/15 backdrop-blur-md text-white/85 hover:text-white flex items-center justify-center"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>

            {/* LinkedIn / HITAM Social Hub */}
            <a
              href="https://linktr.ee/hitam_hyd"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="HITAM Official LinkedIn & Portal"
              title="HITAM · Official Institutional Links"
              className="edc-cta-motion h-9 w-9 rounded-full bg-white/[0.10] hover:bg-white/[0.22] border border-white/15 backdrop-blur-md text-white/85 hover:text-white flex items-center justify-center text-[11px] font-bold tracking-tight"
            >
              in
            </a>

            {/* Instagram / HITAM Social Hub */}
            <a
              href="https://linktr.ee/hitam_hyd"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="HITAM Official Instagram"
              title="HITAM Instagram · Official Campus Hub"
              className="edc-cta-motion h-9 w-9 rounded-full bg-white/[0.10] hover:bg-white/[0.22] border border-white/15 backdrop-blur-md text-white/85 hover:text-white flex items-center justify-center"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="1.9" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.2" cy="6.8" r="1" className="fill-current stroke-none" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* Live Announcement Ticker Placed Cleanly Below the Full-Bleed Hero Fold */}
      <div id="ecosystem" className="scroll-mt-20">
        <InnovationTicker forceInline />
      </div>

      {/* =========================================================================
          2. FLAGSHIP CONCLAVE & FOUNDRY PATHWAYS (DARK CINEMATIC SYSTEM)
      ========================================================================= */}
      <section
        id="pathways"
        className="scroll-mt-20 py-16 lg:py-20 bg-gradient-to-b from-[#070D10] via-[#091217] to-[#070D10] border-b border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Flagship Conclave Card */}
          <RevealSection>
            <FlagshipConclaveCard />
          </RevealSection>

          <RevealSection>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-emerald-400 font-semibold tracking-wider">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  01 // {currentSite?.homepage.methodology.eyebrow || 'Initiatives & Foundry Methodology'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F3F6F7] font-heading">
                  {currentSite?.homepage.methodology.title || 'From Classroom Prototypes to Campus Startups'}
                </h2>
                <p className="text-xs sm:text-sm text-[#9CB0B8] leading-relaxed">
                  {currentSite?.homepage.methodology.description ||
                    'A structured campus innovation pathway taking student builders from early discovery and prototyping sprints to formal venture incubation.'}
                </p>
              </div>
              <Link
                href="/about"
                className="group edc-cta-motion text-xs font-mono font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 shrink-0"
              >
                <span>Explore Incubation Framework</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </RevealSection>

          {/* 3-Pillar Initiative Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {pillarsOverview.map((pillar, idx) => {
              const IconComponent = pillar.icon;
              return (
                <RevealSection key={pillar.step} delayMs={idx * 75}>
                  <div className="edc-editorial-card h-full p-6 rounded-2xl border border-white/10 bg-[#0C1519] flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <span className="text-[11px] font-mono font-semibold text-emerald-400 uppercase tracking-wider">
                          Track {pillar.step}
                        </span>
                        <div className="p-2 rounded-xl bg-white/[0.05] border border-white/10 text-emerald-400">
                          <IconComponent className="h-4 w-4" />
                        </div>
                      </div>
                      <h3 className="text-base font-semibold text-[#F3F6F7] font-heading">
                        {pillar.title}
                      </h3>
                      <p className="text-xs text-[#9CB0B8] leading-relaxed">
                        {pillar.summary}
                      </p>
                    </div>
                    <Link
                      href={pillar.href}
                      className="group inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#F3F6F7] hover:text-emerald-300 pt-2 transition-colors"
                    >
                      <span>{pillar.linkLabel}</span>
                      <ArrowRight className="h-3 w-3 text-emerald-400 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </RevealSection>
              );
            })}
          </div>

          <RevealSection delayMs={100}>
            <div className="p-6 sm:p-8 rounded-2xl border border-white/10 bg-[#0C1519] shadow-lg">
              <VentureLifecycleStepper />
            </div>
          </RevealSection>
        </div>
      </section>

      {/* =========================================================================
          3. CAMPUS MAKERSPACE INFRASTRUCTURE
      ========================================================================= */}
      <CampusMakerspaceSpotlight bays={bays} />

      {/* =========================================================================
          4. EVENTS & FLAGSHIP CONCLAVES
      ========================================================================= */}
      <section
        id="events"
        className="scroll-mt-20 py-16 lg:py-20 bg-[#070D10] border-b border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-emerald-400 font-semibold tracking-wider mb-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  03 // Campus Calendar &amp; Conclaves
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F3F6F7] font-heading">
                  Events, Workshops &amp; Hackathons
                </h2>
                <p className="text-xs sm:text-sm text-[#9CB0B8] mt-1">
                  Official summits, design thinking workshops, and prototyping sprints hosted at HITAM.
                </p>
              </div>
              <Link
                href="/events"
                className="group edc-cta-motion text-xs font-mono font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 shrink-0"
              >
                <span>View All Events &amp; Gallery</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </RevealSection>

          {displayEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {displayEvents.map((evt, idx) => {
                const lc = computeEventLifecycle(evt, new Date());
                const mediaSrc = evt.banner_url || evt.poster_url;
                const canRegister =
                  lc.can_register &&
                  lc.lifecycle_status !== 'Completed' &&
                  lc.lifecycle_status !== 'Cancelled';

                return (
                  <RevealSection key={evt.id} delayMs={idx * 70}>
                    <div className="edc-editorial-card h-full rounded-2xl border border-white/10 bg-[#0C1519] flex flex-col justify-between overflow-hidden shadow-md">
                      {mediaSrc && (
                        <Link
                          href={`/events/${evt.slug}`}
                          className="edc-card-image block relative aspect-[16/8] w-full overflow-hidden bg-[#060D10] border-b border-white/10"
                        >
                          <ProtectedImage
                            src={mediaSrc}
                            alt={evt.title}
                            objectFit="cover"
                            aspectRatioClass="w-full h-full"
                            showWatermark={false}
                            enableAntiCapture={true}
                          />
                        </Link>
                      )}

                      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                            <span className="text-[11px] font-mono font-semibold text-[#F3F6F7] flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                              {evt.start_time && !isNaN(new Date(evt.start_time).getTime())
                                ? new Date(evt.start_time).toLocaleDateString('en-IN', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })
                                : 'Schedule TBA'}
                            </span>
                            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 text-emerald-300 font-semibold uppercase">
                              {lc.lifecycle_status.replace(/_/g, ' ')}
                            </span>
                          </div>

                          <h3 className="text-base sm:text-lg font-semibold text-[#F3F6F7] font-heading">
                            {evt.title}
                          </h3>
                          <p className="text-xs text-[#9CB0B8] line-clamp-2 leading-relaxed">
                            {evt.tagline || evt.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-3 text-[11px] font-mono text-[#7F939C] min-w-0 truncate">
                            <span className="flex items-center gap-1 truncate">
                              <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                              {evt.venue || 'HITAM Campus'}
                            </span>
                            <span className="hidden sm:inline text-white/20">·</span>
                            <span className="hidden sm:flex items-center gap-1 shrink-0">
                              <Users className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                              Cap {evt.max_registrations}
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            {canRegister && (
                              <button
                                type="button"
                                onClick={() => handleRegisterSpecificEvent(evt)}
                                className="edc-cta-motion px-4 py-1.5 rounded-full bg-white hover:bg-white/90 text-[#0B0F12] text-[11px] font-semibold cursor-pointer"
                              >
                                Register
                              </button>
                            )}
                            <Link
                              href={`/events/${evt.slug}`}
                              className="group inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-400 hover:text-emerald-300 transition-colors shrink-0"
                            >
                              <span>Details</span>
                              <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </RevealSection>
                );
              })}
            </div>
          ) : (
            <RevealSection>
              <div className="rounded-2xl border border-dashed border-white/15 bg-[#0C1519] p-10 text-center space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold block">
                  Events Registry
                </span>
                <h3 className="text-base font-semibold text-[#F3F6F7] font-heading">
                  Upcoming Conclaves &amp; Workshops Will Appear Here
                </h3>
                <p className="text-xs text-[#9CB0B8] max-w-md mx-auto leading-relaxed">
                  Browse the Events Directory to review concluded conclaves, session schedules, and our campus prototyping gallery.
                </p>
                <div className="pt-2">
                  <Link
                    href="/events"
                    className="edc-cta-motion inline-flex items-center gap-1.5 px-5 py-2 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-white"
                  >
                    Open Events Directory <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </RevealSection>
          )}
        </div>
      </section>

      {/* =========================================================================
          5. STARTUP PORTFOLIO SHOWCASE — "BORN IN HITAM LABS"
      ========================================================================= */}
      <section
        id="ventures"
        className="scroll-mt-20 py-16 lg:py-20 bg-gradient-to-b from-[#070D10] via-[#091217] to-[#070D10] border-b border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/[0.08]">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-emerald-400 font-semibold tracking-wider">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  04 // {currentSite?.homepage.portfolioSection.eyebrow || 'Catalyst Incubation Directory'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F3F6F7] font-heading">
                  {currentSite?.homepage.portfolioSection.title || 'Born in HITAM Labs'}
                </h2>
                <p className="text-xs sm:text-sm text-[#9CB0B8] leading-relaxed">
                  Student-founded software and hardware teams moving through discovery, prototyping, and campus incubation cohorts with full founder IP ownership.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  variant="white-primary"
                  size="sm"
                  onClick={handleOpenPitchModal}
                  className="edc-cta-motion text-xs gap-1.5"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Apply to Catalyst Cohort
                </Button>
                <Link
                  href="/startups"
                  className="group edc-cta-motion text-xs font-mono font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                >
                  <span>{currentSite?.homepage.portfolioSection.linkText || 'Explore All Incubated Ventures'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </RevealSection>

          <RevealSection delayMs={90} onRevealed={handleShowcaseRevealed}>
            <div
              className="edc-showcase-scope"
              data-revealed={showcaseRevealed ? 'true' : 'false'}
            >
              <VentureShowcaseGrid />
            </div>
          </RevealSection>
        </div>
      </section>

      {/* =========================================================================
          6. OPPORTUNITIES & TALENT NETWORK
      ========================================================================= */}
      <section
        id="opportunities"
        className="scroll-mt-20 py-16 lg:py-20 bg-[#070D10] border-b border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-emerald-400 font-semibold tracking-wider mb-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  05 // {currentSite?.homepage.talentSection.eyebrow || 'Student Builder Network'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F3F6F7] font-heading">
                  {currentSite?.homepage.talentSection.title || 'Open Co-Founder & Technical Roles'}
                </h2>
                <p className="text-xs sm:text-sm text-[#9CB0B8] mt-1">
                  {currentSite?.homepage.talentSection.description ||
                    'Incubated campus startups recruiting student engineers, CAD designers, and product leads.'}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="group edc-cta-motion text-xs font-mono font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 shrink-0"
              >
                <span>{currentSite?.homepage.talentSection.linkText || 'View All Roles & Grants'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </RevealSection>

          <RevealSection delayMs={90}>
            <TalentLedger />
          </RevealSection>
        </div>
      </section>

      {/* =========================================================================
          7. GOVERNANCE, MENTORS & STUDENT BOARD
      ========================================================================= */}
      <section
        id="governance"
        className="scroll-mt-20 py-16 lg:py-20 bg-gradient-to-b from-[#070D10] via-[#091217] to-[#070D10] border-b border-white/[0.08]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-emerald-400 font-semibold tracking-wider mb-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  06 // Leadership &amp; Mentorship
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F3F6F7] font-heading">
                  Governance &amp; Steering Board
                </h2>
                <p className="text-xs sm:text-sm text-[#9CB0B8] mt-1">
                  Guided by HITAM faculty coordinators, industry mentors, and an elected student executive committee.
                </p>
              </div>
              <Link
                href="/team"
                className="group edc-cta-motion text-xs font-mono font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 shrink-0"
              >
                <span>Meet the Full Team</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </RevealSection>

          {mentors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {mentors.slice(0, 4).map((member, idx) => (
                <RevealSection key={member.id} delayMs={idx * 70}>
                  <div className="edc-editorial-card h-full p-5 rounded-2xl border border-white/10 bg-[#0C1519] space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="edc-card-image h-12 w-12 rounded-xl border border-white/15 bg-[#070D10] text-white font-semibold text-xs flex items-center justify-center shrink-0 overflow-hidden">
                        {member.image ? (
                          <ProtectedImage
                            src={member.image}
                            alt={member.name}
                            objectFit="cover"
                            aspectRatioClass="w-12 h-12"
                            showWatermark={false}
                            enableAntiCapture={true}
                          />
                        ) : (
                          <span>
                            {member.name
                              .split(' ')
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono font-semibold uppercase text-emerald-400 block truncate">
                          {member.category}
                        </span>
                        <h3 className="text-sm font-semibold text-[#F3F6F7] font-heading truncate">
                          {member.name}
                        </h3>
                      </div>
                    </div>
                    <div className="space-y-0.5 pt-2 border-t border-white/10">
                      <p className="text-xs font-medium text-[#E4ECEF]">{member.role}</p>
                      <p className="text-[11px] font-mono text-[#7F939C] truncate">
                        {member.affiliation || member.department}
                      </p>
                    </div>
                  </div>
                </RevealSection>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <RevealSection delayMs={0}>
                <div className="edc-editorial-card p-6 rounded-2xl border border-white/10 bg-[#0C1519] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-400">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Faculty Advisory &amp; Incubation Senate</span>
                  </div>
                  <p className="text-xs text-[#9CB0B8] leading-relaxed">
                    Academic coordinators and industry advisors overseeing Catalyst venture reviews, patent filing guidance, and campus makerspace safety.
                  </p>
                </div>
              </RevealSection>
              <RevealSection delayMs={80}>
                <div className="edc-editorial-card p-6 rounded-2xl border border-white/10 bg-[#0C1519] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-400">
                    <Users className="h-4 w-4" />
                    <span>Student Steering Committee</span>
                  </div>
                  <p className="text-xs text-[#9CB0B8] leading-relaxed">
                    Student operations, event engineering, community outreach, and startup cohort leads coordinating day-to-day EDC initiatives.
                  </p>
                </div>
              </RevealSection>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          8. INSTITUTIONAL CONVERSION BANNER
      ========================================================================= */}
      <section className="relative overflow-hidden bg-[#0A1418] text-[#F3F6F7] py-16 border-b border-white/[0.08]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[36rem] rounded-full bg-emerald-500/[0.08] blur-3xl"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#F3F6F7] font-heading tracking-tight">
                  {currentSite?.homepage.ctaBanner.title || 'Have a Problem You Want to Solve?'}
                </h2>
                <p className="text-xs sm:text-sm text-[#9CB0B8] leading-relaxed">
                  {currentSite?.homepage.ctaBanner.description ||
                    'We back student founders from their earliest whiteboard schematics to incorporation. Intellectual property remains 100% student-owned under the EDC Charter.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  variant="white-primary"
                  size="lg"
                  onClick={handleOpenPitchModal}
                  className="group edc-cta-motion text-xs gap-2"
                >
                  <Sparkles className="h-4 w-4 text-emerald-600 transition-transform duration-200 group-hover:scale-110" />
                  {currentSite?.homepage.ctaBanner.buttonText || 'Join EDC · Submit Idea'}
                </Button>
                <Link
                  href="/contact"
                  className="edc-cta-motion inline-flex items-center justify-center rounded-full border border-white/20 bg-white/[0.05] hover:bg-white/[0.12] px-5 py-3 text-xs font-semibold text-white"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
