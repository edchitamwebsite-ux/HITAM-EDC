'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Cpu, ShieldCheck, Wrench } from 'lucide-react';
import { MakerspaceBay } from '@/lib/data-store';
import { ProtectedImage } from '@/components/security/ProtectedImage';
import { RevealSection } from './MotionPrimitives';

interface CampusMakerspaceSpotlightProps {
  bays: MakerspaceBay[];
}

export function CampusMakerspaceSpotlight({ bays }: CampusMakerspaceSpotlightProps) {
  const previewBays = bays.slice(0, 4);

  return (
    <section
      id="makerspace"
      className="scroll-mt-20 py-16 lg:py-20 bg-gradient-to-b from-[#070D10] via-[#091217] to-[#070D10] border-b border-white/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Dark Editorial Story + Makerspace Bay Capabilities */}
          <div className="lg:col-span-6 space-y-6">
            <RevealSection>
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-emerald-400 font-semibold tracking-wider">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  02 // Campus Prototyping Infrastructure
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F3F6F7] font-heading leading-tight">
                  Hardware &amp; Software Foundry Inside HITAM Green Campus
                </h2>
                <p className="text-xs sm:text-sm text-[#9CB0B8] leading-relaxed max-w-xl">
                  From IoT sensor rigs and precision PCB assembly to edge AI compute benches, student builders access dedicated prototyping bays without surrendering intellectual property.
                </p>
              </div>
            </RevealSection>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {previewBays.map((bay, idx) => (
                <RevealSection key={bay.id} delayMs={idx * 65}>
                  <div className="edc-editorial-card h-full p-4 rounded-xl border border-white/10 bg-[#0C1519] space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-semibold uppercase text-emerald-400">
                        {bay.bayNumber}
                      </span>
                      <Cpu className="h-3.5 w-3.5 text-white/55 shrink-0" />
                    </div>
                    <h3 className="text-xs font-semibold text-[#F3F6F7] font-heading leading-snug">
                      {bay.name}
                    </h3>
                    {bay.equipment && bay.equipment.length > 0 && (
                      <p className="text-[11px] font-mono text-[#7F939C] truncate">
                        {bay.equipment.slice(0, 2).join(' · ')}
                      </p>
                    )}
                  </div>
                </RevealSection>
              ))}
            </div>

            <RevealSection delayMs={180}>
              <div className="pt-3 flex flex-wrap items-center gap-5 border-t border-white/[0.08]">
                <Link
                  href="/about#makerspace"
                  className="group edc-cta-motion inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#F3F6F7] hover:text-emerald-300"
                >
                  <Wrench className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Explore {bays.length || 6} Makerspace Bays</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  href="/dashboard"
                  className="group edc-cta-motion inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-400 hover:text-emerald-300"
                >
                  <span>Reserve Bay Slot (Students)</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </RevealSection>
          </div>

          {/* Right Column: Lab Photography Frame */}
          <div className="lg:col-span-6">
            <RevealSection delayMs={120}>
              <div className="edc-editorial-card relative rounded-2xl border border-white/10 bg-[#0C1519] p-3 shadow-xl">
                <div className="edc-card-image relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#060D10] border border-white/10">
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
                  <span className="inline-flex items-center gap-1.5 text-[#F3F6F7] font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    100% Student-Owned IP Charter
                  </span>
                  <span className="text-[#7F939C]">HITAM Green Campus Labs</span>
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </div>
    </section>
  );
}
