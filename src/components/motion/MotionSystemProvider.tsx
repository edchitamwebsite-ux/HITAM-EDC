'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { PageTransitionCurtain } from './PageTransitionCurtain';

declare global {
  interface Window {
    __edcLenis?: Lenis | null;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollToSection(sectionId: string): void {
  if (typeof window === 'undefined') return;
  const el = document.getElementById(sectionId);
  if (!el) return;

  if (prefersReducedMotion()) {
    el.scrollIntoView({ behavior: 'auto', block: 'start' });
    return;
  }

  if (window.__edcLenis) {
    window.__edcLenis.scrollTo(el, { offset: -72, duration: 1.15 });
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function MotionSystemProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const progressBarRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (prefersReducedMotion()) {
      window.__edcLenis = null;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95,
    });

    window.__edcLenis = lenis;

    const handleScrollUpdate = ({ progress }: { progress: number }) => {
      ScrollTrigger.update();
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`;
      }
    };

    lenis.on('scroll', handleScrollUpdate);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', handleScrollUpdate);
      lenis.destroy();
      window.__edcLenis = null;
    };
  }, []);

  // Refresh ScrollTrigger & reset Lenis position cleanly on route changes
  React.useEffect(() => {
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <>
      {/* Subtle Top Scroll Progress Indicator (#65A88A -> #D5A45D) */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] pointer-events-none bg-transparent"
      >
        <div
          ref={progressBarRef}
          style={{ transform: 'scaleX(0)' }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#65A88A] via-[#D5A45D] to-[#65A88A]"
        />
      </div>

      <PageTransitionCurtain />
      {children}
    </>
  );
}
