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
          localStorage.setItem('edc_current_user', JSON.stringify(me.user));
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

  // Preserves all existing public destinations with clean editorial pacing matching reference layout
  const navLinks = [
    { href: '/about', label: 'Incubation' },
    { href: '/events', label: 'Events' },
    { href: '/startups', label: 'Startup Hub' },
    { href: '/opportunities', label: 'Opportunities' },
    { href: '/team', label: 'Team' },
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
      } z-50 w-full transition-colors duration-300 ${
        isTransparentHero
          ? 'bg-transparent border-b border-transparent'
          : 'bg-[#070D10]/90 backdrop-blur-md border-b border-white/[0.08]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between h-20">
          {/* Left Group: Logo + Direct Navigation Links (Exact Aurora Arrangement) */}
          <div className="flex items-center gap-9 lg:gap-10">
            <Link
              href="/"
              className="flex items-center gap-2.5 group shrink-0"
              aria-label={siteContent?.brand.siteName || 'EDC HITAM Home'}
            >
              <Image
                src="/images/brand/edc-logo.png"
                alt="EDC HITAM Logo"
                width={32}
                height={32}
                className="h-8 w-8 object-contain brightness-0 invert transition-opacity group-hover:opacity-85"
                priority
              />
              {!isHome && (
                <span className="font-semibold text-sm tracking-tight text-white/95 font-heading hidden sm:inline">
                  {siteContent?.brand.siteName || 'EDCHITAM'}
                </span>
              )}
            </Link>

            <nav className="hidden lg:flex items-center gap-7" aria-label="Main Navigation">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-[13.5px] font-medium tracking-tight transition-colors py-1 relative ${
                      active
                        ? 'text-white after:absolute after:-bottom-0.5 after:left-0 after:right-0 after:h-[1.5px] after:bg-emerald-400'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Group: Subtle Utilities + Top-Right White Pill Button */}
          <div className="hidden md:flex items-center gap-3">
            {/* Search Command Trigger */}
            <button
              type="button"
              onClick={handleOpenCommandPalette}
              className={`flex items-center justify-center rounded-full text-xs transition-colors cursor-pointer ${
                isTransparentHero
                  ? 'h-9 w-9 text-white/70 hover:text-white hover:bg-white/10'
                  : 'gap-2 px-3 py-1.5 bg-white/[0.06] hover:bg-white/[0.12] text-white/75 hover:text-white border border-white/10'
              }`}
              title="Global search (Ctrl+K)"
              aria-label="Open Search"
            >
              <Search className="h-3.5 w-3.5" />
              {!isTransparentHero && (
                <kbd className="text-[9px] font-mono text-white/50 hidden xl:inline">⌘K</kbd>
              )}
            </button>

            {/* Auth / Account Entry */}
            <div suppressHydrationWarning className="flex items-center">
              {isAdminLoggedIn ? (
                <div className="flex items-center gap-1.5">
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-white bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 backdrop-blur-md transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    Admin
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className="p-2 rounded-full text-white/60 hover:text-rose-300 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : isStudentLoggedIn ? (
                <div className="flex items-center gap-1.5">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-white bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 backdrop-blur-md transition-colors"
                  >
                    <UserCircle className="h-3.5 w-3.5 text-emerald-400" />
                    {currentUserName ? currentUserName.split(' ')[0] : 'Portal'}
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Sign Out"
                    aria-label="Sign Out"
                    className="p-2 rounded-full text-white/60 hover:text-rose-300 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  className="text-[13px] font-medium text-white/75 hover:text-white transition-colors px-3 py-1.5"
                >
                  Sign In
                </Link>
              )}
            </div>

            {/* Top-Right White Pill Button (Matches Aurora Reference Screenshot) */}
            <Link
              href="/contact"
              className="rounded-full bg-white hover:bg-white/90 text-[#0B0F12] px-5 py-2.5 text-[13px] font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.985]"
            >
              Contact Us
            </Link>
          </div>

          {/* Mobile & Tablet Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={handleOpenCommandPalette}
              className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 md:hidden cursor-pointer"
              aria-label="Open Global Search"
            >
              <Search className="h-4 w-4" />
            </button>
            <Link
              href="/contact"
              className="rounded-full bg-white text-[#0B0F12] px-3.5 py-1.5 text-xs font-semibold md:hidden"
            >
              Contact Us
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-full text-white/85 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Toggle Navigation Menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {isOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#081014]/95 backdrop-blur-xl px-6 pt-4 pb-7 space-y-4">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? 'text-white bg-white/[0.08]'
                    : 'text-white/75 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <span>{link.label}</span>
                <ChevronRight className="h-4 w-4 text-emerald-400/70" />
              </Link>
            ))}
            <Link
              href="/community"
              onClick={() => setIsOpen(false)}
              className={`flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium transition-colors ${
                isActive('/community')
                  ? 'text-white bg-white/[0.08]'
                  : 'text-white/75 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span>Founder Community</span>
              <ChevronRight className="h-4 w-4 text-emerald-400/70" />
            </Link>
            <Link
              href="/contact"
              onClick={() => setIsOpen(false)}
              className={`flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium transition-colors ${
                isActive('/contact')
                  ? 'text-white bg-white/[0.08]'
                  : 'text-white/75 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span>Contact Us</span>
              <ChevronRight className="h-4 w-4 text-emerald-400/70" />
            </Link>
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                handleOpenPitchModal();
              }}
              className="w-full py-2.5 text-center text-xs font-semibold bg-white text-[#0B0F12] hover:bg-white/90 rounded-full cursor-pointer"
            >
              Join EDC · Pitch Idea
            </button>
            <div className="flex gap-2">
              <Link
                href={isAdminLoggedIn ? '/admin' : isStudentLoggedIn ? '/dashboard' : '/auth/login'}
                onClick={() => setIsOpen(false)}
                className="flex-1 py-2 text-center text-xs font-medium text-white bg-white/[0.06] border border-white/15 rounded-full hover:bg-white/10"
              >
                {isAdminLoggedIn ? 'Admin Console' : isStudentLoggedIn ? 'Student Portal' : 'Sign In'}
              </Link>
              {(isAdminLoggedIn || isStudentLoggedIn) && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-4 py-2 text-xs font-medium text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-full"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
