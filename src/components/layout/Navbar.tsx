'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { 
  Menu, 
  X, 
  Search, 
  Sparkles, 
  UserCircle,
  LogOut,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getSiteContent, SiteContent } from '@/lib/site-content';

export function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = React.useState(false);
  const [isStudentLoggedIn, setIsStudentLoggedIn] = React.useState(false);
  const [currentUserName, setCurrentUserName] = React.useState<string | null>(null);
  const [siteContent, setSiteContent] = React.useState<SiteContent | null>(null);
  const pathname = usePathname();

  React.useEffect(() => {
    setSiteContent(getSiteContent());
    const handleUpdate = () => setSiteContent(getSiteContent());
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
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

  // Logically grouped editorial navigation
  const navLinks = [
    { href: '/about', label: 'Incubation' },
    { href: '/events', label: 'Events' },
    { href: '/startups', label: 'Startup Hub' },
    { href: '/opportunities', label: 'Opportunities' },
    { href: '/team', label: 'Team' },
    { href: '/contact', label: 'Contact' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Brand */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="h-9 w-9 rounded-md bg-[#1D3461] p-1.5 flex items-center justify-center shrink-0 border border-[#376996]/40">
              <Image
                src="/images/brand/edc-logo.png"
                alt="EDC HITAM Logo"
                width={28}
                height={28}
                className="object-contain invert brightness-200"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-[#1D3461] font-heading leading-tight">
                {siteContent?.brand.siteName || 'EDCHITAM'}
              </span>
              <span className="text-[10px] text-slate-500 font-medium tracking-tight hidden sm:block">
                {siteContent?.brand.collegeSubtext || 'Entrepreneurship Development Cell · Hyderabad'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs font-semibold tracking-tight transition-colors py-1.5 relative ${
                    active
                      ? 'text-[#1D3461] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#437BC1]'
                      : 'text-slate-600 hover:text-[#1D3461]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Header Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            
            {/* ⌘K Command Search */}
            <button
              type="button"
              onClick={handleOpenCommandPalette}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[#F8FAFC] hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-[#E2E8F0] text-xs transition-colors"
              title="Global search (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-[11px] text-slate-500 font-mono hidden xl:inline">Search</span>
              <kbd className="text-[9px] px-1 py-0.2 bg-white border border-[#E2E8F0] rounded text-slate-400 font-mono">⌘K</kbd>
            </button>

            {/* Auth / Profile Actions */}
            <div suppressHydrationWarning className="flex items-center">
              {isAdminLoggedIn ? (
                <div className="flex items-center gap-1.5">
                  <Link
                    href="/admin"
                    className="inline-flex items-center justify-center font-semibold rounded-md transition-colors duration-150 text-xs gap-1.5 text-[#1D3461] bg-white hover:bg-slate-50 border border-[#E2E8F0] px-3 py-1.5"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#437BC1]" />
                    Admin
                  </Link>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleSignOut}
                    title="Sign Out"
                    className="px-2 text-xs text-slate-400 hover:text-red-600"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : isStudentLoggedIn ? (
                <div className="flex items-center gap-1.5">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center font-semibold rounded-md transition-colors duration-150 text-xs gap-1.5 text-[#1D3461] bg-white hover:bg-slate-50 border border-[#E2E8F0] px-3 py-1.5"
                  >
                    <UserCircle className="h-3.5 w-3.5 text-[#437BC1]" />
                    {currentUserName ? currentUserName.split(' ')[0] : 'Portal'}
                  </Link>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleSignOut}
                    title="Sign Out"
                    className="px-2 text-xs text-slate-400 hover:text-red-600"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  className="text-xs font-semibold text-slate-600 hover:text-[#1D3461] transition-colors px-2.5 py-1.5 rounded-md hover:bg-slate-50"
                >
                  Sign In
                </Link>
              )}
            </div>

            {/* High-Contrast "Pitch an Idea" Primary CTA */}
            <Button
              variant="steel-primary"
              size="sm"
              onClick={handleOpenPitchModal}
              className="text-xs font-bold gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Pitch an Idea
            </Button>

          </div>

          {/* Mobile / Tablet Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={handleOpenCommandPalette}
              className="p-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 md:hidden"
              aria-label="Open Global Search"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleOpenPitchModal}
              className="px-2.5 py-1.5 text-xs font-bold bg-[#437BC1] text-white rounded-md md:hidden"
            >
              Pitch
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100"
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
        <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 pt-3 pb-6 space-y-3">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-between py-2.5 px-2 rounded-md text-sm font-semibold ${
                  isActive(link.href) ? 'text-[#1D3461] bg-[#F8FAFC]' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{link.label}</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </Link>
            ))}
            <Link
              href="/community"
              onClick={() => setIsOpen(false)}
              className={`flex items-center justify-between py-2.5 px-2 rounded-md text-sm font-semibold ${
                isActive('/community') ? 'text-[#1D3461] bg-[#F8FAFC]' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>Founder Community</span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                handleOpenPitchModal();
              }}
              className="w-full py-2.5 text-center text-xs font-bold bg-[#437BC1] text-white rounded-md"
            >
              Pitch an Idea
            </button>
            <div className="flex gap-2">
              <Link
                href={isAdminLoggedIn ? '/admin' : isStudentLoggedIn ? '/dashboard' : '/auth/login'}
                onClick={() => setIsOpen(false)}
                className="flex-1 py-2 text-center text-xs font-semibold text-[#1D3461] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md"
              >
                {isAdminLoggedIn ? 'Admin Console' : isStudentLoggedIn ? 'Student Portal' : 'Sign In'}
              </Link>
              {(isAdminLoggedIn || isStudentLoggedIn) && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-md"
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
