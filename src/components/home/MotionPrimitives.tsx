'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollToHomepageSection(sectionId: string): void {
  if (typeof window === 'undefined') return;
  const target = document.getElementById(sectionId);
  if (!target) return;
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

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
      { threshold: 0.06, rootMargin: '0px 0px -28px 0px' }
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
