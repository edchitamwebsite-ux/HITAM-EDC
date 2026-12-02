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
  MentorMember,
} from '@/lib/data-store';
import { getSiteContent, DEFAULT_SITE_CONTENT, SiteContent } from '@/lib/site-content';
import { EventItem } from '@/types';
import { computeEventLifecycle } from '@/lib/event-manager';
import { ProtectedImage } from '@/components/security/ProtectedImage';

export default function HomePage() {
  const [heroConfig, setHeroConfig] = React.useState<HeroConfig>(DEFAULT_HERO_CONFIG);
  const [siteContent, setSiteContent] = React.useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [publishedEvents, setPublishedEvents] = React.useState<EventItem[]>([]);
  const [startupsCount, setStartupsCount] = React.useState<number>(0);
  const [baysCount, setBaysCount] = React.useState<number>(6);
  const [mentors, setMentors] = React.useState<MentorMember[]>([]);
  const [isMounted, setIsMounted] = React.useState(false);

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
    setBaysCount(getMakerspaceBays().length || 6);
    setMentors(getMentors());
  }, []);

  React.useEffect(() => {
    setIsMounted(true);
    loadData();

    // Immediately fetch public system_config to ensure instant synchronization with cloud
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

  const currentHero = isMounted ? heroConfig : DEFAULT_HERO_CONFIG;
  const currentSite = isMounted ? siteContent : DEFAULT_SITE_CONTENT;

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
      icon: Lightbulb,
    },
    {
      step: '02',
      title: 'Build · Prototyping & Labs',
      summary: 'Hands-on Makerspace bay bookings, hardware prototyping, and technical mentor reviews.',
      icon: Wrench,
    },
    {
      step: '03',
      title: 'Launch · Incubation & Scale',
      summary: 'Patent filing support, co-founder team building, and connections to grants and pitch stages.',
      icon: Rocket,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-700">
      {/* =========================================================================
          1. INSTITUTIONAL HERO SECTION
      ========================================================================= */}
      <section className="bg-[#1D3461] text-white py-14 md:py-16 border-b border-[#376996]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Mission & Primary CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#174581] border border-[#376996] text-[11px] font-mono tracking-wider text-slate-200 uppercase">
                <span suppressHydrationWarning>
                  {currentHero?.eyebrow || 'HYDERABAD INSTITUTE OF TECHNOLOGY AND MANAGEMENT · EDC AUTONOMOUS'}
                </span>
              </div>

              <h1
                suppressHydrationWarning
                className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-white leading-[1.15] font-heading"
              >
                {currentHero?.headline || 'Ideas Start Here. Ventures Grow Here.'}
              </h1>

              <p suppressHydrationWarning className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                {currentHero?.subheadline ||
                  'EDC HITAM is the student entrepreneurship and innovation hub at HITAM Hyderabad — guiding student builders from early ideas to working prototypes, team formation, and venture incubation.'}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Button
                  variant="white-primary"
                  size="lg"
                  onClick={handleOpenPitchModal}
                  className="text-xs font-bold gap-2"
                >
                  <Sparkles className="h-4 w-4 text-[#174581]" />
                  <span suppressHydrationWarning>{currentHero?.primaryCtaText || 'Pitch Your Idea'}</span>
                </Button>

                <Button
                  variant="outline-dark"
                  size="lg"
                  onClick={handleOpenRegisterModal}
                  className="text-xs font-semibold gap-1.5"
                >
                  <span suppressHydrationWarning>{currentHero?.secondaryCtaText || 'Explore Flagship Conclave'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>

              <div className="pt-4 border-t border-[#376996]/60 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 font-mono">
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

            {/* Right Column: Featured Conclave Card */}
            <div className="lg:col-span-5">
              <FlagshipConclaveCard />
            </div>
          </div>

          {/* Bottom Key Highlights Strip */}
          <div className="mt-12 pt-8 border-t border-[#376996]/50">
            <div
              className={`grid grid-cols-2 ${
                heroHighlights.length === 5 ? 'md:grid-cols-5' : 'md:grid-cols-4'
              } gap-6`}
            >
              {heroHighlights.map((stat, idx) => (
                <div key={idx} className="border-l border-[#376996]/60 pl-4 text-left">
                  <span
                    suppressHydrationWarning
                    className="text-xl sm:text-2xl font-extrabold font-mono block text-white"
                  >
                    {stat.value}
                  </span>
                  <span
                    suppressHydrationWarning
                    className="text-[11px] font-mono text-slate-300 uppercase tracking-tight mt-0.5 block"
                  >
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. INITIATIVES & VENTURE LIFECYCLE METHODOLOGY (#FFFFFF)
      ========================================================================= */}
      <section className="py-14 md:py-16 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                {currentSite?.homepage.methodology.eyebrow || 'Initiatives & Foundry Methodology'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                {currentSite?.homepage.methodology.title || 'From Classroom Prototypes to Campus Startups'}
              </h2>
            </div>
            <Link
              href="/about"
              className="text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1 shrink-0"
            >
              <span>Explore Incubation Framework</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 3-Pillar Initiative Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {pillarsOverview.map((pillar) => {
              const IconComponent = pillar.icon;
              return (
                <div
                  key={pillar.step}
                  className="p-5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-[#437BC1]">
                      Track {pillar.step}
                    </span>
                    <IconComponent className="h-4 w-4 text-[#174581]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {pillar.summary}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <VentureLifecycleStepper />
        </div>
      </section>

      {/* =========================================================================
          3. EVENTS & FLAGSHIP CONCLAVES (#F8FAFC)
      ========================================================================= */}
      <section className="py-14 md:py-16 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                Campus Calendar & Conclaves
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                Upcoming Events & Hackathons
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Official summits, design thinking workshops, and prototyping sprints hosted at HITAM.
              </p>
            </div>
            <Link
              href="/events"
              className="text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1 shrink-0"
            >
              <span>View All Events & Gallery</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {publishedEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {publishedEvents.slice(0, 4).map((evt) => {
                const lc = computeEventLifecycle(evt, new Date());
                return (
                  <div
                    key={evt.id}
                    className="p-5 rounded-md border border-[#E2E8F0] bg-white flex flex-col justify-between gap-4 hover:border-[#376996]/50 transition-colors"
                  >
                    <div className="space-y-2">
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

                      <h3 className="text-base font-bold text-[#1D3461] font-heading">
                        {evt.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {evt.tagline || evt.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500 truncate">
                        <span className="flex items-center gap-1 truncate">
                          <MapPin className="h-3.5 w-3.5 text-[#437BC1] shrink-0" />
                          {evt.venue || 'HITAM Campus'}
                        </span>
                        <span className="hidden sm:inline text-slate-300">·</span>
                        <span className="hidden sm:flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#437BC1] shrink-0" />
                          Cap {evt.max_registrations}
                        </span>
                      </div>
                      <Link
                        href={`/events/${evt.slug}`}
                        className="text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] shrink-0"
                      >
                        Details →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-[#CBD5E1] bg-white p-8 text-center space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#437BC1] font-bold block">
                Events Registry
              </span>
              <h3 className="text-sm font-bold text-[#1D3461] font-heading">
                Upcoming Conclaves & Workshops Will Appear Here
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Browse the Events Directory to review past conclaves, session schedules, and our campus prototyping gallery.
              </p>
              <div className="pt-2">
                <Link
                  href="/events"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-xs font-semibold text-[#1D3461] transition-colors"
                >
                  Open Events Directory <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          4. VENTURE SHOWCASE — "BORN IN HITAM LABS" (#FFFFFF)
      ========================================================================= */}
      <section className="py-14 md:py-16 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                {siteContent?.homepage.portfolioSection.eyebrow || 'Catalyst Incubation Directory'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                {siteContent?.homepage.portfolioSection.title || 'Born in HITAM Labs'}
              </h2>
            </div>
            <Link
              href="/startups"
              className="text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1 shrink-0"
            >
              <span>{siteContent?.homepage.portfolioSection.linkText || 'Explore All Incubated Ventures'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <VentureShowcaseGrid />
        </div>
      </section>

      {/* =========================================================================
          5. OPPORTUNITIES & TALENT NETWORK (#F8FAFC)
      ========================================================================= */}
      <section className="py-14 md:py-16 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                {siteContent?.homepage.talentSection.eyebrow || 'Student Builder Network'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                {siteContent?.homepage.talentSection.title || 'Open Co-Founder & Technical Roles'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {siteContent?.homepage.talentSection.description ||
                  'Incubated campus startups recruiting student engineers, CAD designers, and product leads.'}
              </p>
            </div>
            <Link
              href="/opportunities"
              className="text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1 shrink-0"
            >
              <span>{siteContent?.homepage.talentSection.linkText || 'View All Roles & Grants'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <TalentLedger />
        </div>
      </section>

      {/* =========================================================================
          6. GOVERNANCE, MENTORS & STUDENT BOARD (#FFFFFF)
      ========================================================================= */}
      <section className="py-14 md:py-16 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                Leadership & Mentorship
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                Governance & Steering Board
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Guided by HITAM faculty coordinators, industry mentors, and an elected student executive committee.
              </p>
            </div>
            <Link
              href="/team"
              className="text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1 shrink-0"
            >
              <span>Meet the Full Team</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {mentors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {mentors.slice(0, 4).map((member) => (
                <div
                  key={member.id}
                  className="p-5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-md border border-[#E2E8F0] bg-[#1D3461] text-white font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden">
                      {member.image ? (
                        <ProtectedImage
                          src={member.image}
                          alt={member.name}
                          objectFit="cover"
                          aspectRatioClass="w-11 h-11"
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
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-slate-700">
                      {member.role}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      {member.affiliation || member.department}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#174581]">
                  <ShieldCheck className="h-4 w-4 text-[#437BC1]" />
                  <span>Faculty Advisory & Incubation Senate</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Academic coordinators and industry advisors overseeing Catalyst venture reviews, patent filing guidance, and campus makerspace safety.
                </p>
              </div>
              <div className="p-5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#174581]">
                  <Users className="h-4 w-4 text-[#437BC1]" />
                  <span>Student Steering Committee</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Student operations, event engineering, community outreach, and startup cohort leads coordinating day-to-day EDC initiatives.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          7. INSTITUTIONAL ECOSYSTEM STRIP & CONVERSION BANNER
      ========================================================================= */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-500">
            <span className="font-bold text-[#1D3461]">Institutional Ecosystem Partners:</span>
            {(siteContent?.brand.ecosystemPartners && siteContent.brand.ecosystemPartners.length > 0
              ? siteContent.brand.ecosystemPartners
              : [
                  'Telangana State Innovation Cell (TSIC)',
                  'State Innovation Ecosystem',
                  'HITAM Prototyping Labs',
                  'Ministry of Education Innovation Cell (MIC) Recognized',
                ]
            ).map((partner, idx, arr) => (
              <React.Fragment key={idx}>
                <span className={idx === arr.length - 1 ? 'text-[#174581] font-bold' : ''}>{partner}</span>
                {idx < arr.length - 1 && <span className="text-slate-300 hidden sm:inline">·</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#174581] text-white py-12 border-b border-[#376996]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-xl sm:text-2xl font-bold text-white font-heading tracking-tight">
              {siteContent?.homepage.ctaBanner.title || 'Have a Problem You Want to Solve?'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {siteContent?.homepage.ctaBanner.description ||
                'We back student founders from their earliest whiteboard schematics to incorporation. Intellectual property remains 100% student-owned under the EDC Charter.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant="white-primary"
              size="lg"
              onClick={handleOpenPitchModal}
              className="text-xs font-bold gap-2"
            >
              <Sparkles className="h-4 w-4 text-[#174581]" />
              {siteContent?.homepage.ctaBanner.buttonText || 'Submit Your Idea'}
            </Button>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-md border border-[#376996] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D3461] transition-colors"
            >
              Contact Desk
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
