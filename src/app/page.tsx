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
import { CinematicIntro } from '@/components/motion/CinematicIntro';
import {
  KineticHeading,
  MaskedReveal,
  ImageMaskReveal,
  MagneticButton,
  TiltCard,
  HeroSpotlightLayer,
} from '@/components/motion/MotionPrimitives';
import { prefersReducedMotion, scrollToSection } from '@/components/motion/MotionSystemProvider';
import { CampusMakerspaceSpotlight } from '@/components/home/CampusMakerspaceSpotlight';
import '@/components/home/homepageMotion.css';

export default function HomePage() {
  const [heroConfig, setHeroConfig] = React.useState<HeroConfig>(DEFAULT_HERO_CONFIG);
  const [siteContent, setSiteContent] = React.useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [publishedEvents, setPublishedEvents] = React.useState<EventItem[]>([]);
  const [startupsCount, setStartupsCount] = React.useState<number>(0);
  const [bays, setBays] = React.useState<MakerspaceBay[]>([]);
  const [mentors, setMentors] = React.useState<MentorMember[]>([]);
  const [isMounted, setIsMounted] = React.useState(false);
  const [introDone, setIntroDone] = React.useState(false);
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
    setStartupsCount(getStartups().length);
    setBays(getMakerspaceBays());
    setMentors(getMentors());
  }, []);

  React.useEffect(() => {
    setIsMounted(true);
    loadData();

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

  const currentHero = isMounted ? heroConfig : DEFAULT_HERO_CONFIG;
  const currentSite = isMounted ? siteContent : DEFAULT_SITE_CONTENT;
  const baysCount = bays.length || 6;

  // Real dynamic institutional metrics without unverified stats
  const verifiedHighlights = [
    {
      label: 'Campus Calendar',
      value: publishedEvents.length > 0 ? `${publishedEvents.length} Active` : 'Annual Track',
      detail: 'Conclaves, hackathons & workshops',
    },
    {
      label: 'Venture Foundry',
      value: startupsCount > 0 ? `${startupsCount} Ventures` : 'Catalyst Cohort',
      detail: 'Student-founded incubations',
    },
    {
      label: 'Makerspace Facility',
      value: `${baysCount} Lab Bays`,
      detail: 'IoT, Robotics, PCB & Edge AI',
    },
    {
      label: 'Founder IP Charter',
      value: '100% Student IP',
      detail: 'Zero upfront equity taken',
    },
  ];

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
    <div className="flex flex-col min-h-screen bg-[#15191A] text-white">
      {/* Brief Golden Portal Opening Sequence (Session-Level + Instant Skip) */}
      <CinematicIntro onComplete={() => setIntroDone(true)} />

      {/* =========================================================================
          0. EXACT AURORA HERO COMPOSITION — CINEMATIC VIDEO & CONTENT LAYOUT
      ========================================================================= */}
      <section className="relative w-full h-[100svh] min-h-[680px] max-h-[1080px] overflow-hidden bg-[#102F35] flex flex-col justify-between">
        {/* Clean Background-Only Cinematic Video (Desert, Clouds, Golden Doorway, Vintage Car) */}
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/images/hero/edc-aurora-poster.jpg"
          aria-hidden="true"
          className="edc-hero-video-motion absolute inset-0 h-full w-full object-cover object-[64%_center] select-none pointer-events-none"
        >
          <source src="/videos/edc-aurora-hero.mp4" type="video/mp4" />
        </video>

        {/* Cursor-Reactive Subtle Golden-Sand & Emerald Atmosphere */}
        <HeroSpotlightLayer />

        {/* Atmospheric Overlays Preserving Doorway Glow & Car Silhouette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#102F35]/80 via-[#102F35]/35 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#15191A]/55 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#15191A]/65 via-[#15191A]/20 to-transparent pointer-events-none"
        />

        {/* Top Header Spacer */}
        <div className="h-20 shrink-0" aria-hidden="true" />

        {/* Left-Aligned Hero Content Matching Exact Reference Alignment */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-14 flex-1 flex items-center">
          <div className="max-w-[580px] space-y-6">
            {/* Glass-Style Badge with 3 Overlapping Muted-Emerald Spheres */}
            <MaskedReveal immediate delay={introDone ? 0.05 : 0.1}>
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.08] backdrop-blur-md px-3.5 py-1.5 shadow-sm">
                <span className="flex -space-x-1.5" aria-hidden="true">
                  <span className="h-4 w-4 rounded-full bg-[#65A88A] border border-[#102F35]" />
                  <span className="h-4 w-4 rounded-full bg-[#65A88A]/80 border border-[#102F35]" />
                  <span className="h-4 w-4 rounded-full bg-[#D5A45D]/85 border border-[#102F35]" />
                </span>
                <span className="text-[11.5px] font-medium tracking-wide text-white/90">
                  EMPOWERING STUDENT INNOVATORS
                </span>
              </div>
            </MaskedReveal>

            {/* Kinetic Masked Heading — Large White Typography */}
            <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-semibold tracking-[-0.025em] leading-[1.04] text-white font-heading">
              <KineticHeading as="span" immediate delay={0.12} className="inline-block">
                WHERE IDEAS
              </KineticHeading>
              <br />
              <KineticHeading as="span" immediate delay={0.28} className="inline-block">
                BECOME IMPACT.
              </KineticHeading>
            </h1>

            {/* Supporting Off-White Description */}
            <MaskedReveal immediate delay={0.38}>
              <p className="text-[15px] sm:text-[16px] text-white/80 leading-[1.58] max-w-[440px]">
                {currentHero?.subheadline && currentHero.subheadline !== DEFAULT_HERO_CONFIG.subheadline
                  ? currentHero.subheadline
                  : 'Empowering student innovators, nurturing entrepreneurial minds and transforming ideas into meaningful ventures at HITAM.'}
              </p>
            </MaskedReveal>

            {/* Magnetic Black Pill Primary CTA + Circular Play Secondary Button */}
            <MaskedReveal immediate delay={0.46}>
              <div className="flex items-center gap-3.5 pt-1">
                <MagneticButton>
                  <button
                    type="button"
                    onClick={handleOpenPitchModal}
                    className="rounded-full bg-[#15191A] hover:bg-[#1E2426] text-white border border-white/15 px-7 py-3.5 text-[13px] font-semibold tracking-wider uppercase shadow-lg transition-all duration-200 active:scale-[0.98] cursor-pointer"
                  >
                    JOIN EDC
                  </button>
                </MagneticButton>

                <MagneticButton strength={0.3}>
                  <button
                    type="button"
                    onClick={() => scrollToSection('ecosystem')}
                    aria-label="EXPLORE EDC"
                    title="EXPLORE EDC"
                    className="h-11 w-11 rounded-full bg-white/[0.16] hover:bg-white/[0.28] border border-white/25 backdrop-blur-md text-white flex items-center justify-center shadow-md transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-white text-white ml-0.5" />
                  </button>
                </MagneticButton>
              </div>
            </MaskedReveal>
          </div>
        </div>

        {/* Bottom-Left Circular Glass Social Icons */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-14 pb-7 flex items-center justify-between">
          <MaskedReveal immediate delay={0.54}>
            <div className="flex items-center gap-2.5">
              <a
                href="https://linktr.ee/hitam_hyd"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HITAM Official X"
                title="HITAM Social Channels"
                className="h-9 w-9 rounded-full bg-white/[0.12] hover:bg-white/[0.24] border border-white/20 backdrop-blur-md text-white/90 hover:text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              <a
                href="https://linktr.ee/hitam_hyd"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HITAM Official LinkedIn"
                title="HITAM Institutional Hub"
                className="h-9 w-9 rounded-full bg-white/[0.12] hover:bg-white/[0.24] border border-white/20 backdrop-blur-md text-white/90 hover:text-white flex items-center justify-center text-[11px] font-bold tracking-tight transition-all duration-200 hover:-translate-y-0.5"
              >
                in
              </a>

              <a
                href="https://linktr.ee/hitam_hyd"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HITAM Official Instagram"
                title="HITAM Instagram"
                className="h-9 w-9 rounded-full bg-white/[0.12] hover:bg-white/[0.24] border border-white/20 backdrop-blur-md text-white/90 hover:text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="1.9" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.2" cy="6.8" r="1" className="fill-current stroke-none" />
                </svg>
              </a>
            </div>
          </MaskedReveal>
        </div>
      </section>

      {/* =========================================================================
          1. WARM IVORY SECTION (#F5F2E9) — LIVE TICKER, STATS & FLAGSHIP CONCLAVE
      ========================================================================= */}
      <div id="ecosystem" className="scroll-mt-20">
        <InnovationTicker forceInline />
      </div>

      <section className="py-16 lg:py-20 bg-[#F5F2E9] text-[#15191A] border-b border-[#15191A]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Verified Institutional Highlights Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-8 border-b border-[#15191A]/10">
            {verifiedHighlights.map((item, idx) => (
              <MaskedReveal key={idx} delay={idx * 0.06}>
                <div className="border-l-2 border-[#65A88A] pl-4 space-y-1">
                  <span
                    suppressHydrationWarning
                    className="text-xl sm:text-2xl font-semibold font-heading text-[#15191A] block tracking-tight"
                  >
                    {item.value}
                  </span>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#102F35] font-semibold block">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-[#424B4D] hidden sm:block leading-snug">
                    {item.detail}
                  </span>
                </div>
              </MaskedReveal>
            ))}
          </div>

          <MaskedReveal>
            <FlagshipConclaveCard />
          </MaskedReveal>
        </div>
      </section>

      {/* =========================================================================
          2. DEEP CINEMATIC TEAL SECTION (#102F35) — FOUNDRY PATHWAYS & METHODOLOGY
      ========================================================================= */}
      <section
        id="pathways"
        className="scroll-mt-20 py-20 lg:py-24 bg-[#102F35] text-white border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-[#65A88A] font-semibold tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D5A45D]" />
                01 // {currentSite?.homepage.methodology.eyebrow || 'Initiatives & Foundry Methodology'}
              </span>
              <KineticHeading
                as="h2"
                className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white font-heading"
              >
                {currentSite?.homepage.methodology.title || 'From Classroom Prototypes to Campus Startups'}
              </KineticHeading>
              <MaskedReveal delay={0.1}>
                <p className="text-xs sm:text-sm text-[#F5F2E9]/80 leading-relaxed">
                  {currentSite?.homepage.methodology.description ||
                    'A structured campus innovation pathway taking student builders from early discovery and prototyping sprints to formal venture incubation.'}
                </p>
              </MaskedReveal>
            </div>
            <Link
              href="/about"
              className="group text-xs font-mono font-semibold text-[#D5A45D] hover:text-white flex items-center gap-1 shrink-0 transition-colors"
            >
              <span>Explore Incubation Framework</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {pillarsOverview.map((pillar, idx) => {
              const IconComponent = pillar.icon;
              return (
                <MaskedReveal key={pillar.step} delay={0.08 * idx}>
                  <TiltCard className="h-full">
                    <div className="h-full p-6 rounded-2xl border border-white/15 bg-[#15191A] hover:border-[#65A88A] flex flex-col justify-between space-y-4 transition-colors shadow-card">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                          <span className="text-[11px] font-mono font-semibold text-[#65A88A] uppercase tracking-wider">
                            Track {pillar.step}
                          </span>
                          <div className="p-2 rounded-xl bg-[#102F35] border border-white/10 text-[#D5A45D]">
                            <IconComponent className="h-4 w-4" />
                          </div>
                        </div>
                        <h3 className="text-base font-semibold text-white font-heading">
                          {pillar.title}
                        </h3>
                        <p className="text-xs text-[#F5F2E9]/75 leading-relaxed">{pillar.summary}</p>
                      </div>
                      <Link
                        href={pillar.href}
                        className="group inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-white hover:text-[#65A88A] pt-2 transition-colors"
                      >
                        <span>{pillar.linkLabel}</span>
                        <ArrowRight className="h-3 w-3 text-[#65A88A] transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </TiltCard>
                </MaskedReveal>
              );
            })}
          </div>

          <MaskedReveal delay={0.12}>
            <div className="p-6 sm:p-8 rounded-2xl border border-white/15 bg-[#15191A] shadow-elevated">
              <VentureLifecycleStepper />
            </div>
          </MaskedReveal>
        </div>
      </section>

      {/* =========================================================================
          3. WARM IVORY SECTION (#F5F2E9) — CAMPUS MAKERSPACE INFRASTRUCTURE
      ========================================================================= */}
      <CampusMakerspaceSpotlight bays={bays} />

      {/* =========================================================================
          4. CHARCOAL SECTION (#15191A) — EVENTS, WORKSHOPS & HACKATHONS
      ========================================================================= */}
      <section
        id="events"
        className="scroll-mt-20 py-20 lg:py-24 bg-[#15191A] text-white border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-[#65A88A] font-semibold tracking-wider mb-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D5A45D]" />
                03 // Campus Calendar &amp; Conclaves
              </span>
              <KineticHeading
                as="h2"
                className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white font-heading"
              >
                Events, Workshops & Hackathons
              </KineticHeading>
              <MaskedReveal delay={0.1}>
                <p className="text-xs sm:text-sm text-[#F5F2E9]/75 mt-1">
                  Official summits, design thinking workshops, and prototyping sprints hosted at HITAM.
                </p>
              </MaskedReveal>
            </div>
            <Link
              href="/events"
              className="group text-xs font-mono font-semibold text-[#D5A45D] hover:text-white flex items-center gap-1 shrink-0 transition-colors"
            >
              <span>View All Events &amp; Gallery</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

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
                  <MaskedReveal key={evt.id} delay={idx * 0.08}>
                    <TiltCard className="h-full">
                      <div className="h-full rounded-2xl border border-white/10 bg-[#102F35] hover:border-[#65A88A]/60 flex flex-col justify-between overflow-hidden shadow-card transition-colors">
                        {mediaSrc && (
                          <Link href={`/events/${evt.slug}`} className="block w-full border-b border-white/10">
                            <ImageMaskReveal className="aspect-[16/8] w-full bg-[#15191A]">
                              <ProtectedImage
                                src={mediaSrc}
                                alt={evt.title}
                                objectFit="cover"
                                aspectRatioClass="w-full h-full"
                                showWatermark={false}
                                enableAntiCapture={true}
                              />
                            </ImageMaskReveal>
                          </Link>
                        )}

                        <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                              <span className="text-[11px] font-mono font-semibold text-white flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-[#65A88A]" />
                                {evt.start_time && !isNaN(new Date(evt.start_time).getTime())
                                  ? new Date(evt.start_time).toLocaleDateString('en-IN', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric',
                                    })
                                  : 'Schedule TBA'}
                              </span>
                              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-[#65A88A]/40 bg-[#65A88A]/15 text-[#F5F2E9] font-semibold uppercase">
                                {lc.lifecycle_status.replace(/_/g, ' ')}
                              </span>
                            </div>

                            <h3 className="text-base sm:text-lg font-semibold text-white font-heading">
                              {evt.title}
                            </h3>
                            <p className="text-xs text-[#F5F2E9]/75 line-clamp-2 leading-relaxed">
                              {evt.tagline || evt.description}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-3 text-[11px] font-mono text-white/65 min-w-0 truncate">
                              <span className="flex items-center gap-1 truncate">
                                <MapPin className="h-3.5 w-3.5 text-[#65A88A] shrink-0" />
                                {evt.venue || 'HITAM Campus'}
                              </span>
                              <span className="hidden sm:inline text-white/25">·</span>
                              <span className="hidden sm:flex items-center gap-1 shrink-0">
                                <Users className="h-3.5 w-3.5 text-[#D5A45D] shrink-0" />
                                Cap {evt.max_registrations}
                              </span>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              {canRegister && (
                                <MagneticButton>
                                  <button
                                    type="button"
                                    onClick={() => handleRegisterSpecificEvent(evt)}
                                    className="px-4 py-1.5 rounded-full bg-white hover:bg-[#F5F2E9] text-[#15191A] text-[11px] font-semibold cursor-pointer transition-colors"
                                  >
                                    Register
                                  </button>
                                </MagneticButton>
                              )}
                              <Link
                                href={`/events/${evt.slug}`}
                                className="group inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#65A88A] hover:text-white transition-colors shrink-0"
                              >
                                <span>Details</span>
                                <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </TiltCard>
                  </MaskedReveal>
                );
              })}
            </div>
          ) : (
            <MaskedReveal>
              <div className="rounded-2xl border border-dashed border-white/20 bg-[#102F35] p-10 text-center space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#65A88A] font-semibold block">
                  Events Registry
                </span>
                <h3 className="text-base font-semibold text-white font-heading">
                  Upcoming Conclaves &amp; Workshops Will Appear Here
                </h3>
                <p className="text-xs text-[#F5F2E9]/75 max-w-md mx-auto leading-relaxed">
                  Browse the Events Directory to review concluded conclaves, session schedules, and our campus prototyping gallery.
                </p>
                <div className="pt-2">
                  <Link
                    href="/events"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#15191A] hover:bg-[#F5F2E9] text-xs font-semibold transition-colors"
                  >
                    Open Events Directory <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </MaskedReveal>
          )}
        </div>
      </section>

      {/* =========================================================================
          5. WARM IVORY SECTION (#F5F2E9) — STARTUP SHOWCASE "BORN IN HITAM LABS"
      ========================================================================= */}
      <section
        id="ventures"
        className="scroll-mt-20 py-20 lg:py-24 bg-[#F5F2E9] text-[#15191A] border-b border-[#15191A]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#15191A]/10">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-[#102F35] font-semibold tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-[#65A88A]" />
                04 // {currentSite?.homepage.portfolioSection.eyebrow || 'Catalyst Incubation Directory'}
              </span>
              <KineticHeading
                as="h2"
                className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#15191A] font-heading"
              >
                {currentSite?.homepage.portfolioSection.title || 'Born in HITAM Labs'}
              </KineticHeading>
              <MaskedReveal delay={0.1}>
                <p className="text-xs sm:text-sm text-[#424B4D] leading-relaxed">
                  Student-founded software and hardware teams moving through discovery, prototyping, and campus incubation cohorts with full founder IP ownership.
                </p>
              </MaskedReveal>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <MagneticButton>
                <Button variant="primary" size="sm" onClick={handleOpenPitchModal} className="text-xs gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#65A88A]" />
                  Apply to Catalyst Cohort
                </Button>
              </MagneticButton>
              <Link
                href="/startups"
                className="group text-xs font-mono font-semibold text-[#102F35] hover:text-[#65A88A] flex items-center gap-1 transition-colors"
              >
                <span>{currentSite?.homepage.portfolioSection.linkText || 'Explore All Incubated Ventures'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          <VentureShowcaseGrid />
        </div>
      </section>

      {/* =========================================================================
          6. DEEP CINEMATIC TEAL SECTION (#102F35) — TALENT NETWORK
      ========================================================================= */}
      <section
        id="opportunities"
        className="scroll-mt-20 py-20 lg:py-24 bg-[#102F35] text-white border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-[#65A88A] font-semibold tracking-wider mb-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D5A45D]" />
                05 // {currentSite?.homepage.talentSection.eyebrow || 'Student Builder Network'}
              </span>
              <KineticHeading
                as="h2"
                className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white font-heading"
              >
                {currentSite?.homepage.talentSection.title || 'Open Co-Founder & Technical Roles'}
              </KineticHeading>
              <MaskedReveal delay={0.1}>
                <p className="text-xs sm:text-sm text-[#F5F2E9]/75 mt-1">
                  {currentSite?.homepage.talentSection.description ||
                    'Incubated campus startups recruiting student engineers, CAD designers, and product leads.'}
                </p>
              </MaskedReveal>
            </div>
            <Link
              href="/opportunities"
              className="group text-xs font-mono font-semibold text-[#D5A45D] hover:text-white flex items-center gap-1 shrink-0 transition-colors"
            >
              <span>{currentSite?.homepage.talentSection.linkText || 'View All Roles & Grants'}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <MaskedReveal delay={0.1}>
            <TalentLedger />
          </MaskedReveal>
        </div>
      </section>

      {/* =========================================================================
          7. WARM IVORY SECTION (#F5F2E9) — GOVERNANCE & STEERING BOARD
      ========================================================================= */}
      <section
        id="governance"
        className="scroll-mt-20 py-20 lg:py-24 bg-[#F5F2E9] text-[#15191A] border-b border-[#15191A]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#15191A]/10">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-[#102F35] font-semibold tracking-wider mb-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#65A88A]" />
                06 // Leadership &amp; Mentorship
              </span>
              <KineticHeading
                as="h2"
                className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#15191A] font-heading"
              >
                Governance & Steering Board
              </KineticHeading>
              <MaskedReveal delay={0.1}>
                <p className="text-xs sm:text-sm text-[#424B4D] mt-1">
                  Guided by HITAM faculty coordinators, industry mentors, and an elected student executive committee.
                </p>
              </MaskedReveal>
            </div>
            <Link
              href="/team"
              className="group text-xs font-mono font-semibold text-[#102F35] hover:text-[#65A88A] flex items-center gap-1 shrink-0 transition-colors"
            >
              <span>Meet the Full Team</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {mentors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {mentors.slice(0, 4).map((member, idx) => (
                <MaskedReveal key={member.id} delay={0.07 * idx}>
                  <TiltCard className="h-full">
                    <div className="h-full p-5 rounded-2xl border border-[#15191A]/10 bg-white hover:border-[#65A88A] space-y-3 shadow-subtle transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-xl border border-[#15191A]/15 bg-[#102F35] text-white font-semibold text-xs flex items-center justify-center shrink-0 overflow-hidden">
                          {member.image ? (
                            <ImageMaskReveal className="w-12 h-12 rounded-xl">
                              <ProtectedImage
                                src={member.image}
                                alt={member.name}
                                objectFit="cover"
                                aspectRatioClass="w-12 h-12"
                                showWatermark={false}
                                enableAntiCapture={true}
                              />
                            </ImageMaskReveal>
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
                          <span className="text-[10px] font-mono font-semibold uppercase text-[#65A88A] block truncate">
                            {member.category}
                          </span>
                          <h3 className="text-sm font-semibold text-[#15191A] font-heading truncate">
                            {member.name}
                          </h3>
                        </div>
                      </div>
                      <div className="space-y-0.5 pt-2 border-t border-[#15191A]/10">
                        <p className="text-xs font-medium text-[#15191A]">{member.role}</p>
                        <p className="text-[11px] font-mono text-[#424B4D] truncate">
                          {member.affiliation || member.department}
                        </p>
                      </div>
                    </div>
                  </TiltCard>
                </MaskedReveal>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MaskedReveal>
                <TiltCard>
                  <div className="p-6 rounded-2xl border border-[#15191A]/10 bg-white space-y-2 shadow-subtle">
                    <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#102F35]">
                      <ShieldCheck className="h-4 w-4 text-[#65A88A]" />
                      <span>Faculty Advisory &amp; Incubation Senate</span>
                    </div>
                    <p className="text-xs text-[#424B4D] leading-relaxed">
                      Academic coordinators and industry advisors overseeing Catalyst venture reviews, patent filing guidance, and campus makerspace safety.
                    </p>
                  </div>
                </TiltCard>
              </MaskedReveal>
              <MaskedReveal delay={0.08}>
                <TiltCard>
                  <div className="p-6 rounded-2xl border border-[#15191A]/10 bg-white space-y-2 shadow-subtle">
                    <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#102F35]">
                      <Users className="h-4 w-4 text-[#65A88A]" />
                      <span>Student Steering Committee</span>
                    </div>
                    <p className="text-xs text-[#424B4D] leading-relaxed">
                      Student operations, event engineering, community outreach, and startup cohort leads coordinating day-to-day EDC initiatives.
                    </p>
                  </div>
                </TiltCard>
              </MaskedReveal>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          8. DEEP CINEMATIC TEAL CONVERSION BANNER (#102F35)
      ========================================================================= */}
      <section className="relative overflow-hidden bg-[#102F35] text-white py-20 border-b border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[36rem] rounded-full bg-[#D5A45D]/12 blur-3xl"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <KineticHeading
                as="h2"
                className="text-xl sm:text-2xl lg:text-3xl font-semibold text-white font-heading tracking-tight"
              >
                {currentSite?.homepage.ctaBanner.title || 'Have a Problem You Want to Solve?'}
              </KineticHeading>
              <MaskedReveal delay={0.1}>
                <p className="text-xs sm:text-sm text-[#F5F2E9]/80 leading-relaxed">
                  {currentSite?.homepage.ctaBanner.description ||
                    'We back student founders from their earliest whiteboard schematics to incorporation. Intellectual property remains 100% student-owned under the EDC Charter.'}
                </p>
              </MaskedReveal>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <MagneticButton>
                <Button
                  variant="white-primary"
                  size="lg"
                  onClick={handleOpenPitchModal}
                  className="text-xs gap-2"
                >
                  <Sparkles className="h-4 w-4 text-[#65A88A]" />
                  {currentSite?.homepage.ctaBanner.buttonText || 'JOIN EDC · Submit Idea'}
                </Button>
              </MagneticButton>
              <MagneticButton strength={0.18}>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/[0.06] hover:bg-white/[0.15] px-6 py-3 text-xs font-semibold text-white transition-colors"
                >
                  Contact Us
                </Link>
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
