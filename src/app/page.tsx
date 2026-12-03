'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import {
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Calendar,
  ArrowUpRight,
  MapPin,
  Users,
  ShieldCheck,
  Lightbulb,
  Wrench,
  Rocket,
  Layers,
} from 'lucide-react';
import { FlagshipConclaveCard } from '@/components/events/FlagshipConclaveCard';
import { VentureLifecycleStepper } from '@/components/ui/VentureLifecycleStepper';
import { VentureShowcaseGrid } from '@/components/startups/VentureShowcaseGrid';
import { TalentLedger } from '@/components/opportunities/TalentLedger';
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
  ParallaxLayer,
  scrollToHomepageSection,
} from '@/components/home/MotionPrimitives';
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
  const [showcaseRevealed, setShowcaseRevealed] = React.useState(false);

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

    // Sync public system_config from cloud without blocking initial editorial paint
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

  const handleOpenRegisterModal = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_event_register_modal'));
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

  const sectionAnchors = [
    { id: 'pathways', code: '01', label: 'Pathways' },
    { id: 'makerspace', code: '02', label: 'Makerspace' },
    { id: 'events', code: '03', label: 'Events' },
    { id: 'ventures', code: '04', label: 'Ventures' },
    { id: 'opportunities', code: '05', label: 'Talent' },
    { id: 'governance', code: '06', label: 'Governance' },
  ];

  const currentHero = isMounted ? heroConfig : DEFAULT_HERO_CONFIG;
  const currentSite = isMounted ? siteContent : DEFAULT_SITE_CONTENT;
  const baysCount = bays.length || 6;

  const rawStats = currentHero?.stats || DEFAULT_HERO_CONFIG.stats || [];
  const hasNonZeroStats = rawStats.some((s) => s.value && !/^₹?0\+?$/i.test(s.value.trim()));

  const heroHighlights = hasNonZeroStats
    ? rawStats.slice(0, 5)
    : [
        {
          label: 'Conclaves & Events',
          value: publishedEvents.length > 0 ? `${publishedEvents.length} Active` : 'Annual Calendar',
          subtext: 'Workshops, sprints & pitch days',
        },
        {
          label: 'Venture Directory',
          value: startupsCount > 0 ? `${startupsCount} Ventures` : 'Catalyst Foundry',
          subtext: 'Campus startup incubation track',
        },
        {
          label: 'Makerspace Facility',
          value: `${baysCount} Lab Bays`,
          subtext: 'IoT, Robotics, PCB & Edge AI benches',
        },
        {
          label: 'Founder IP Charter',
          value: '100% Student IP',
          subtext: 'Zero equity taken during prototyping',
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
    <div className="edc-home-root flex flex-col min-h-screen bg-white text-slate-700">
      {/* =========================================================================
          1. ARCHITECTURAL INSTITUTIONAL HERO WITH SUBTLE PARALLAX DEPTH
      ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#1D3461] via-[#1D3461] to-[#172B50] text-white pt-14 pb-10 md:pt-20 md:pb-12 border-b border-[#376996]/60">
        {/* Subtle Parallax Architectural Grid Layer */}
        <ParallaxLayer
          speed={0.05}
          maxOffset={14}
          className="absolute -inset-6 pointer-events-none opacity-35"
        >
          <div
            aria-hidden="true"
            className="w-full h-full"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.055) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />
        </ParallaxLayer>

        {/* Subtle Secondary Parallax Glow Accent */}
        <ParallaxLayer
          speed={0.035}
          maxOffset={10}
          invert
          className="hidden md:block absolute right-0 top-0 w-1/2 h-full pointer-events-none"
        >
          <div
            aria-hidden="true"
            className="w-full h-full bg-gradient-to-bl from-[#437BC1]/20 via-transparent to-transparent"
          />
        </ParallaxLayer>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Mission, Editorial Typography & Primary CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="edc-hero-reveal edc-hero-delay-0 inline-flex items-center gap-2 px-3 py-1 rounded bg-[#174581]/90 border border-[#376996] text-[11px] font-mono tracking-wider text-slate-200 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] shrink-0" />
                <span suppressHydrationWarning>
                  {currentHero?.eyebrow || 'HYDERABAD INSTITUTE OF TECHNOLOGY AND MANAGEMENT · EDC AUTONOMOUS'}
                </span>
              </div>

              <h1
                suppressHydrationWarning
                className="edc-hero-reveal edc-hero-delay-1 text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-white leading-[1.1] font-heading"
              >
                {currentHero?.headline || 'Ideas Start Here. Ventures Grow Here.'}
              </h1>

              <p
                suppressHydrationWarning
                className="edc-hero-reveal edc-hero-delay-2 text-sm sm:text-base lg:text-[17px] text-slate-200 max-w-2xl leading-relaxed"
              >
                {currentHero?.subheadline ||
                  'EDC HITAM is the student entrepreneurship and innovation hub at HITAM Hyderabad — guiding student builders from early ideas to working prototypes, team formation, and venture incubation.'}
              </p>

              <div className="edc-hero-reveal edc-hero-delay-3 pt-1 flex flex-wrap items-center gap-3">
                <Button
                  variant="white-primary"
                  size="lg"
                  onClick={handleOpenPitchModal}
                  className="group edc-cta-motion text-xs sm:text-sm font-bold gap-2 px-5 py-3 shadow-sm hover:shadow-md"
                >
                  <Sparkles className="h-4 w-4 text-[#174581] transition-transform duration-200 group-hover:scale-110" />
                  <span suppressHydrationWarning>{currentHero?.primaryCtaText || 'Pitch Your Idea'}</span>
                </Button>

                <Button
                  variant="outline-dark"
                  size="lg"
                  onClick={handleOpenRegisterModal}
                  className="group edc-cta-motion text-xs sm:text-sm font-semibold gap-1.5 px-5 py-3"
                >
                  <span suppressHydrationWarning>{currentHero?.secondaryCtaText || 'Explore Flagship Conclave'}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Button>
              </div>

              <div className="edc-hero-reveal edc-hero-delay-4 pt-5 border-t border-[#376996]/60 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300 font-mono">
                {(currentHero?.endorsements && currentHero.endorsements.length > 0
                  ? currentHero.endorsements
                  : ['NAAC A+ Accredited', 'Autonomous Institution', '24/7 Green Makerspace']
                ).map((badge, idx) => (
                  <span key={idx} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#5A83B5]" /> {badge}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Column: Framed Conclave Spotlight with Subtle Depth Frame */}
            <div className="lg:col-span-5 relative edc-hero-reveal edc-hero-delay-card">
              <ParallaxLayer speed={0.03} maxOffset={9} invert className="hidden lg:block">
                <div
                  aria-hidden="true"
                  className="absolute -bottom-3 -right-3 w-full h-full rounded-md border border-[#376996]/70 bg-[#174581]/30 pointer-events-none"
                />
              </ParallaxLayer>
              <div className="relative">
                <FlagshipConclaveCard />
              </div>
            </div>
          </div>

          {/* Bottom Key Institutional Highlights Bar */}
          <div className="mt-12 pt-8 border-t border-[#376996]/50">
            <div
              className={`grid grid-cols-2 ${
                heroHighlights.length === 5 ? 'md:grid-cols-5' : 'md:grid-cols-4'
              } gap-6`}
            >
              {heroHighlights.map((stat, idx) => (
                <div
                  key={idx}
                  style={{ animationDelay: `${240 + idx * 55}ms` }}
                  className="edc-hero-reveal border-l border-[#376996]/70 pl-4 text-left space-y-1"
                >
                  <span
                    suppressHydrationWarning
                    className="text-xl sm:text-2xl font-extrabold font-mono block text-white tracking-tight"
                  >
                    {stat.value}
                  </span>
                  <span
                    suppressHydrationWarning
                    className="text-[11px] font-mono text-slate-200 uppercase tracking-wider block"
                  >
                    {stat.label}
                  </span>
                  {stat.subtext && (
                    <span className="text-[11px] text-slate-300/80 hidden sm:block leading-snug">
                      {stat.subtext}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Editorial Smooth-Scroll Anchor Index */}
            <nav
              aria-label="Homepage sections"
              className="mt-8 pt-4 border-t border-[#376996]/40 flex flex-wrap items-center gap-x-2 gap-y-2"
            >
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-300/80 mr-2">
                Index:
              </span>
              {sectionAnchors.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToHomepageSection(sec.id)}
                  className="edc-nav-pill px-2.5 py-1.5 rounded text-[11px] font-mono text-slate-200 hover:text-white hover:bg-[#174581]/70 cursor-pointer"
                >
                  <span className="text-[#93C5FD] mr-1">{sec.code}</span>
                  <span>{sec.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. FOUNDRY PATHWAYS & INTERACTIVE METHODOLOGY (MIT TRUST CENTER PACING)
      ========================================================================= */}
      <section
        id="pathways"
        className="scroll-mt-16 py-16 lg:py-20 bg-gradient-to-b from-[#F4F7FB] via-white to-white border-b border-[#E2E8F0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <RevealSection>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
              <div className="space-y-2 max-w-2xl">
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block">
                  01 // {currentSite?.homepage.methodology.eyebrow || 'Initiatives & Foundry Methodology'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                  {currentSite?.homepage.methodology.title || 'From Classroom Prototypes to Campus Startups'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {currentSite?.homepage.methodology.description ||
                    'A structured campus innovation pathway taking student builders from early discovery and prototyping sprints to formal venture incubation.'}
                </p>
              </div>
              <Link
                href="/about"
                className="group edc-cta-motion text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1 shrink-0"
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
                  <div className="edc-editorial-card h-full p-6 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                        <span className="text-[11px] font-mono font-bold text-[#437BC1] uppercase tracking-wider">
                          Track {pillar.step}
                        </span>
                        <div className="p-2 rounded bg-white border border-[#E2E8F0] text-[#174581]">
                          <IconComponent className="h-4 w-4" />
                        </div>
                      </div>
                      <h3 className="text-base font-bold text-[#1D3461] font-heading">
                        {pillar.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {pillar.summary}
                      </p>
                    </div>
                    <Link
                      href={pillar.href}
                      className="group inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[#174581] hover:text-[#437BC1] pt-2 transition-colors"
                    >
                      <span>{pillar.linkLabel}</span>
                      <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </RevealSection>
              );
            })}
          </div>

          <RevealSection delayMs={100}>
            <div className="p-6 sm:p-8 rounded-md border border-[#E2E8F0] bg-white shadow-2xs">
              <VentureLifecycleStepper />
            </div>
          </RevealSection>
        </div>
      </section>

      {/* =========================================================================
          3. CAMPUS MAKERSPACE INFRASTRUCTURE (WITH SUBTLE DEPTH PARALLAX)
      ========================================================================= */}
      <CampusMakerspaceSpotlight bays={bays} />

      {/* =========================================================================
          4. EVENTS & FLAGSHIP CONCLAVES (#FFFFFF)
      ========================================================================= */}
      <section
        id="events"
        className="scroll-mt-16 py-16 lg:py-20 bg-gradient-to-b from-[#F4F7FB] via-white to-white border-b border-[#E2E8F0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                  03 // Campus Calendar &amp; Conclaves
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                  Events, Workshops &amp; Hackathons
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Official summits, design thinking workshops, and prototyping sprints hosted at HITAM.
                </p>
              </div>
              <Link
                href="/events"
                className="group edc-cta-motion text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1 shrink-0"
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
                    <div className="edc-editorial-card h-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white flex flex-col justify-between overflow-hidden shadow-2xs">
                      {mediaSrc && (
                        <Link
                          href={`/events/${evt.slug}`}
                          className="edc-card-image block relative aspect-[16/8] w-full overflow-hidden bg-slate-100 border-b border-[#E2E8F0]"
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
                          <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
                            <span className="text-[11px] font-mono font-bold text-[#1D3461] flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-[#437BC1]" />
                              {evt.start_time && !isNaN(new Date(evt.start_time).getTime())
                                ? new Date(evt.start_time).toLocaleDateString('en-IN', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })
                                : 'Schedule TBA'}
                            </span>
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-bold uppercase ${lc.badge_color_class}`}>
                              {lc.lifecycle_status.replace(/_/g, ' ')}
                            </span>
                          </div>

                          <h3 className="text-base sm:text-lg font-bold text-[#1D3461] font-heading">
                            {evt.title}
                          </h3>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {evt.tagline || evt.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500 min-w-0 truncate">
                            <span className="flex items-center gap-1 truncate">
                              <MapPin className="h-3.5 w-3.5 text-[#437BC1] shrink-0" />
                              {evt.venue || 'HITAM Campus'}
                            </span>
                            <span className="hidden sm:inline text-slate-300">·</span>
                            <span className="hidden sm:flex items-center gap-1 shrink-0">
                              <Users className="h-3.5 w-3.5 text-[#437BC1] shrink-0" />
                              Cap {evt.max_registrations}
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            {canRegister && (
                              <button
                                type="button"
                                onClick={() => handleRegisterSpecificEvent(evt)}
                                className="edc-cta-motion px-3 py-1.5 rounded bg-[#1D3461] hover:bg-[#174581] text-white text-[11px] font-semibold cursor-pointer shadow-2xs"
                              >
                                Register
                              </button>
                            )}
                            <Link
                              href={`/events/${evt.slug}`}
                              className="group inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] transition-colors shrink-0"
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
              <div className="rounded-md border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-10 text-center space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#437BC1] font-bold block">
                  Events Registry
                </span>
                <h3 className="text-base font-bold text-[#1D3461] font-heading">
                  Upcoming Conclaves &amp; Workshops Will Appear Here
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  Browse the Events Directory to review concluded conclaves, session schedules, and our campus prototyping gallery.
                </p>
                <div className="pt-2">
                  <Link
                    href="/events"
                    className="edc-cta-motion inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#E2E8F0] bg-white hover:bg-slate-100 text-xs font-semibold text-[#1D3461]"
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
          5. STARTUP PORTFOLIO SHOWCASE — "BORN IN HITAM LABS" (BERKELEY SKYDECK)
      ========================================================================= */}
      <section
        id="ventures"
        className="scroll-mt-16 py-16 lg:py-20 bg-gradient-to-b from-white via-[#F8FAFC] to-[#F4F7FB] border-b border-[#E2E8F0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E2E8F0]">
              <div className="space-y-2 max-w-2xl">
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block">
                  04 // {currentSite?.homepage.portfolioSection.eyebrow || 'Catalyst Incubation Directory'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                  {currentSite?.homepage.portfolioSection.title || 'Born in HITAM Labs'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Student-founded software and hardware teams moving through discovery, prototyping, and campus incubation cohorts with full founder IP ownership.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  variant="steel-primary"
                  size="sm"
                  onClick={handleOpenPitchModal}
                  className="edc-cta-motion text-xs font-bold gap-1.5"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Apply to Catalyst Cohort
                </Button>
                <Link
                  href="/startups"
                  className="group edc-cta-motion text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1"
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
          6. OPPORTUNITIES & TALENT NETWORK (#FFFFFF)
      ========================================================================= */}
      <section
        id="opportunities"
        className="scroll-mt-16 py-16 lg:py-20 bg-gradient-to-b from-[#F4F7FB] via-white to-white border-b border-[#E2E8F0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                  05 // {currentSite?.homepage.talentSection.eyebrow || 'Student Builder Network'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                  {currentSite?.homepage.talentSection.title || 'Open Co-Founder & Technical Roles'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {currentSite?.homepage.talentSection.description ||
                    'Incubated campus startups recruiting student engineers, CAD designers, and product leads.'}
                </p>
              </div>
              <Link
                href="/opportunities"
                className="group edc-cta-motion text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1 shrink-0"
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
          7. GOVERNANCE, MENTORS & STUDENT BOARD (#F8FAFC)
      ========================================================================= */}
      <section
        id="governance"
        className="scroll-mt-16 py-16 lg:py-20 bg-gradient-to-b from-white via-[#F8FAFC] to-[#F4F7FB] border-b border-[#E2E8F0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <RevealSection>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                  06 // Leadership &amp; Mentorship
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                  Governance &amp; Steering Board
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Guided by HITAM faculty coordinators, industry mentors, and an elected student executive committee.
                </p>
              </div>
              <Link
                href="/team"
                className="group edc-cta-motion text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1 shrink-0"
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
                  <div className="edc-editorial-card h-full p-5 rounded-md border border-[#E2E8F0] bg-white space-y-3 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <div className="edc-card-image h-12 w-12 rounded-md border border-[#E2E8F0] bg-[#1D3461] text-white font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden">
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
                          <span>{member.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono font-bold uppercase text-[#437BC1] block truncate">
                          {member.category}
                        </span>
                        <h3 className="text-sm font-bold text-[#1D3461] font-heading truncate">
                          {member.name}
                        </h3>
                      </div>
                    </div>
                    <div className="space-y-0.5 pt-1 border-t border-[#E2E8F0]">
                      <p className="text-xs font-medium text-slate-700">
                        {member.role}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 truncate">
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
                <div className="edc-editorial-card p-6 rounded-md border border-[#E2E8F0] bg-white space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#174581]">
                    <ShieldCheck className="h-4 w-4 text-[#437BC1]" />
                    <span>Faculty Advisory &amp; Incubation Senate</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Academic coordinators and industry advisors overseeing Catalyst venture reviews, patent filing guidance, and campus makerspace safety.
                  </p>
                </div>
              </RevealSection>
              <RevealSection delayMs={80}>
                <div className="edc-editorial-card p-6 rounded-md border border-[#E2E8F0] bg-white space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#174581]">
                    <Users className="h-4 w-4 text-[#437BC1]" />
                    <span>Student Steering Committee</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Student operations, event engineering, community outreach, and startup cohort leads coordinating day-to-day EDC initiatives.
                  </p>
                </div>
              </RevealSection>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          8. INSTITUTIONAL CONVERSION BANNER (#174581)
      ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#174581] to-[#133868] text-white py-14 border-b border-[#376996]/60">
        <ParallaxLayer
          speed={0.04}
          maxOffset={10}
          className="hidden md:block absolute -inset-4 pointer-events-none opacity-25"
        >
          <div
            aria-hidden="true"
            className="w-full h-full"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
        </ParallaxLayer>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white font-heading tracking-tight">
                  {currentSite?.homepage.ctaBanner.title || 'Have a Problem You Want to Solve?'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {currentSite?.homepage.ctaBanner.description ||
                    'We back student founders from their earliest whiteboard schematics to incorporation. Intellectual property remains 100% student-owned under the EDC Charter.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  variant="white-primary"
                  size="lg"
                  onClick={handleOpenPitchModal}
                  className="group edc-cta-motion text-xs font-bold gap-2 shadow-sm hover:shadow-md"
                >
                  <Sparkles className="h-4 w-4 text-[#174581] transition-transform duration-200 group-hover:scale-110" />
                  {currentSite?.homepage.ctaBanner.buttonText || 'Submit Your Idea'}
                </Button>
                <Link
                  href="/contact"
                  className="edc-cta-motion inline-flex items-center justify-center rounded-md border border-[#376996] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D3461]"
                >
                  Contact Desk
                </Link>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
