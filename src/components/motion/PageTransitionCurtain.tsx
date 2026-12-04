'use client';

import * as React from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';
import { prefersReducedMotion } from './MotionSystemProvider';

/**
 * Signature EDC HITAM page-transition veil.
 * Intercepts internal same-origin navigation links cleanly to run a smooth circular
 * portal veil wipe, while keeping direct loads, external URLs, modifiers, and
 * browser back/forward navigation untouched.
 */
export function PageTransitionCurtain() {
  const pathname = usePathname();
  const router = useRouter();
  const curtainRef = React.useRef<HTMLDivElement | null>(null);
  const ringRef = React.useRef<HTMLDivElement | null>(null);
  const logoRef = React.useRef<HTMLDivElement | null>(null);
  const isAnimatingRef = React.useRef(false);
  const prevPathRef = React.useRef(pathname);

  // Reveal curtain out cleanly once Next.js completes route change
  React.useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    const curtain = curtainRef.current;
    if (!curtain) return;

    if (!isAnimatingRef.current) {
      // Browser back/forward reveal accent on main content
      const mainEl = document.getElementById('main-content');
      if (mainEl && !prefersReducedMotion()) {
        gsap.fromTo(
          mainEl,
          { opacity: 0.85, y: 10 },
          { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false;
        gsap.set(curtain, { display: 'none', clipPath: 'circle(0% at 50% 50%)' });
      },
    });

    tl.to(logoRef.current, { opacity: 0, scale: 0.92, duration: 0.22, ease: 'power2.in' }, 0)
      .to(ringRef.current, { opacity: 0, scale: 1.28, duration: 0.3, ease: 'power2.out' }, 0)
      .to(
        curtain,
        {
          clipPath: 'circle(0% at 50% 12%)',
          duration: 0.56,
          ease: 'expo.inOut',
        },
        0.06
      );

    const mainEl = document.getElementById('main-content');
    if (mainEl) {
      gsap.fromTo(
        mainEl,
        { opacity: 0.7, y: 16 },
        { opacity: 1, y: 0, duration: 0.55, delay: 0.14, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }
  }, [pathname]);

  React.useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (prefersReducedMotion()) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;

      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === pathname && !url.search) return;
      // Do not intercept admin routes so super-admin tables/actions always navigate synchronously
      if (url.pathname.startsWith('/admin')) return;

      const curtain = curtainRef.current;
      if (!curtain || isAnimatingRef.current) return;

      e.preventDefault();
      isAnimatingRef.current = true;

      gsap.set(curtain, {
        display: 'flex',
        clipPath: 'circle(0% at 50% 88%)',
      });
      gsap.set(ringRef.current, { opacity: 0.9, scale: 0.7 });
      gsap.set(logoRef.current, { opacity: 0, scale: 0.9 });

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(url.pathname + url.search + url.hash);
        },
      });

      tl.to(curtain, {
        clipPath: 'circle(150% at 50% 50%)',
        duration: 0.48,
        ease: 'expo.inOut',
      })
        .to(ringRef.current, { scale: 1.04, opacity: 1, duration: 0.36, ease: 'power2.out' }, 0.08)
        .to(logoRef.current, { opacity: 1, scale: 1, duration: 0.28, ease: 'power2.out' }, 0.12);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [pathname, router]);

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      style={{ display: 'none', clipPath: 'circle(0% at 50% 50%)' }}
      className="fixed inset-0 z-[90] items-center justify-center bg-[#102F35] pointer-events-none select-none overflow-hidden"
    >
      {/* Subtle Golden Portal Ring */}
      <div
        ref={ringRef}
        className="absolute h-44 w-44 rounded-full border border-[#D5A45D]/45 shadow-[0_0_90px_rgba(213,164,93,0.22)]"
      />
      <div ref={logoRef} className="relative flex flex-col items-center gap-3">
        <Image
          src="/images/brand/edc-logo-white.png"
          alt="EDC HITAM Official Logo"
          width={150}
          height={70}
          unoptimized
          className="h-11 sm:h-12 w-auto object-contain"
          priority
        />
        <span className="text-[10px] font-mono uppercase tracking-[0.28em] text-[#D5A45D]">
          EDC HITAM
        </span>
      </div>
    </div>
  );
}
