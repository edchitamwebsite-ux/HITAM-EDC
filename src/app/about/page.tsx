'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { 
  Building2, 
  Cpu, 
  FileCheck2, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  MapPin, 
  Globe 
} from 'lucide-react';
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
    <div className="bg-white text-slate-700 min-h-screen pb-16">
      <PageHeader
        eyebrow={about.header.eyebrow}
        title={about.header.title}
        description={about.header.description}
        actions={
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#CBD5E1] bg-white hover:bg-slate-50 text-xs font-semibold text-[#1D3461] transition-colors"
          >
            Contact Secretariat
          </Link>
        }
      />

      {/* Institutional Charter Framing Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="w-full rounded-md bg-[#1D3461] border border-[#376996] p-6 sm:p-8 flex flex-col justify-between gap-6 text-white">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-[#5A83B5] uppercase font-bold tracking-wider block">
              {about.panoramicBanner.badge}
            </span>
            <h2 className="text-lg sm:text-2xl font-bold font-heading">
              {about.panoramicBanner.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-300 border-t border-[#376996]/60 pt-4">
            {about.panoramicBanner.badges.map((b, idx, arr) => (
              <React.Fragment key={idx}>
                <span>{b}</span>
                {idx < arr.length - 1 && <span className="hidden sm:inline text-[#376996]">·</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Vision, Mission & Institutional Objectives */}
      <section className="py-12 border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="border-b border-[#E2E8F0] pb-3">
            <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider">
              Institutional Mandate
            </span>
            <h2 className="text-2xl font-bold text-[#1D3461] font-heading">
              Vision, Mission &amp; Objectives
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="p-6 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
              <span className="text-[10px] font-mono uppercase font-bold text-[#437BC1] tracking-wider block">
                Our Vision
              </span>
              <h3 className="text-base font-bold text-[#1D3461] font-heading">
                Student-Led DeepTech &amp; Venture Creation
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                To cultivate an engineering-first entrepreneurial culture at HITAM where students identify practical regional and industrial problems and build sustainable technology ventures.
              </p>
            </div>

            <div className="p-6 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
              <span className="text-[10px] font-mono uppercase font-bold text-[#437BC1] tracking-wider block">
                Our Mission
              </span>
              <h3 className="text-base font-bold text-[#1D3461] font-heading">
                Structured Foundry &amp; Makerspace Access
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                To bridge classroom theory and product commercialization by providing open laboratory bays, faculty and industry mentorship, peer co-founder networks, and patent support.
              </p>
            </div>

            <div className="p-6 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
              <span className="text-[10px] font-mono uppercase font-bold text-[#437BC1] tracking-wider block">
                Core Objectives
              </span>
              <h3 className="text-base font-bold text-[#1D3461] font-heading">
                Campus-Wide Innovation Outcomes
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#437BC1] shrink-0 mt-0.5" />
                  <span>Foster interdisciplinary student teams across branches.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#437BC1] shrink-0 mt-0.5" />
                  <span>Support prototype validation through makerspace bays.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#437BC1] shrink-0 mt-0.5" />
                  <span>Connect teams with state ecosystem grants and conclaves.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pillars Grid */}
      <section id="catalyst" className="py-12 border-b border-[#E2E8F0] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                {about.pillarsSection.eyebrow}
              </span>
              <h2 className="text-2xl font-bold text-[#1D3461] font-heading">
                {about.pillarsSection.title}
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400">{about.pillarsSection.frameworkTag}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pillars.map((p) => (
              <div
                key={p.num}
                className="p-6 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-2 hover:border-[#376996]/50 transition-colors shadow-xs"
              >
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#437BC1]">
                  <span>Pillar {p.num}</span>
                  <span className="text-slate-400 font-normal">HITAM EDC</span>
                </div>
                <h3 className="text-base font-bold text-[#1D3461] font-heading">
                  {p.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed pt-1">
                  {p.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities & IP Charter */}
      <section id="patents" className="py-12 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            
            <div className="space-y-4">
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider">
                Founder Protection
              </span>
              <h2 className="text-2xl font-bold text-[#1D3461] font-heading">
                The EDC Student IP Charter
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                We believe students own their minds. Unlike traditional academic incubators that demand university equity upfront, EDC HITAM grants 100% intellectual property ownership to student inventors for all work created in our makerspace bays.
              </p>
              
              <ul className="space-y-2.5 text-xs text-slate-700 pt-2 font-mono">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#437BC1] shrink-0" />
                  <span>Zero Equity Taken During Classroom Prototyping</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#437BC1] shrink-0" />
                  <span>Subsidized Patent Searches with Empaneled Attorneys</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#437BC1] shrink-0" />
                  <span>Direct Transition to Private Limited Incorporation</span>
                </li>
              </ul>
            </div>

            <div id="maker-bay" className="p-6 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] space-y-4 shadow-xs scroll-mt-24">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#1D3461]">
                <Building2 className="h-4 w-4 text-[#437BC1]" />
                <span>Green Campus Makerspace Specs</span>
              </div>
              <div className="space-y-2 text-xs text-slate-600 divide-y divide-[#E2E8F0]">
                <div className="pt-2 flex justify-between">
                  <span className="font-mono text-slate-500">3D Rapid Prototyping:</span>
                  <strong className="text-[#1D3461]">Creality & Prusa FDM + SLA Resins</strong>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="font-mono text-slate-500">CNC Fabrication:</span>
                  <strong className="text-[#1D3461]">4-Axis Laser Cutter & Sheet Router</strong>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="font-mono text-slate-500">Electronics Lab:</span>
                  <strong className="text-[#1D3461]">Tektronix DSOs, PCB Etchers, IoT Rigs</strong>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="font-mono text-slate-500">Cloud Compute:</span>
                  <strong className="text-[#1D3461]">Free Supabase & AWS Student Credits</strong>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
