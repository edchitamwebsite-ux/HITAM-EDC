'use client';

import * as React from 'react';
import Link from 'next/link';
import { Building2, CheckCircle2 } from 'lucide-react';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { PageHeader } from '@/components/ui/PageHeader';
import { KineticHeading, MaskedReveal, TiltCard } from '@/components/motion/MotionPrimitives';

export default function AboutPage() {
  const [content, setContent] = React.useState<SiteContent | null>(null);

  React.useEffect(() => {
    setContent(getSiteContent());
    const handleUpdate = () => setContent(getSiteContent());
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, []);

  const about = content?.aboutPage || DEFAULT_SITE_CONTENT.aboutPage;
  const pillars = about.pillarsSection.pillars;

  return (
    <div className="bg-[#F5F2E9] text-[#15191A] min-h-screen">
      <PageHeader
        eyebrow={about.header.eyebrow}
        title={about.header.title}
        description={about.header.description}
        actions={
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#15191A] hover:bg-[#F5F2E9] text-xs font-semibold transition-colors shadow-sm"
          >
            Contact Secretariat
          </Link>
        }
      />

      {/* Institutional Charter Framing Banner + Vision/Mission on Warm Ivory (#F5F2E9) */}
      <section className="py-12 bg-[#F5F2E9] text-[#15191A] border-b border-[#15191A]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <MaskedReveal>
            <div className="w-full rounded-2xl bg-[#15191A] border border-white/15 p-6 sm:p-8 flex flex-col justify-between gap-6 text-white shadow-elevated">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-[#D5A45D] uppercase font-semibold tracking-wider block">
                  {about.panoramicBanner.badge}
                </span>
                <KineticHeading as="h2" className="text-lg sm:text-2xl font-semibold font-heading text-white">
                  {about.panoramicBanner.title}
                </KineticHeading>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#F5F2E9]/80 border-t border-white/10 pt-4">
                {about.panoramicBanner.badges.map((b, idx, arr) => (
                  <React.Fragment key={idx}>
                    <span>{b}</span>
                    {idx < arr.length - 1 && <span className="hidden sm:inline text-[#65A88A]">·</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </MaskedReveal>

          <div className="space-y-6">
            <div className="border-b border-[#15191A]/10 pb-3">
              <span className="text-[11px] font-mono uppercase text-[#65A88A] font-semibold tracking-wider">
                Institutional Mandate
              </span>
              <KineticHeading as="h2" className="text-2xl sm:text-3xl font-semibold text-[#15191A] font-heading">
                Vision, Mission & Objectives
              </KineticHeading>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <MaskedReveal delay={0.04}>
                <TiltCard className="h-full">
                  <div className="h-full p-6 rounded-2xl border border-[#15191A]/10 bg-white space-y-2 hover:border-[#65A88A] transition-colors shadow-subtle">
                    <span className="text-[10px] font-mono uppercase font-semibold text-[#65A88A] tracking-wider block">
                      Our Vision
                    </span>
                    <h3 className="text-base font-semibold text-[#15191A] font-heading">
                      Student-Led DeepTech &amp; Venture Creation
                    </h3>
                    <p className="text-xs sm:text-sm text-[#424B4D] leading-relaxed">
                      To cultivate an engineering-first entrepreneurial culture at HITAM where students identify practical regional and industrial problems and build sustainable technology ventures.
                    </p>
                  </div>
                </TiltCard>
              </MaskedReveal>

              <MaskedReveal delay={0.1}>
                <TiltCard className="h-full">
                  <div className="h-full p-6 rounded-2xl border border-[#15191A]/10 bg-white space-y-2 hover:border-[#65A88A] transition-colors shadow-subtle">
                    <span className="text-[10px] font-mono uppercase font-semibold text-[#65A88A] tracking-wider block">
                      Our Mission
                    </span>
                    <h3 className="text-base font-semibold text-[#15191A] font-heading">
                      Structured Foundry &amp; Makerspace Access
                    </h3>
                    <p className="text-xs sm:text-sm text-[#424B4D] leading-relaxed">
                      To bridge classroom theory and product commercialization by providing open laboratory bays, faculty and industry mentorship, peer co-founder networks, and patent support.
                    </p>
                  </div>
                </TiltCard>
              </MaskedReveal>

              <MaskedReveal delay={0.16}>
                <TiltCard className="h-full">
                  <div className="h-full p-6 rounded-2xl border border-[#15191A]/10 bg-white space-y-2 hover:border-[#65A88A] transition-colors shadow-subtle">
                    <span className="text-[10px] font-mono uppercase font-semibold text-[#65A88A] tracking-wider block">
                      Core Objectives
                    </span>
                    <h3 className="text-base font-semibold text-[#15191A] font-heading">
                      Campus-Wide Innovation Outcomes
                    </h3>
                    <ul className="space-y-1.5 text-xs text-[#424B4D]">
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#65A88A] shrink-0 mt-0.5" />
                        <span>Foster interdisciplinary student teams across branches.</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#65A88A] shrink-0 mt-0.5" />
                        <span>Support prototype validation through makerspace bays.</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#65A88A] shrink-0 mt-0.5" />
                        <span>Connect teams with state ecosystem grants and conclaves.</span>
                      </li>
                    </ul>
                  </div>
                </TiltCard>
              </MaskedReveal>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pillars Grid on Deep Cinematic Teal (#102F35) */}
      <section id="catalyst" className="py-16 bg-[#102F35] text-white border-b border-white/10 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#65A88A] font-semibold">
                {about.pillarsSection.eyebrow}
              </span>
              <KineticHeading as="h2" className="text-2xl sm:text-3xl font-semibold text-white font-heading">
                {about.pillarsSection.title}
              </KineticHeading>
            </div>
            <span className="text-xs font-mono text-[#D5A45D]">{about.pillarsSection.frameworkTag}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {pillars.map((p, idx) => (
              <MaskedReveal key={p.num} delay={0.07 * idx}>
                <TiltCard className="h-full">
                  <div className="h-full p-6 rounded-2xl border border-white/15 bg-[#15191A] space-y-2 hover:border-[#65A88A] transition-colors shadow-card">
                    <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-[#65A88A]">
                      <span>Pillar {p.num}</span>
                      <span className="text-white/50 font-normal">HITAM EDC</span>
                    </div>
                    <h3 className="text-base font-semibold text-white font-heading">{p.title}</h3>
                    <p className="text-xs text-[#F5F2E9]/75 leading-relaxed pt-1">{p.detail}</p>
                  </div>
                </TiltCard>
              </MaskedReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities & IP Charter on Warm Ivory (#F5F2E9) */}
      <section id="patents" className="py-16 bg-[#F5F2E9] text-[#15191A] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <MaskedReveal>
              <div className="space-y-4">
                <span className="text-[11px] font-mono uppercase text-[#65A88A] font-semibold tracking-wider">
                  Founder Protection
                </span>
                <KineticHeading as="h2" className="text-2xl sm:text-3xl font-semibold text-[#15191A] font-heading">
                  The EDC Student IP Charter
                </KineticHeading>
                <p className="text-xs sm:text-sm text-[#424B4D] leading-relaxed">
                  We believe students own their minds. Unlike traditional academic incubators that demand university equity upfront, EDC HITAM grants 100% intellectual property ownership to student inventors for all work created in our makerspace bays.
                </p>

                <ul className="space-y-2.5 text-xs text-[#15191A] pt-2 font-mono">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#65A88A] shrink-0" />
                    <span>Zero Equity Taken During Classroom Prototyping</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#65A88A] shrink-0" />
                    <span>Subsidized Patent Searches with Empaneled Attorneys</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#65A88A] shrink-0" />
                    <span>Direct Transition to Private Limited Incorporation</span>
                  </li>
                </ul>
              </div>
            </MaskedReveal>

            <MaskedReveal delay={0.1}>
              <div
                id="maker-bay"
                className="p-6 rounded-2xl border border-[#15191A]/10 bg-white space-y-4 scroll-mt-24 shadow-card"
              >
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#102F35]">
                  <Building2 className="h-4 w-4 text-[#65A88A]" />
                  <span>Green Campus Makerspace Specs</span>
                </div>
                <div id="makerspace" className="space-y-2.5 text-xs text-[#424B4D] divide-y divide-[#15191A]/10">
                  <div className="pt-2.5 flex justify-between gap-4">
                    <span className="font-mono text-[#424B4D]">3D Rapid Prototyping:</span>
                    <strong className="text-[#15191A] text-right">Creality &amp; Prusa FDM + SLA Resins</strong>
                  </div>
                  <div className="pt-2.5 flex justify-between gap-4">
                    <span className="font-mono text-[#424B4D]">CNC Fabrication:</span>
                    <strong className="text-[#15191A] text-right">4-Axis Laser Cutter &amp; Sheet Router</strong>
                  </div>
                  <div className="pt-2.5 flex justify-between gap-4">
                    <span className="font-mono text-[#424B4D]">Electronics Lab:</span>
                    <strong className="text-[#15191A] text-right">Tektronix DSOs, PCB Etchers, IoT Rigs</strong>
                  </div>
                  <div className="pt-2.5 flex justify-between gap-4">
                    <span className="font-mono text-[#424B4D]">Cloud Compute:</span>
                    <strong className="text-[#15191A] text-right">Free Supabase &amp; AWS Student Credits</strong>
                  </div>
                </div>
              </div>
            </MaskedReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
