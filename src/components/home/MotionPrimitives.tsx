'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isSmallTouchViewport(): boolean {
  if (typeof window === 'undefined') return true;
  const narrow = window.innerWidth < 768;
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return narrow || coarse;
}

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  immediate?: boolean;
}

/**
 * Restrained scroll-triggered reveal wrapper inspired by institutional editorial pacing.
 * Respects prefers-reduced-motion and renders content visibly if observer is unavailable.
 */
export function RevealSection({
  children,
  className,
  delayMs = 0,
  immediate = false,
}: RevealSectionProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = React.useState(immediate);
  const [motionEnabled, setMotionEnabled] = React.useState(false);

  React.useEffect(() => {
    if (immediate || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      setMotionEnabled(false);
      return;
    }

    const el = ref.current;
    if (!el) {
      setIsVisible(true);
      return;
    }

    // If element is already near or above the fold on mount, reveal immediately without flicker
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      setIsVisible(true);
      setMotionEnabled(false);
      return;
    }

    setMotionEnabled(true);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div
      ref={ref}
      style={
        motionEnabled
          ? {
              transitionDelay: `${Math.min(delayMs, 320)}ms`,
            }
          : undefined
      }
      className={cn(
        motionEnabled
          ? 'transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity,transform]'
          : '',
        motionEnabled && !isVisible ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0',
        className
      )}
    >
      {children}
    </div>
  );
}

interface ParallaxLayerProps {
  children: React.ReactNode;
  className?: string;
  /** Scroll multiplier relative to element viewport center (e.g. 0.06 to 0.14). */
  speed?: number;
  /** Maximum vertical travel in pixels (clamped symmetrically). */
  maxOffset?: number;
  /** Invert travel direction for opposing depth layers. */
  invert?: boolean;
}

/**
 * Lightweight GPU-composited scroll parallax layer (`translate3d`).
 * Automatically disables on small viewports, coarse touch pointers, and reduced-motion preferences.
 */
export function ParallaxLayer({
  children,
  className,
  speed = 0.08,
  maxOffset = 18,
  invert = false,
}: ParallaxLayerProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [offsetY, setOffsetY] = React.useState(0);
  const [enabled, setEnabled] = React.useState(false);

  React.useEffect(() => {
    const evaluateCapability = () => {
      const canAnimate = !prefersReducedMotion() && !isSmallTouchViewport();
      setEnabled(canAnimate);
      if (!canAnimate) setOffsetY(0);
    };

    evaluateCapability();

    let rafId: number | null = null;
    const updatePosition = () => {
      rafId = null;
      if (prefersReducedMotion() || isSmallTouchViewport()) {
        setOffsetY(0);
        return;
      }
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const elementCenter = rect.top + rect.height / 2;
      const deltaFromCenter = elementCenter - viewportCenter;
      const rawOffset = deltaFromCenter * speed * (invert ? -1 : 1);
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, Math.round(rawOffset * 10) / 10));
      setOffsetY(clamped);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updatePosition);
    };

    const handleResize = () => {
      evaluateCapability();
      handleScroll();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    updatePosition();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [speed, maxOffset, invert]);

  return (
    <div
      ref={containerRef}
      style={
        enabled
          ? {
              transform: `translate3d(0, ${offsetY}px, 0)`,
              willChange: 'transform',
            }
          : undefined
      }
      className={cn('transition-transform duration-75 ease-out', className)}
    >
      {children}
    </div>
  );
}
