'use client';

import * as React from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';
import { prefersReducedMotion } from './MotionSystemProvider';

function isTouchOrCoarse(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  return window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
}

interface KineticHeadingProps {
  children: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/**
 * Word-by-word masked typography reveal with subtle blur-to-sharp GPU transition.
 */
export function KineticHeading({
  children,
  as: Tag = 'h2',
  className,
  delay = 0,
  immediate = false,
}: KineticHeadingProps) {
  const ref = React.useRef<HTMLHeadingElement | null>(null);
  const words = React.useMemo(() => String(children ?? '').trim().split(/\s+/).filter(Boolean), [children]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const spans = el.querySelectorAll('.edc-k-word');
      if (!spans.length) return;

      const animConfig: gsap.TweenVars = {
        yPercent: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.72,
        stagger: 0.055,
        delay,
        ease: 'power3.out',
        clearProps: 'transform,filter,opacity',
      };

      gsap.set(spans, { yPercent: 108, opacity: 0, filter: 'blur(6px)' });

      const rect = el.getBoundingClientRect();
      if (immediate || rect.top < window.innerHeight * 0.95) {
        gsap.to(spans, animConfig);
      } else {
        gsap.to(spans, {
          ...animConfig,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      }
    }, ref);

    return () => ctx.revert();
  }, [delay, immediate, children]);

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom pb-[0.06em] mr-[0.26em] last:mr-0">
          <span className="edc-k-word inline-block will-change-transform">{word}</span>
        </span>
      ))}
    </Tag>
  );
}

interface MaskedRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
  onRevealed?: () => void;
}

/**
 * Smooth directional clip-path curtain reveal triggered cleanly once via GSAP ScrollTrigger.
 */
export function MaskedReveal({
  children,
  className,
  delay = 0,
  immediate = false,
  onRevealed,
}: MaskedRevealProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const onRevealedRef = React.useRef(onRevealed);
  onRevealedRef.current = onRevealed;

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      onRevealedRef.current?.();
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const rect = el.getBoundingClientRect();
      if (immediate || rect.top < window.innerHeight * 0.9) {
        gsap.fromTo(
          el,
          { opacity: 0, y: 18, clipPath: 'inset(8% 0% 0% 0%)' },
          {
            opacity: 1,
            y: 0,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.68,
            delay,
            ease: 'power3.out',
            clearProps: 'transform,clipPath,opacity',
            onComplete: () => onRevealedRef.current?.(),
          }
        );
      } else {
        gsap.set(el, { opacity: 0, y: 20, clipPath: 'inset(10% 0% 0% 0%)' });
        gsap.to(el, {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.72,
          delay,
          ease: 'power3.out',
          clearProps: 'transform,clipPath,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
          onComplete: () => onRevealedRef.current?.(),
        });
      }
    }, ref);

    return () => ctx.revert();
  }, [delay, immediate]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface ImageMaskRevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Scroll-driven expanding aperture image mask reveal with inner zoom settle.
 */
export function ImageMaskReveal({ children, className }: ImageMaskRevealProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const inner = el.querySelector('img, .edc-mask-inner');
      gsap.set(el, { clipPath: 'inset(8% 6% 8% 6% round 18px)' });
      if (inner) gsap.set(inner, { scale: 1.07 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
      });

      tl.to(el, {
        clipPath: 'inset(0% 0% 0% 0% round 16px)',
        duration: 0.9,
        ease: 'expo.out',
        clearProps: 'clipPath',
      });

      if (inner) {
        tl.to(
          inner,
          {
            scale: 1,
            duration: 1.05,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          0
        );
      }
    }, ref);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={cn('overflow-hidden', className)}>
      {children}
    </div>
  );
}

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Magnetic hover wrapper using gsap.quickTo on pointer-fine desktop screens.
 */
export function MagneticButton({ children, className, strength = 0.24 }: MagneticButtonProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || isTouchOrCoarse()) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      xTo(Math.max(-8, Math.min(8, dx)));
      yTo(Math.max(-8, Math.min(8, dy)));
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      gsap.killTweensOf(el);
    };
  }, [strength]);

  return (
    <div ref={ref} className={cn('inline-block', className)}>
      {children}
    </div>
  );
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Subtle 3D tilt + golden/emerald rim spotlight on desktop; clean elevation on touch devices.
 */
export function TiltCard({ children, className }: TiltCardProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || isTouchOrCoarse()) return;

    const ctx = gsap.context(() => {
      gsap.set(el, {
        transformPerspective: 900,
        transformStyle: 'preserve-3d',
        rotationX: 0,
        rotationY: 0,
      });
    }, ref);

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(el, {
        rotationX: -py * 5.2,
        rotationY: px * 5.2,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const onLeave = () => {
      gsap.to(el, {
        rotationX: 0,
        rotationY: 0,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      gsap.killTweensOf(el);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={ref} className={cn('will-change-transform', className)}>
      {children}
    </div>
  );
}

/**
 * Subtle cursor-reactive golden-sand atmospheric spotlight overlay inside the Aurora Hero.
 * GPU transform only; automatically disabled on touch and reduced-motion devices.
 */
export function HeroSpotlightLayer() {
  const glowRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const glow = glowRef.current;
    if (!glow || prefersReducedMotion() || isTouchOrCoarse()) return;

    const xTo = gsap.quickTo(glow, 'x', { duration: 0.9, ease: 'power3.out' });
    const yTo = gsap.quickTo(glow, 'y', { duration: 0.9, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      xTo(e.clientX - 240);
      yTo(e.clientY - 240);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      gsap.killTweensOf(glow);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="hidden md:block pointer-events-none absolute top-0 left-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(213,164,93,0.13)_0%,rgba(101,168,138,0.06)_42%,transparent_72%)] blur-2xl mix-blend-screen"
    />
  );
}

interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  speed?: number;
}

/**
 * Scrubbed GSAP ScrollTrigger depth layer; disabled on mobile & reduced-motion.
 */
export function ParallaxFrame({ children, className, speed = 28 }: ParallaxFrameProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || isTouchOrCoarse()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: -speed },
        {
          y: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [speed]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
