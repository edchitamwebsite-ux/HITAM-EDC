'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Calendar,
  Rocket,
  Compass,
  Award,
  ArrowRight,
  X,
} from 'lucide-react';
import { getEvents, getStartups, getRoles, getGrants, getMentors, onStoreUpdate } from '@/lib/data-store';

interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Pages' | 'Events' | 'Startups' | 'Opportunities';
  url: string;
}

export function CommandPalette() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [storeTick, setStoreTick] = React.useState(0);
  const router = useRouter();

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const unsub = onStoreUpdate(() => setStoreTick((t) => t + 1));
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      unsub();
    };
  }, []);

  React.useEffect(() => {
    const handleTrigger = () => setIsOpen(true);
    window.addEventListener('open_command_palette', handleTrigger);
    return () => window.removeEventListener('open_command_palette', handleTrigger);
  }, []);

  const allItems: SearchItem[] = React.useMemo(() => {
    void storeTick;
    let isAdmin = false;
    if (typeof window !== 'undefined') {
      try {
        const u = JSON.parse(localStorage.getItem('edc_current_user') || 'null');
        isAdmin = u?.role === 'admin' || localStorage.getItem('edc_admin_auth') === 'true';
      } catch {}
    }

    const pages: SearchItem[] = [
      { id: 'p-home', title: 'Home', subtitle: 'Official EDC HITAM homepage & overview', category: 'Pages', url: '/' },
      { id: 'p-about', title: 'About Us', subtitle: 'Mission, vision, leadership & makerspaces', category: 'Pages', url: '/about' },
      { id: 'p-events', title: 'All Events & Conclaves', subtitle: 'Browse hackathons, summits & workshops', category: 'Pages', url: '/events' },
      { id: 'p-startups', title: 'Startup Hub', subtitle: 'Incubated student ventures & co-founder search', category: 'Pages', url: '/startups' },
      { id: 'p-submit', title: 'Submit Startup Idea', subtitle: 'Apply for catalyst cohort & makerspace bays', category: 'Pages', url: '/startups/submit' },
      { id: 'p-opps', title: 'Funding & Opportunities', subtitle: 'Grants, founder cohorts & patent filing', category: 'Pages', url: '/opportunities' },
      { id: 'p-community', title: 'Community & Mentors', subtitle: 'Founder networks, discussion hubs & clubs', category: 'Pages', url: '/community' },
      { id: 'p-team', title: 'Secretariat & Team', subtitle: 'Faculty coordinators & student leaders', category: 'Pages', url: '/team' },
      { id: 'p-contact', title: 'Contact Desk', subtitle: 'Inquiries, partnerships & campus location', category: 'Pages', url: '/contact' },
      { id: 'p-dash', title: 'Student Dashboard & Milestones', subtitle: 'Traction tracker, co-founder matchmaking & passes', category: 'Pages', url: '/dashboard' },
      { id: 'p-makerspace', title: 'Book 24/7 Makerspace Bay', subtitle: 'Reserve PCB milling, 3D printing & patent clinic slots', category: 'Pages', url: '/dashboard' },
      { id: 'p-auth', title: 'Sign In / Portal', subtitle: 'Sign in to access student dashboard or leadership tools', category: 'Pages', url: '/auth/login' },
    ];

    if (isAdmin) {
      pages.push(
        { id: 'p-checkin', title: 'Gate Verification Scanner', subtitle: 'Mobile camera QR check-in & live venue headcount', category: 'Pages', url: '/admin/checkin' },
        { id: 'p-naac', title: 'NAAC A+ & MHRD IIC Exporter', subtitle: 'Accreditation compliance audit sheets & CSV report', category: 'Pages', url: '/admin' },
        { id: 'p-admin', title: 'Super Admin Command Center', subtitle: 'Participant rosters, switches & moderation', category: 'Pages', url: '/admin' }
      );
    }

    const events: SearchItem[] = getEvents()
      .filter((e) => e.publication_status !== 'Draft' && !e.hide_from_public)
      .map((e) => ({
        id: `ev-${e.id}`,
        title: e.title,
        subtitle: `${e.category} • ${e.venue}`,
        category: 'Events',
        url: `/events/${e.slug}`,
      }));

    const startups: SearchItem[] = getStartups().map((s) => ({
      id: `st-${s.id}`,
      title: s.name,
      subtitle: `${s.sector} • ${s.stage}${s.lab_allocated ? ` (${s.lab_allocated})` : ''}`,
      category: 'Startups',
      url: '/startups',
    }));

    const grants: SearchItem[] = getGrants().map((o) => ({
      id: `op-${o.id}`,
      title: o.title,
      subtitle: `${o.category} • ${o.organization}`,
      category: 'Opportunities',
      url: '/opportunities',
    }));

    const roles: SearchItem[] = getRoles().map((r) => ({
      id: `rl-${r.id}`,
      title: r.title,
      subtitle: `${r.startup} • ${r.commitment}`,
      category: 'Opportunities',
      url: '/opportunities',
    }));

    const team: SearchItem[] = getMentors().map((t) => ({
      id: `tm-${t.id}`,
      title: t.name,
      subtitle: `${t.role} (${t.category})`,
      category: 'Pages',
      url: '/team',
    }));

    return [...pages, ...events, ...startups, ...grants, ...roles, ...team];
  }, [storeTick]);

  const filteredItems = React.useMemo(() => {
    if (!query.trim()) return allItems.slice(0, 10);
    const q = query.toLowerCase();
    return allItems.filter(
      (item) => item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  const handleSelect = (url: string) => {
    setIsOpen(false);
    setQuery('');
    router.push(url);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20 bg-black/75 backdrop-blur-md flex items-start justify-center"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="relative w-full max-w-2xl bg-[#0C1519] rounded-2xl shadow-2xl border border-white/15 overflow-hidden text-[#E4ECEF]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3.5 border-b border-white/10 bg-[#091115]">
          <Search className="h-5 w-5 text-emerald-400 shrink-0 mr-3" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, startups, grants, team, pages... (ESC to close)"
            className="w-full bg-transparent text-sm text-white placeholder-white/40 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-white/50 hover:text-white mr-1 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold text-[#9CB0B8] bg-[#070D10] border border-white/15 rounded">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-white/[0.06]">
          {filteredItems.length === 0 ? (
            <div className="text-center py-10 text-[#7F939C]">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs font-semibold text-[#B4C3CA]">No matching records found in EDC registry</p>
              <p className="text-[11px] text-[#7F939C] mt-1">
                Try searching for &quot;Concept Fusion&quot;, &quot;Makerspace&quot;, or &quot;Grants&quot;
              </p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.url)}
                className="w-full text-left px-3.5 py-3 rounded-xl hover:bg-white/[0.05] transition-colors flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-white/[0.06] text-emerald-400 group-hover:bg-emerald-500 group-hover:text-[#04140F] transition-colors">
                    {item.category === 'Events' && <Calendar className="h-4 w-4" />}
                    {item.category === 'Startups' && <Rocket className="h-4 w-4" />}
                    {item.category === 'Opportunities' && <Award className="h-4 w-4" />}
                    {item.category === 'Pages' && <Compass className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#F3F6F7] truncate group-hover:text-emerald-300">
                        {item.title}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[#9CB0B8] font-medium">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7F939C] truncate mt-0.5">{item.subtitle}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-white/30 group-hover:text-emerald-400 shrink-0 ml-3 transition-colors" />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#091115] border-t border-white/10 flex items-center justify-between text-[11px] text-[#7F939C]">
          <span>
            Tip: Press <kbd className="px-1.5 py-0.5 bg-[#070D10] border border-white/15 rounded text-[10px]">Ctrl+K</kbd> anywhere to search
          </span>
          <span>EDC HITAM Global Directory</span>
        </div>
      </div>
    </div>
  );
}
