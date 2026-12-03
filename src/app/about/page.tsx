'use client';

import * as React from 'react';
import Link from 'next/link';
import { Building2, CheckCircle2 } from 'lucide-react';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { PageHeader } from '@/components/ui/PageHeader';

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
    <div className="bg-[#070D10] text-[#E4ECEF] min-h-screen pb-16">
      <PageHeader
        eyebrow={about.header.eyebrow}
        title={about.header.title}
        description={about.header.description}
        actions={
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-white transition-colors"
          >
            Contact Secretariat
          </Link>
        }
      />

      {/* Institutional Charter Framing Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="w-full rounded-2xl bg-gradient-to-br from-[#0D1A20] via-[#0B151A] to-[#081014] border border-white/10 p-6 sm:p-8 flex flex-col justify-between gap-6 text-[#F3F6F7] shadow-lg">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-emerald-400 uppercase font-semibold tracking-wider block">
              {about.panoramicBanner.badge}
            </span>
            <h2 className="text-lg sm:text-2xl font-semibold font-heading">{about.panoramicBanner.title}</h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#9CB0B8] border-t border-white/10 pt-4">
            {about.panoramicBanner.badges.map((b, idx, arr) => (
              <React.Fragment key={idx}>
                <span>{b}</span>
                {idx < arr.length - 1 && <span className="hidden sm:inline text-emerald-400/50">·</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Vision, Mission & Institutional Objectives */}
      <section className="py-12 border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="border-b border-white/[0.08] pb-3">
            <span className="text-[11px] font-mono uppercase text-emerald-400 font-semibold tracking-wider">
              Institutional Mandate
            </span>
            <h2 className="text-2xl font-semibold text-[#F3F6F7] font-heading">
              Vision, Mission &amp; Objectives
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="p-6 rounded-2xl border border-white/10 bg-[#0C1519] space-y-2 hover:border-emerald-400/30 transition-colors">
              <span className="text-[10px] font-mono uppercase font-semibold text-emerald-400 tracking-wider block">
                Our Vision
              </span>
              <h3 className="text-base font-semibold text-[#F3F6F7] font-heading">
                Student-Led DeepTech &amp; Venture Creation
              </h3>
              <p className="text-xs sm:text-sm text-[#9CB0B8] leading-relaxed">
                To cultivate an engineering-first entrepreneurial culture at HITAM where students identify practical regional and industrial problems and build sustainable technology ventures.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-white/10 bg-[#0C1519] space-y-2 hover:border-emerald-400/30 transition-colors">
              <span className="text-[10px] font-mono uppercase font-semibold text-emerald-400 tracking-wider block">
                Our Mission
              </span>
              <h3 className="text-base font-semibold text-[#F3F6F7] font-heading">
                Structured Foundry &amp; Makerspace Access
              </h3>
              <p className="text-xs sm:text-sm text-[#9CB0B8] leading-relaxed">
                To bridge classroom theory and product commercialization by providing open laboratory bays, faculty and industry mentorship, peer co-founder networks, and patent support.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-white/10 bg-[#0C1519] space-y-2 hover:border-emerald-400/30 transition-colors">
              <span className="text-[10px] font-mono uppercase font-semibold text-emerald-400 tracking-wider block">
                Core Objectives
              </span>
              <h3 className="text-base font-semibold text-[#F3F6F7] font-heading">
                Campus-Wide Innovation Outcomes
              </h3>
              <ul className="space-y-1.5 text-xs text-[#9CB0B8]">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Foster interdisciplinary student teams across branches.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Support prototype validation through makerspace bays.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Connect teams with state ecosystem grants and conclaves.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pillars Grid */}
      <section id="catalyst" className="py-12 border-b border-white/[0.08] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <span className="text-[11px] font-mono uppercase text-emerald-400 font-semibold">
                {about.pillarsSection.eyebrow}
              </span>
              <h2 className="text-2xl font-semibold text-[#F3F6F7] font-heading">
                {about.pillarsSection.title}
              </h2>
            </div>
            <span className="text-xs font-mono text-[#7F939C]">{about.pillarsSection.frameworkTag}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pillars.map((p) => (
              <div
                key={p.num}
                className="p-6 rounded-2xl border border-white/10 bg-[#0C1519] space-y-2 hover:border-emerald-400/30 transition-colors"
              >
                <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-emerald-400">
                  <span>Pillar {p.num}</span>
                  <span className="text-[#7F939C] font-normal">HITAM EDC</span>
                </div>
                <h3 className="text-base font-semibold text-[#F3F6F7] font-heading">{p.title}</h3>
                <p className="text-xs text-[#9CB0B8] leading-relaxed pt-1">{p.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities & IP Charter */}
      <section id="patents" className="py-12 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="text-[11px] font-mono uppercase text-emerald-400 font-semibold tracking-wider">
                Founder Protection
              </span>
              <h2 className="text-2xl font-semibold text-[#F3F6F7] font-heading">
                The EDC Student IP Charter
              </h2>
              <p className="text-xs sm:text-sm text-[#9CB0B8] leading-relaxed">
                We believe students own their minds. Unlike traditional academic incubators that demand university equity upfront, EDC HITAM grants 100% intellectual property ownership to student inventors for all work created in our makerspace bays.
              </p>

              <ul className="space-y-2.5 text-xs text-[#E4ECEF] pt-2 font-mono">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Zero Equity Taken During Classroom Prototyping</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Subsidized Patent Searches with Empaneled Attorneys</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Direct Transition to Private Limited Incorporation</span>
                </li>
              </ul>
            </div>

            <div
              id="maker-bay"
              className="p-6 rounded-2xl border border-white/10 bg-[#0C1519] space-y-4 scroll-mt-24"
            >
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#F3F6F7]">
                <Building2 className="h-4 w-4 text-emerald-400" />
                <span>Green Campus Makerspace Specs</span>
              </div>
              <div id="makerspace" className="space-y-2.5 text-xs text-[#9CB0B8] divide-y divide-white/[0.08]">
                <div className="pt-2.5 flex justify-between gap-4">
                  <span className="font-mono text-[#7F939C]">3D Rapid Prototyping:</span>
                  <strong className="text-[#F3F6F7] text-right">Creality &amp; Prusa FDM + SLA Resins</strong>
                </div>
                <div className="pt-2.5 flex justify-between gap-4">
                  <span className="font-mono text-[#7F939C]">CNC Fabrication:</span>
                  <strong className="text-[#F3F6F7] text-right">4-Axis Laser Cutter &amp; Sheet Router</strong>
                </div>
                <div className="pt-2.5 flex justify-between gap-4">
                  <span className="font-mono text-[#7F939C]">Electronics Lab:</span>
                  <strong className="text-[#F3F6F7] text-right">Tektronix DSOs, PCB Etchers, IoT Rigs</strong>
                </div>
                <div className="pt-2.5 flex justify-between gap-4">
                  <span className="font-mono text-[#7F939C]">Cloud Compute:</span>
                  <strong className="text-[#F3F6F7] text-right">Free Supabase &amp; AWS Student Credits</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
