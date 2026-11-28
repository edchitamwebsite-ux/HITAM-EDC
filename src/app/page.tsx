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

export default function HomePage() {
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
                <span>HYDERABAD INSTITUTE OF TECHNOLOGY AND MANAGEMENT</span>
                <span className="text-[#376996]">·</span>
                <span className="text-slate-200">EDC AUTONOMOUS</span>
              </div>

              {/* Display Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.12] font-heading">
                Where Student Ingenuity Becomes <br className="hidden sm:inline" />
                <span className="text-white underline decoration-[#437BC1] decoration-4 underline-offset-8">
                  Venture-Grade
                </span> Innovation.
              </h1>

              {/* Factual, Grounded Description */}
              <p className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                Backing undergraduate engineers, hardware makers, and researchers at HITAM through dedicated electronics prototyping bays, full patent legal grants, and direct investor acceleration.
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
                  Pitch Your Idea
                </Button>

                <Button
                  variant="outline-dark"
                  size="lg"
                  onClick={handleOpenRegisterModal}
                  className="text-xs font-semibold gap-1.5"
                >
                  <span>Explore Flagship Conclave</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>

              {/* Accreditation Hairline Strip */}
              <div className="pt-4 border-t border-[#376996]/60 flex flex-wrap items-center gap-5 text-xs text-slate-300 font-mono">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#5A83B5]" /> NAAC A+ Accredited
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#5A83B5]" /> T-Hub Ecosystem Partner
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#5A83B5]" /> 24/7 Green Makerspace
                </span>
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
              <div className="md:px-4 text-left">
                <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono block">
                  45+
                </span>
                <span className="text-[11px] font-mono text-slate-300 uppercase tracking-tight mt-0.5 block">
                  Startups Incubated
                </span>
              </div>
              <div className="md:px-4 text-left pt-3 md:pt-0">
                <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono block">
                  ₹14.2 Cr
                </span>
                <span className="text-[11px] font-mono text-slate-300 uppercase tracking-tight mt-0.5 block">
                  Capital Facilitated
                </span>
              </div>
              <div className="md:px-4 text-left pt-3 md:pt-0">
                <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono block">
                  65+
                </span>
                <span className="text-[11px] font-mono text-slate-300 uppercase tracking-tight mt-0.5 block">
                  Active Mentors & VCs
                </span>
              </div>
              <div className="md:px-4 text-left pt-3 md:pt-0">
                <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono block">
                  18,500+
                </span>
                <span className="text-[11px] font-mono text-slate-300 uppercase tracking-tight mt-0.5 block">
                  Students Impacted
                </span>
              </div>
              <div className="md:px-4 text-left pt-3 md:pt-0">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#5A83B5] font-mono block">
                  5,000+
                </span>
                <span className="text-[11px] font-mono text-slate-300 uppercase tracking-tight mt-0.5 block">
                  Conclave Footfall
                </span>
              </div>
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
                Foundry Methodology
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                From Classroom Prototypes to Campus Startups
              </h2>
            </div>
            <p className="text-xs text-slate-500 max-w-md leading-relaxed">
              Systematic 4-stage engineering foundry: students move from validated industrial discovery to rapid makerspace iteration, patent drafting, and seed investor pitching.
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
                Catalyst Incubation Directory
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                Born in HITAM Labs
              </h2>
            </div>
            <Link
              href="/startups"
              className="text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1"
            >
              <span>Explore All 45+ Ventures</span>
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
                Student Builder Network
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading">
                Open Co-Founder & Technical Roles
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Incubated campus startups currently recruiting student engineers, CAD designers, and product leads.
              </p>
            </div>
            <Link
              href="/opportunities"
              className="text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581] flex items-center gap-1"
            >
              <span>View All Open Positions</span>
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
            <span>T-Hub Hyderabad</span>
            <span className="text-slate-300 hidden sm:inline">·</span>
            <span>WE Hub Telangana</span>
            <span className="text-slate-300 hidden sm:inline">·</span>
            <span>MSME Incubation Centre</span>
            <span className="text-slate-300 hidden sm:inline">·</span>
            <span>NITI Aayog AIC Pipeline</span>
            <span className="text-slate-300 hidden sm:inline">·</span>
            <span className="text-[#174581] font-bold">MHRD IIC 5-Star Rated</span>
          </div>
        </div>
      </section>

      {/* Conversion Banner (#174581 Dark Container with Single White CTA) */}
      <section className="bg-[#174581] text-white py-14 border-b border-[#376996]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-2xl font-bold text-white font-heading tracking-tight">
              Have a Problem You Want to Solve?
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              We back student founders from their earliest whiteboard schematics to corporate incorporation. All intellectual property remains 100% student-owned under the EDC Charter.
            </p>
          </div>
          <Button
            variant="white-primary"
            size="lg"
            onClick={handleOpenPitchModal}
            className="text-xs font-bold gap-2 shrink-0 shadow-sm"
          >
            <Sparkles className="h-4 w-4 text-[#174581]" />
            Submit Your Idea
          </Button>
        </div>
      </section>

    </div>
  );
}
