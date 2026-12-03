'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isSmallOrTouchDevice(): boolean {
  if (typeof window === 'undefined') return true;
  const narrow = window.innerWidth < 768;
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return narrow || coarse;
}

/**
 * Smoothly scrolls to a homepage anchor section while honoring prefers-reduced-motion.
 */
export function scrollToHomepageSection(sectionId: string): void {
  if (typeof window === 'undefined') return;
  const target = document.getElementById(sectionId);
  if (!target) return;
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

// Shared module-level IntersectionObserver so scroll reveals stay lightweight and fire once.
const observerCallbacks = new WeakMap<Element, () => void>();
let sharedRevealObserver: IntersectionObserver | null = null;

function getSharedRevealObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return null;
  if (!sharedRevealObserver) {
    sharedRevealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = observerCallbacks.get(entry.target);
            if (cb) cb();
            sharedRevealObserver?.unobserve(entry.target);
            observerCallbacks.delete(entry.target);
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -32px 0px' }
    );
  }
  return sharedRevealObserver;
}

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  immediate?: boolean;
  onRevealed?: () => void;
}

/**
 * Single-shot editorial scroll reveal wrapper.
 * - Uses GPU-composited opacity & translate3d transitions only
 * - Never hides above-the-fold content or delays initial paint if observer is unavailable
 * - Releases will-change immediately after transition completion
 */
export function RevealSection({
  children,
  className,
  delayMs = 0,
  immediate = false,
  onRevealed,
}: RevealSectionProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const onRevealedRef = React.useRef(onRevealed);
  onRevealedRef.current = onRevealed;
  const [isVisible, setIsVisible] = React.useState(true);
  const [animating, setAnimating] = React.useState(false);

  React.useEffect(() => {
    const notify = () => {
      if (onRevealedRef.current) onRevealedRef.current();
    };

    if (immediate || prefersReducedMotion()) {
      setIsVisible(true);
      setAnimating(false);
      notify();
      return;
    }

    const el = ref.current;
    const observer = getSharedRevealObserver();
    if (!el || !observer) {
      setIsVisible(true);
      setAnimating(false);
      notify();
      return;
    }

    // Keep initially visible / above-the-fold elements immediately shown with zero flicker
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      setIsVisible(true);
      setAnimating(false);
      notify();
      return;
    }

    setIsVisible(false);
    setAnimating(true);

    observerCallbacks.set(el, () => {
      setIsVisible(true);
      notify();
    });
    observer.observe(el);

    return () => {
      observer.unobserve(el);
      observerCallbacks.delete(el);
    };
  }, [immediate]);

  // Drop will-change once reveal finishes so GPU layers are not retained idle
  React.useEffect(() => {
    if (!animating || !isVisible) return;
    const timer = window.setTimeout(() => {
      setAnimating(false);
    }, 680 + Math.min(delayMs, 320));
    return () => window.clearTimeout(timer);
  }, [animating, isVisible, delayMs]);

  return (
    <div
      ref={ref}
      style={{
        transitionProperty: animating ? 'opacity, transform' : undefined,
        transitionDuration: animating ? '560ms' : undefined,
        transitionTimingFunction: animating ? 'cubic-bezier(0.22, 1, 0.36, 1)' : undefined,
        transitionDelay: animating ? `${Math.min(delayMs, 320)}ms` : undefined,
        willChange: animating ? 'opacity, transform' : undefined,
      }}
      className={cn(
        !isVisible ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0',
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
  /** Scroll multiplier relative to element viewport center (e.g. 0.04 to 0.1). */
  speed?: number;
  /** Maximum vertical travel in pixels (clamped symmetrically). */
  maxOffset?: number;
  /** Invert travel direction for opposing depth layers. */
  invert?: boolean;
}

/**
 * Zero-rerender, requestAnimationFrame-driven GPU scroll parallax layer (`translate3d`).
 * Mutates element transform directly to eliminate React reconciliation during scrolling.
 * Automatically disabled on < 768px viewports, coarse touch pointers, and reduced-motion.
 */
export function ParallaxLayer({
  children,
  className,
  speed = 0.06,
  maxOffset = 14,
  invert = false,
}: ParallaxLayerProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let rafId: number | null = null;
    let lastApplied = Number.NaN;

    const resetTransform = () => {
      if (!el) return;
      el.style.transform = '';
      el.style.willChange = 'auto';
      lastApplied = Number.NaN;
    };

    const isParallaxActive = () => !prefersReducedMotion() && !isSmallOrTouchDevice();

    const updatePosition = () => {
      rafId = null;
      if (!isParallaxActive()) {
        resetTransform();
        return;
      }

      const rect = el.getBoundingClientRect();
      // Skip off-screen updates to keep scrolling effortless
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) {
        return;
      }

      const viewportCenter = window.innerHeight / 2;
      const elementCenter = rect.top + rect.height / 2;
      const deltaFromCenter = elementCenter - viewportCenter;
      const rawOffset = deltaFromCenter * speed * (invert ? -1 : 1);
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, Math.round(rawOffset * 10) / 10));

      if (Number.isNaN(lastApplied) || Math.abs(clamped - lastApplied) >= 0.1) {
        el.style.willChange = 'transform';
        el.style.transform = `translate3d(0, ${clamped}px, 0)`;
        lastApplied = clamped;
      }
    };

    const scheduleUpdate = () => {
      if (!isParallaxActive()) {
        resetTransform();
        return;
      }
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updatePosition);
    };

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    const handleCapabilityChange = () => {
      if (!isParallaxActive()) {
        resetTransform();
      } else {
        scheduleUpdate();
      }
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleCapabilityChange, { passive: true });
    motionQuery?.addEventListener?.('change', handleCapabilityChange);

    if (isParallaxActive()) {
      updatePosition();
    } else {
      resetTransform();
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleCapabilityChange);
      motionQuery?.removeEventListener?.('change', handleCapabilityChange);
      resetTransform();
    };
  }, [speed, maxOffset, invert]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
