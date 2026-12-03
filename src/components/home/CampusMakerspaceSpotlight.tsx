'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Cpu, ShieldCheck, Wrench } from 'lucide-react';
import { MakerspaceBay } from '@/lib/data-store';
import { ProtectedImage } from '@/components/security/ProtectedImage';
import {
  KineticHeading,
  MaskedReveal,
  ImageMaskReveal,
  ParallaxFrame,
  TiltCard,
} from '@/components/motion/MotionPrimitives';

interface CampusMakerspaceSpotlightProps {
  bays: MakerspaceBay[];
}

/**
 * Light Warm-Ivory (#F5F2E9) section with Charcoal (#15191A) editorial typography,
 * Muted Emerald (#65A88A) accents, scroll-driven image mask reveal, and 3D tilt lab bays.
 */
export function CampusMakerspaceSpotlight({ bays }: CampusMakerspaceSpotlightProps) {
  const previewBays = bays.slice(0, 4);

  return (
    <section
      id="makerspace"
      className="scroll-mt-20 py-20 lg:py-24 bg-[#F5F2E9] text-[#15191A] border-b border-[#15191A]/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Story + Interactive 3D Bay Cards */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase text-[#102F35] font-semibold tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-[#65A88A]" />
                02 // Campus Prototyping Infrastructure
              </span>
              <KineticHeading
                as="h2"
                className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#15191A] font-heading leading-tight"
              >
                Hardware & Software Foundry Inside HITAM Green Campus
              </KineticHeading>
              <MaskedReveal delay={0.12}>
                <p className="text-xs sm:text-sm text-[#424B4D] leading-relaxed max-w-xl">
                  From IoT sensor rigs and precision PCB assembly to edge AI compute benches, student builders access dedicated prototyping bays without surrendering intellectual property.
                </p>
              </MaskedReveal>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {previewBays.map((bay, idx) => (
                <MaskedReveal key={bay.id} delay={0.08 * idx}>
                  <TiltCard className="h-full">
                    <div className="h-full p-4 rounded-2xl border border-[#15191A]/10 bg-white hover:border-[#65A88A] transition-colors space-y-1.5 shadow-subtle">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase text-[#65A88A]">
                          {bay.bayNumber}
                        </span>
                        <Cpu className="h-3.5 w-3.5 text-[#102F35] shrink-0" />
                      </div>
                      <h3 className="text-xs font-semibold text-[#15191A] font-heading leading-snug">
                        {bay.name}
                      </h3>
                      {bay.equipment && bay.equipment.length > 0 && (
                        <p className="text-[11px] font-mono text-[#424B4D]/80 truncate">
                          {bay.equipment.slice(0, 2).join(' · ')}
                        </p>
                      )}
                    </div>
                  </TiltCard>
                </MaskedReveal>
              ))}
            </div>

            <MaskedReveal delay={0.2}>
              <div className="pt-3 flex flex-wrap items-center gap-5 border-t border-[#15191A]/10">
                <Link
                  href="/about#makerspace"
                  className="group inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#15191A] hover:text-[#102F35] transition-colors"
                >
                  <Wrench className="h-3.5 w-3.5 text-[#65A88A]" />
                  <span>Explore {bays.length || 6} Makerspace Bays</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#65A88A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  href="/dashboard"
                  className="group inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#102F35] hover:text-[#65A88A] transition-colors"
                >
                  <span>Reserve Bay Slot (Students)</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </MaskedReveal>
          </div>

          {/* Right Column: Expanding Aperture Mask Photography + Parallax Depth */}
          <div className="lg:col-span-6">
            <div className="relative">
              <ParallaxFrame speed={22} className="hidden md:block">
                <div
                  aria-hidden="true"
                  className="absolute -top-3.5 -right-3.5 w-full h-full rounded-2xl border border-[#D5A45D]/45 bg-[#102F35]/[0.05] pointer-events-none"
                />
              </ParallaxFrame>

              <div className="relative rounded-2xl border border-[#15191A]/12 bg-white p-3 shadow-elevated">
                <ImageMaskReveal className="aspect-[16/10] w-full rounded-xl bg-[#102F35]">
                  <ProtectedImage
                    src="/images/events/11july.png"
                    alt="HITAM student builders prototyping in the Green Makerspace lab"
                    objectFit="cover"
                    aspectRatioClass="w-full h-full"
                    showWatermark={true}
                    enableAntiCapture={true}
                  />
                </ImageMaskReveal>

                <div className="mt-3 px-2 pb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="inline-flex items-center gap-1.5 text-[#15191A] font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#65A88A]" />
                    100% Student-Owned IP Charter
                  </span>
                  <span className="text-[#424B4D]">HITAM Green Campus Labs</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
