'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Calendar, 
  ArrowUpRight, 
  Layers, 
  ShieldCheck,
  Building2,
  FileCheck2,
  Cpu
} from 'lucide-react';
import { FlagshipConclaveCard } from '@/components/events/FlagshipConclaveCard';
import { VentureLifecycleStepper } from '@/components/ui/VentureLifecycleStepper';
import { VentureShowcaseGrid } from '@/components/startups/VentureShowcaseGrid';
import { TalentLedger } from '@/components/opportunities/TalentLedger';
import { getHeroConfig, DEFAULT_HERO_CONFIG, HeroConfig } from '@/lib/data-store';
import { getSiteContent, DEFAULT_SITE_CONTENT, SiteContent } from '@/lib/site-content';

export default function HomePage() {
  const [heroConfig, setHeroConfig] = React.useState<HeroConfig>(DEFAULT_HERO_CONFIG);
  const [siteContent, setSiteContent] = React.useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [isMounted, setIsMounted] = React.useState(false);

  const loadData = React.useCallback(() => {
    setHeroConfig(getHeroConfig());
    setSiteContent(getSiteContent());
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
          const extraMeta = (configData.stats && typeof configData.stats === 'object' && !Array.isArray(configData.stats)) 
            ? configData.stats 
            : {};
          const statsList = Array.isArray(configData.stats) 
            ? configData.stats 
            : (Array.isArray(extraMeta.metrics) ? extraMeta.metrics : currentLocal.stats);

          const freshConfig: HeroConfig = {
            headline: configData.headline || extraMeta.headline || currentLocal.headline,
            subheadline: configData.subheadline || extraMeta.subheadline || currentLocal.subheadline,
            eyebrow: configData.eyebrow || extraMeta.eyebrow || currentLocal.eyebrow,
            primaryCtaText: configData.primary_cta_text || extraMeta.primaryCtaText || currentLocal.primaryCtaText,
            secondaryCtaText: configData.secondary_cta_text || extraMeta.secondaryCtaText || currentLocal.secondaryCtaText,
            endorsements: (Array.isArray(configData.endorsements) && configData.endorsements.length > 0)
              ? configData.endorsements
              : (Array.isArray(extraMeta.endorsements) && extraMeta.endorsements.length > 0)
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

  const stats = currentHero?.stats || DEFAULT_HERO_CONFIG.stats || [
    { label: 'Startups Incubated', value: '0', subtext: 'From campus ideation to incorporation' },
    { label: 'Capital Facilitated', value: '₹0', subtext: 'Grants, angel syndicates & state funds' },
    { label: 'Active Mentors & VCs', value: '0', subtext: 'Founders, VCs, and institutional leaders' },
    { label: 'Students Impacted', value: '0', subtext: 'Across student innovator cohorts' },
    { label: 'Conclave Footfall', value: '0', subtext: 'Delegates, hackers & angel investors' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-700">
      
      {/* =========================================================================
          1. ASYMMETRIC EDITORIAL HERO (#1D3461 -> #174581)
      ========================================================================= */}
      <section className="bg-gradient-to-b from-[#1D3461] to-[#174581] text-white pt-14 pb-16 md:pt-20 md:pb-22 border-b border-[#376996]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column (60%): Editorial Heading & Value Proposition */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Monospace Institutional Eyebrow */}
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#1D3461] border border-[#376996] text-[11px] font-mono tracking-wider text-[#5A83B5] uppercase">
                <span suppressHydrationWarning>{currentHero?.eyebrow || 'HYDERABAD INSTITUTE OF TECHNOLOGY AND MANAGEMENT · EDC AUTONOMOUS'}</span>
              </div>

              {/* Display Headline */}
              <h1 suppressHydrationWarning className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.12] font-heading">
                {currentHero?.headline || 'Student Foundry & Venture Incubation'}
              </h1>

              {/* Factual, Grounded Description */}
              <p suppressHydrationWarning className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                {currentHero?.subheadline || 'Catalyzing engineering student IP into venture-backed technology companies through multidisciplinary makerspaces, non-dilutive seed grants, and tier-one VC syndicates.'}
              </p>

              {/* Dual Action Buttons (High Contrast Rules) */}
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

              {/* Accreditation Hairline Strip */}
              <div className="pt-4 border-t border-[#376996]/60 flex flex-wrap items-center gap-5 text-xs text-slate-300 font-mono">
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

            {/* Right Column (40%): Flagship Conclave Snapshot Card */}
            <div className="lg:col-span-5">
              <FlagshipConclaveCard />
            </div>

          </div>

          {/* Bottom Hero Metrics Bar (Monospace Figures & Hairline Dividers) */}
          <div className="mt-14 pt-8 border-t border-[#376996]/50">
            <div className="grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-[#376996]/50 gap-4 md:gap-0">
              {stats.slice(0, 5).map((stat, idx) => (
                <div key={idx} className={`md:px-4 text-left ${idx > 0 ? 'pt-3 md:pt-0' : ''}`}>
                  <span
                    suppressHydrationWarning
                    className={`text-2xl sm:text-3xl font-extrabold font-mono block ${idx === 4 ? 'text-[#5A83B5]' : 'text-white'}`}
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
          2. THE "WHAT WE ACTUALLY DO" / VENTURE LIFECYCLE STEPPER (#FFFFFF)
      ========================================================================= */}
      <section className="py-16 md:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#E2E8F0]">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                {currentSite?.homepage.methodology.eyebrow || 'Foundry Methodology'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                {currentSite?.homepage.methodology.title || 'From Classroom Prototypes to Campus Startups'}
              </h2>
            </div>
            <p className="text-xs text-slate-500 max-w-md leading-relaxed">
              {currentSite?.homepage.methodology.description || 'Systematic 4-stage engineering foundry: students move from validated industrial discovery to rapid makerspace iteration, patent drafting, and seed investor pitching.'}
            </p>
          </div>

          <VentureLifecycleStepper />

        </div>
      </section>

      {/* =========================================================================
          3. VENTURE SHOWCASE — "BORN IN HITAM LABS" (#F8FAFC)
      ========================================================================= */}
      <section className="py-16 md:py-20 bg-[#F8FAFC] border-b border-[#E2E8F0]">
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
              className="text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1"
            >
              <span>{siteContent?.homepage.portfolioSection.linkText || 'Explore All Incubated Ventures'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <VentureShowcaseGrid />

        </div>
      </section>

      {/* =========================================================================
          4. TALENT NETWORK — "OPEN CO-FOUNDER & TECHNICAL ROLES" (#FFFFFF)
      ========================================================================= */}
      <section className="py-16 md:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block mb-1">
                {siteContent?.homepage.talentSection.eyebrow || 'Student Builder Network'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                {siteContent?.homepage.talentSection.title || 'Open Co-Founder & Technical Roles'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {siteContent?.homepage.talentSection.description || 'Incubated campus startups currently recruiting student engineers, CAD designers, and product leads.'}
              </p>
            </div>
            <Link
              href="/opportunities"
              className="text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1"
            >
              <span>{siteContent?.homepage.talentSection.linkText || 'View All Open Positions'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <TalentLedger />

        </div>
      </section>

      {/* =========================================================================
          5. INSTITUTIONAL ECOSYSTEM STRIP & CONVERSION BANNER
      ========================================================================= */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-500">
            <span className="font-bold text-[#1D3461]">Institutional Ecosystem Partners:</span>
            {(siteContent?.brand.ecosystemPartners && siteContent.brand.ecosystemPartners.length > 0
              ? siteContent.brand.ecosystemPartners
              : ['Telangana State Innovation Cell (TSIC)', 'State Innovation Ecosystem', 'HITAM Prototyping Labs', 'Ministry of Education Innovation Cell (MIC) Recognized']
            ).map((partner, idx, arr) => (
              <React.Fragment key={idx}>
                <span className={idx === arr.length - 1 ? 'text-[#174581] font-bold' : ''}>{partner}</span>
                {idx < arr.length - 1 && <span className="text-slate-300 hidden sm:inline">·</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Conversion Banner (#174581 Dark Container with Single White CTA) */}
      <section className="bg-[#174581] text-white py-14 border-b border-[#376996]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-2xl font-bold text-white font-heading tracking-tight">
              {siteContent?.homepage.ctaBanner.title || 'Have a Problem You Want to Solve?'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {siteContent?.homepage.ctaBanner.description || 'We back student founders from their earliest whiteboard schematics to corporate incorporation. All intellectual property remains 100% student-owned under the EDC Charter.'}
            </p>
          </div>
          <Button
            variant="white-primary"
            size="lg"
            onClick={handleOpenPitchModal}
            className="text-xs font-bold gap-2 shrink-0 shadow-sm"
          >
            <Sparkles className="h-4 w-4 text-[#174581]" />
            {siteContent?.homepage.ctaBanner.buttonText || 'Submit Your Idea'}
          </Button>
        </div>
      </section>

    </div>
  );
}
