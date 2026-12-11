'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Search,
  UserCircle,
  LogOut,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getSiteContent, SiteContent } from '@/lib/site-content';

export function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = React.useState(false);
  const [isStudentLoggedIn, setIsStudentLoggedIn] = React.useState(false);
  const [currentUserName, setCurrentUserName] = React.useState<string | null>(null);
  const [siteContent, setSiteContent] = React.useState<SiteContent | null>(null);
  const pathname = usePathname();
  const isHome = pathname === '/';

  React.useEffect(() => {
    setSiteContent(getSiteContent());
    const handleUpdate = () => setSiteContent(getSiteContent());
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, []);

  React.useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  React.useEffect(() => {
    const syncAuthUi = () => {
      if (typeof window === 'undefined') return;
      try {
        const savedUserStr = localStorage.getItem('edc_current_user');
        const parsedUser = savedUserStr ? JSON.parse(savedUserStr) : null;
        const adminActive = parsedUser?.role === 'admin';
        const studentActive = Boolean(parsedUser?.email || parsedUser?.id);
        setIsAdminLoggedIn(adminActive);
        setIsStudentLoggedIn(studentActive || adminActive);
        setCurrentUserName(parsedUser?.fullName || null);
      } catch {
        setIsAdminLoggedIn(false);
        setIsStudentLoggedIn(false);
        setCurrentUserName(null);
      }
    };

    syncAuthUi();

    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((me) => {
        if (!me) return;
        if (me.authenticated && me.user) {
          try {
            localStorage.setItem('edc_current_user', JSON.stringify(me.user));
          } catch {}
          setIsAdminLoggedIn(me.role === 'admin');
          setIsStudentLoggedIn(true);
          setCurrentUserName(me.user.fullName || null);
        } else {
          setIsAdminLoggedIn(false);
          setIsStudentLoggedIn(false);
          setCurrentUserName(null);
        }
      })
      .catch(() => {});

    window.addEventListener('edc_store_updated', syncAuthUi);
    return () => window.removeEventListener('edc_store_updated', syncAuthUi);
  }, [pathname]);

  const handleSignOut = async () => {
    if (typeof document !== 'undefined') {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch {}
      document.cookie = 'edc_admin_auth=; path=/; max-age=0;';
      document.cookie = 'edc_student_auth=; path=/; max-age=0;';
      localStorage.removeItem('edc_current_user');
      try {
        const supabase = createClient();
        await supabase.auth.signOut();
      } catch {}
      setIsAdminLoggedIn(false);
      setIsStudentLoggedIn(false);
      setCurrentUserName(null);
      setIsOpen(false);
      window.location.href = '/';
    }
  };

  const handleOpenPitchModal = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_pitch_modal'));
    }
  };

  const handleOpenCommandPalette = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_command_palette'));
    }
  };

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navLinks = [
    { href: '/about', label: 'Incubation' },
    { href: '/events', label: 'Events' },
    { href: '/startups', label: 'Startup Hub' },
    { href: '/opportunities', label: 'Opportunities' },
    { href: '/team', label: 'Team' },
  ];

  const mobileNavLinks = [
    { href: '/', label: 'Home' },
    ...navLinks,
    { href: '/community', label: 'Founder Community' },
    { href: '/contact', label: 'Contact Us' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  const isTransparentHero = isHome && !isScrolled && !isOpen;

  return (
    <header
      className={`${
        isHome ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
      } z-50 w-full px-3 sm:px-6 lg:px-8 pt-2.5 pb-1.5 pointer-events-none transition-all duration-300`}
    >
      <div
        className={`pointer-events-auto max-w-7xl mx-auto rounded-full px-4 sm:px-6 transition-all duration-300 ${
          isTransparentHero
            ? 'bg-[#0B1E22]/50 backdrop-blur-md border border-white/15 shadow-[0_8px_28px_rgba(0,0,0,0.22)]'
            : 'bg-[#0D252A]/92 backdrop-blur-xl border border-[#65A88A]/25 shadow-[0_12px_34px_rgba(0,0,0,0.34)] ring-1 ring-white/[0.06]'
        }`}
      >
        <div className="flex items-center justify-between h-14">
          {/* Left Cluster: Pure White Official EDC Logo + Left-Aligned Pill Nav Links */}
          <div className="flex items-center gap-6 lg:gap-8">
            <Link
              href="/"
              className="flex items-center gap-2 group shrink-0"
              aria-label={siteContent?.brand.siteName || 'EDC HITAM Home'}
              onClick={() => setIsOpen(false)}
            >
              <Image
                src="/images/brand/edc-logo-white.png"
                alt="EDC HITAM Official Logo"
                width={158}
                height={73}
                unoptimized
                className="h-7 sm:h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                priority
              />
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium tracking-tight transition-all duration-200 ${
                      active
                        ? 'text-white bg-white/12 shadow-[inset_0_0_0_1px_rgba(101,168,138,0.35)]'
                        : 'text-white/80 hover:text-white hover:bg-white/[0.07]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Cluster: Subtle Search/Auth + White Pill-Shaped CTA */}
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenCommandPalette}
              className="h-8 flex items-center justify-center gap-1.5 rounded-full px-2.5 text-xs bg-white/[0.07] hover:bg-white/[0.15] text-white/85 hover:text-white border border-white/15 transition-all cursor-pointer"
              title="Global search (Ctrl+K)"
              aria-label="Open Search"
            >
              <Search className="h-3.5 w-3.5" />
              <kbd className="text-[9px] font-mono text-white/60 hidden xl:inline">⌘K</kbd>
            </button>

            <div suppressHydrationWarning className="flex items-center">
              {isAdminLoggedIn ? (
                <div className="flex items-center gap-1">
                  <Link
                    href="/admin"
                    className="h-8 inline-flex items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#65A88A]" />
                    Admin
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-full text-white/65 hover:text-rose-300 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : isStudentLoggedIn ? (
                <div className="flex items-center gap-1">
                  <Link
                    href="/dashboard"
                    className="h-8 inline-flex items-center gap-1.5 rounded-full px-3 text-xs font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md transition-colors"
                  >
                    <UserCircle className="h-3.5 w-3.5 text-[#65A88A]" />
                    {currentUserName ? currentUserName.split(' ')[0] : 'Portal'}
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-full text-white/65 hover:text-rose-300 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  className="text-[12.5px] font-medium text-white/85 hover:text-white hover:bg-white/[0.08] rounded-full transition-colors px-3 py-1.5"
                >
                  Sign In
                </Link>
              )}
            </div>

            {/* White Pill-Shaped CTA Button */}
            <Link
              href="/contact"
              className="rounded-full bg-white hover:bg-[#F5F2E9] text-[#15191A] px-4 py-1.5 text-[12.5px] font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.985]"
            >
              Contact Us
            </Link>
          </div>

          {/* Mobile & Tablet Menu Controls */}
          <div className="flex lg:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={handleOpenCommandPalette}
              className="p-2 rounded-full text-white/85 hover:text-white hover:bg-white/10 md:hidden cursor-pointer"
              aria-label="Open Global Search"
            >
              <Search className="h-4 w-4" />
            </button>
            <Link
              href="/contact"
              className="rounded-full bg-white text-[#15191A] px-3.5 py-1.5 text-xs font-semibold md:hidden"
            >
              Contact Us
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-full text-white/90 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Toggle Navigation Menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer with Smooth Accordion Transition + Rounded Floating Card */}
      <div
        aria-hidden={!isOpen}
        className={`pointer-events-auto max-w-7xl mx-auto mt-2 lg:hidden overflow-hidden transition-all duration-300 ease-out rounded-2xl ${
          isOpen
            ? 'max-h-[85vh] opacity-100 border border-white/15 bg-[#102F35]/97 backdrop-blur-xl shadow-2xl'
            : 'max-h-0 opacity-0 border-transparent pointer-events-none'
        }`}
      >
        <div className="px-5 pt-4 pb-7 space-y-4 overflow-y-auto max-h-[80vh]">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-2.5"
              aria-label="EDC HITAM Home"
            >
              <Image
                src="/images/brand/edc-logo-white.png"
                alt="EDC HITAM Official Logo"
                width={120}
                height={56}
                unoptimized
                className="h-9 w-auto object-contain"
                priority
              />
            </Link>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#65A88A]">
              HITAM Hyderabad
            </span>
          </div>

          <nav className="space-y-1" aria-label="Mobile Navigation">
            {mobileNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-between py-2.5 px-3.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? 'text-white bg-white/12 border border-white/10'
                    : 'text-white/80 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <span>{link.label}</span>
                <ChevronRight className="h-4 w-4 text-[#65A88A]" />
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                handleOpenPitchModal();
              }}
              className="w-full py-2.5 text-center text-xs font-semibold bg-white text-[#15191A] hover:bg-[#F5F2E9] rounded-full cursor-pointer transition-colors"
            >
              JOIN EDC · Submit Idea
            </button>
            <div className="flex gap-2">
              <Link
                href={isAdminLoggedIn ? '/admin' : isStudentLoggedIn ? '/dashboard' : '/auth/login'}
                onClick={() => setIsOpen(false)}
                className="flex-1 py-2 text-center text-xs font-medium text-white bg-white/[0.08] border border-white/15 rounded-full hover:bg-white/15 transition-colors"
              >
                {isAdminLoggedIn ? 'Admin Console' : isStudentLoggedIn ? 'Student Portal' : 'Sign In'}
              </Link>
              {(isAdminLoggedIn || isStudentLoggedIn) && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-4 py-2 text-xs font-medium text-rose-200 bg-rose-500/15 border border-rose-400/30 rounded-full cursor-pointer"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
