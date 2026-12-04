'use client';

import * as React from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { prefersReducedMotion } from './MotionSystemProvider';

interface CinematicIntroProps {
  onComplete: () => void;
}

const INTRO_SESSION_KEY = 'edc_aurora_intro_played_v1';

/**
 * Brief, theatrical golden-portal opening sequence (Section 5.1):
 * - Reveals EDC HITAM emblem on deep charcoal/teal backdrop
 * - Ignites a vertical golden doorway seam & parts cleanly into the full-screen desert hero
 * - Persists completion in sessionStorage so returning visitors land directly on the hero
 * - Includes an instant Skip Intro action and full prefers-reduced-motion bypass
 */
export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [visible, setVisible] = React.useState(false);
  const overlayRef = React.useRef<HTMLDivElement | null>(null);
  const leftPanelRef = React.useRef<HTMLDivElement | null>(null);
  const rightPanelRef = React.useRef<HTMLDivElement | null>(null);
  const seamRef = React.useRef<HTMLDivElement | null>(null);
  const brandRef = React.useRef<HTMLDivElement | null>(null);
  const doneRef = React.useRef(false);

  const finishIntro = React.useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {}
    setVisible(false);
    onComplete();
  }, [onComplete]);

  React.useEffect(() => {
    if (prefersReducedMotion()) {
      finishIntro();
      return;
    }

    try {
      if (sessionStorage.getItem(INTRO_SESSION_KEY) === '1') {
        finishIntro();
        return;
      }
    } catch {}

    setVisible(true);
  }, [finishIntro]);

  React.useEffect(() => {
    if (!visible) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: finishIntro,
      });

      tl.fromTo(
        brandRef.current,
        { opacity: 0, scale: 0.94, filter: 'blur(6px)' },
        { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out' }
      )
        .fromTo(
          seamRef.current,
          { scaleY: 0, opacity: 0.4 },
          { scaleY: 1, opacity: 1, duration: 0.48, ease: 'power3.inOut' },
          '-=0.18'
        )
        .to(brandRef.current, { opacity: 0, y: -12, duration: 0.3, ease: 'power2.in' }, '+=0.18')
        .to(seamRef.current, { width: '16px', opacity: 0, duration: 0.35, ease: 'power2.out' }, '<')
        .to(
          leftPanelRef.current,
          { xPercent: -102, duration: 0.85, ease: 'expo.inOut' },
          '-=0.22'
        )
        .to(
          rightPanelRef.current,
          { xPercent: 102, duration: 0.85, ease: 'expo.inOut' },
          '<'
        );
    }, overlayRef);

    return () => ctx.revert();
  }, [visible, finishIntro]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      role="region"
      aria-label="Opening sequence"
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden select-none"
    >
      {/* Left & Right Portal Doors */}
      <div
        ref={leftPanelRef}
        className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-br from-[#15191A] to-[#102F35]"
      />
      <div
        ref={rightPanelRef}
        className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-bl from-[#15191A] to-[#102F35]"
      />

      {/* Glowing Golden Sand Doorway Seam (#D5A45D) */}
      <div
        ref={seamRef}
        aria-hidden="true"
        className="relative z-10 h-[58vh] w-[2px] origin-center rounded-full bg-gradient-to-b from-transparent via-[#D5A45D] to-transparent shadow-[0_0_42px_rgba(213,164,93,0.9)]"
      />

      {/* Centered Identity Emblem */}
      <div ref={brandRef} className="absolute z-20 flex flex-col items-center gap-3.5 text-center px-6">
        <div className="rounded-2xl border border-[#D5A45D]/40 bg-[#102F35]/92 px-6 py-3.5 flex items-center justify-center shadow-[0_0_40px_rgba(213,164,93,0.22)]">
          <Image
            src="/images/brand/edc-logo-white.png"
            alt="EDC HITAM Official Logo"
            width={168}
            height={78}
            unoptimized
            className="h-12 sm:h-14 w-auto object-contain"
            priority
          />
        </div>
        <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#F5F2E9]/90">
          EDC HITAM · HYDERABAD
        </span>
      </div>

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={finishIntro}
        className="absolute bottom-7 right-7 z-30 rounded-full border border-white/25 bg-[#15191A]/75 hover:bg-white hover:text-[#15191A] backdrop-blur-md px-4 py-1.5 text-[11px] font-mono font-medium text-white transition-colors cursor-pointer"
      >
        Skip Intro →
      </button>
    </div>
  );
}
