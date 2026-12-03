'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Cpu, ShieldCheck, Wrench } from 'lucide-react';
import { MakerspaceBay } from '@/lib/data-store';
import { ProtectedImage } from '@/components/security/ProtectedImage';
import { ParallaxLayer, RevealSection } from './MotionPrimitives';

interface CampusMakerspaceSpotlightProps {
  bays: MakerspaceBay[];
}

/**
 * Editorial Campus Makerspace & Prototyping Infrastructure band.
 * Bridges light canvas sections with soft tonal shading, card lift hovers,
 * gently scaled photography, and restrained GPU depth parallax.
 */
export function CampusMakerspaceSpotlight({ bays }: CampusMakerspaceSpotlightProps) {
  const previewBays = bays.slice(0, 4);

  return (
    <section
      id="makerspace"
      className="scroll-mt-16 py-16 lg:py-20 bg-gradient-to-b from-white via-[#F8FAFC] to-[#F4F7FB] border-b border-[#E2E8F0] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Editorial Story + Makerspace Bay Capabilities */}
          <div className="lg:col-span-6 space-y-6">
            <RevealSection>
              <div className="space-y-3">
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider block">
                  02 // Campus Prototyping Infrastructure
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3461] font-heading leading-tight">
                  Hardware &amp; Software Foundry Inside HITAM Green Campus
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
                  From IoT sensor rigs and precision PCB assembly to edge AI compute benches, student builders access dedicated prototyping bays without surrendering intellectual property.
                </p>
              </div>
            </RevealSection>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {previewBays.map((bay, idx) => (
                <RevealSection key={bay.id} delayMs={idx * 65}>
                  <div className="edc-editorial-card h-full p-4 rounded-md border border-[#E2E8F0] bg-white space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase text-[#437BC1]">
                        {bay.bayNumber}
                      </span>
                      <Cpu className="h-3.5 w-3.5 text-[#174581] shrink-0" />
                    </div>
                    <h3 className="text-xs font-bold text-[#1D3461] font-heading leading-snug">
                      {bay.name}
                    </h3>
                    {bay.equipment && bay.equipment.length > 0 && (
                      <p className="text-[11px] font-mono text-slate-500 truncate">
                        {bay.equipment.slice(0, 2).join(' · ')}
                      </p>
                    )}
                  </div>
                </RevealSection>
              ))}
            </div>

            <RevealSection delayMs={180}>
              <div className="pt-3 flex flex-wrap items-center gap-5 border-t border-[#E2E8F0]">
                <Link
                  href="/about#makerspace"
                  className="group edc-cta-motion inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#1D3461] hover:text-[#437BC1]"
                >
                  <Wrench className="h-3.5 w-3.5 text-[#437BC1]" />
                  <span>Explore {bays.length || 6} Makerspace Bays</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  href="/dashboard"
                  className="group edc-cta-motion inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#437BC1] hover:text-[#174581]"
                >
                  <span>Reserve Bay Slot (Students)</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </RevealSection>
          </div>

          {/* Right Column: Visual Storytelling Photography with Subtle Depth Parallax */}
          <div className="lg:col-span-6">
            <RevealSection delayMs={120}>
              <div className="relative">
                {/* Subtle opposing geometric framing layer */}
                <ParallaxLayer speed={0.04} maxOffset={10} invert className="hidden md:block">
                  <div
                    aria-hidden="true"
                    className="absolute -top-3.5 -right-3.5 w-full h-full rounded-md border border-[#CBD5E1]/90 bg-white/70 pointer-events-none"
                  />
                </ParallaxLayer>

                <ParallaxLayer speed={0.06} maxOffset={12}>
                  <div className="edc-editorial-card relative rounded-md border border-[#E2E8F0] bg-white p-2.5 shadow-sm">
                    <div className="edc-card-image relative aspect-[16/10] w-full rounded overflow-hidden bg-slate-100 border border-[#E2E8F0]">
                      <ProtectedImage
                        src="/images/events/11july.png"
                        alt="HITAM student builders prototyping in the Green Makerspace lab"
                        objectFit="cover"
                        aspectRatioClass="w-full h-full"
                        showWatermark={true}
                        enableAntiCapture={true}
                      />
                    </div>

                    <div className="mt-3 px-2 pb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="inline-flex items-center gap-1.5 text-[#1D3461] font-semibold">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#437BC1]" />
                        100% Student-Owned IP Charter
                      </span>
                      <span className="text-slate-500">HITAM Green Campus Labs</span>
                    </div>
                  </div>
                </ParallaxLayer>
              </div>
            </RevealSection>
          </div>
        </div>
      </div>
    </section>
  );
}
