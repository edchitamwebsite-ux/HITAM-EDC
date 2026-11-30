'use client';

import * as React from 'react';
import Link from 'next/link';
import { getEvents } from '@/lib/data-store';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { Button } from '@/components/ui/Button';
import { Search, MapPin, Trophy, Users, ArrowRight } from 'lucide-react';
import { EventItem } from '@/types';
import { computeEventLifecycle } from '@/lib/event-manager';

export default function EventsDirectoryPage() {
  const [eventsList, setEventsList] = React.useState<EventItem[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<string>('All');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [siteContent, setSiteContent] = React.useState<SiteContent | null>(null);

  const loadData = React.useCallback(() => {
    setEventsList(getEvents());
    setSiteContent(getSiteContent());
  }, []);

  React.useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, [loadData]);

  const ep = siteContent?.eventsPage || DEFAULT_SITE_CONTENT.eventsPage;

  const customCategories = Array.from(new Set(
    eventsList
      .filter(e => e.category && !['Flagship_Conclave', 'Networking', 'Hackathon', 'Workshop', 'Seminar', 'Webinar', 'Guest_Lecture', 'Bootcamp', 'Workshop_Bootcamp', 'Competition', 'Pitch_Showdown'].includes(e.category))
      .map(e => e.category as string)
  ));
  const categories = ['All', 'Conclaves', 'Hackathons', 'Workshops', 'Seminars', 'Bootcamps', 'Competitions', ...customCategories];

  const filteredEvents = eventsList.filter((event) => {
    // Hide drafts and unpublished from public ledger
    if (event.publication_status === 'Draft' || event.publication_status === 'Unpublished' || event.publication_status === 'Archived') {
      return false;
    }
    const matchesCat = 
      selectedCategory === 'All' || 
      (selectedCategory === 'Conclaves' && (event.category === 'Flagship_Conclave' || event.category === 'Networking')) ||
      (selectedCategory === 'Hackathons' && event.category === 'Hackathon') ||
      (selectedCategory === 'Workshops' && event.category === 'Workshop') ||
      (selectedCategory === 'Seminars' && (event.category === 'Seminar' || event.category === 'Webinar' || event.category === 'Guest_Lecture')) ||
      (selectedCategory === 'Bootcamps' && (event.category === 'Bootcamp' || event.category === 'Workshop_Bootcamp')) ||
      (selectedCategory === 'Competitions' && (event.category === 'Competition' || event.category === 'Pitch_Showdown'));
    const matchesSearch = 
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (event.tagline || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (event.venue || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleRegisterModal = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_event_register_modal'));
    }
  };

  return (
    <div className="bg-white text-slate-700 min-h-screen pb-20">
      
      {/* Editorial Header */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider">
              {ep.eyebrow}
            </span>
            <h1 className="text-3xl font-extrabold text-[#1D3461] tracking-tight font-heading">
              {ep.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {ep.description}
            </p>
          </div>

          {/* Filters & Search Row */}
          <div className="mt-8 pt-6 border-t border-[#E2E8F0] flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Minimal Underline Category Tabs */}
            <div className="flex items-center gap-4 overflow-x-auto pb-1 md:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs font-semibold py-1 border-b-2 transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'border-[#437BC1] text-[#1D3461]'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Clean Monospace Search Input */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search event, track, venue..."
                className="w-full pl-9 pr-3 py-1.5 rounded border border-[#E2E8F0] bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#437BC1] font-mono"
              />
            </div>

          </div>
        </div>
      </section>

      {/* Structured Editorial Ledger */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="border border-[#E2E8F0] rounded-md overflow-hidden bg-white shadow-xs">
            
            {/* Ledger Header */}
            <div className="grid grid-cols-12 px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
              <div className="col-span-3 sm:col-span-2">Date & Time</div>
              <div className="col-span-6 sm:col-span-5">Conclave & Focus Track</div>
              <div className="hidden sm:block sm:col-span-3">Venue & Quota</div>
              <div className="col-span-3 sm:col-span-2 text-right">Action</div>
            </div>

            {/* Ledger Rows */}
            <div className="divide-y divide-[#E2E8F0]">
              {filteredEvents.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#437BC1] font-bold block">
                    Campus Calendar Status
                  </span>
                  <h3 className="text-base font-bold text-[#1D3461] font-heading">
                    No Events Scheduled Yet
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Official conclaves, bootcamps, and hackathons will appear here once published from the Admin Console.
                  </p>
                  <div className="pt-2">
                    <Link 
                      href="/admin"
                      className="inline-flex items-center justify-center px-3 py-1.5 rounded-md border border-[#CBD5E1] text-[#1D3461] hover:bg-[#F8FAFC] text-xs font-mono transition-colors"
                    >
                      Open Admin Console →
                    </Link>
                  </div>
                </div>
              ) : (
                filteredEvents.map((event) => (
                <div
                  key={event.id}
                  className="grid grid-cols-12 px-5 py-4 items-center gap-2 hover:bg-[#F8FAFC] transition-colors"
                >
                  {/* Date Column */}
                  <div className="col-span-3 sm:col-span-2 space-y-0.5">
                    <span className="text-xs font-mono font-bold text-[#1D3461] block">
                      {isNaN(new Date(event.start_time).getTime()) ? 'UPCOMING' : new Date(event.start_time).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase()}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 block">
                      {isNaN(new Date(event.start_time).getTime()) ? 2026 : new Date(event.start_time).getFullYear()} · 09:30 AM
                    </span>
                  </div>

                  {/* Title & Tagline */}
                  <div className="col-span-6 sm:col-span-5 space-y-1">
                    <div className="flex items-center gap-2">
                      <Link 
                        href={`/events/${event.slug}`}
                        className="text-xs sm:text-sm font-bold text-[#1D3461] hover:text-[#437BC1] transition-colors font-heading"
                      >
                        {event.title}
                      </Link>
                      {event.is_featured && (
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#174581] text-white font-bold">
                          Flagship
                        </span>
                      )}
                      {(() => {
                        const lc = computeEventLifecycle(event, new Date());
                        return (
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border font-bold uppercase ${lc.badge_color_class}`}>
                            {lc.lifecycle_status.replace('_', ' ')}
                          </span>
                        );
                      })()}
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-1">
                      {event.tagline}
                    </p>
                    <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500 pt-0.5">
                      <span className="text-[#5A83B5] font-semibold">
                        Pool: ₹{(((event.prize_pool_inr || 0)) / 100000).toFixed(1)}L
                      </span>
                      <span>·</span>
                      <span>Team: {event.min_team_size}–{event.max_team_size} Builders</span>
                    </div>
                  </div>

                  {/* Venue & Quota */}
                  <div className="hidden sm:block sm:col-span-3 text-xs text-slate-600 font-mono space-y-0.5">
                    <div className="flex items-center gap-1.5 truncate">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Cap: {event.max_registrations} teams
                    </div>
                  </div>

                  {/* Action */}
                  <div className="col-span-3 sm:col-span-2 text-right">
                    {event.slug === 'concept-fusion-2026' ? (
                      <Button
                        variant="steel-primary"
                        size="sm"
                        onClick={handleRegisterModal}
                        className="text-xs font-mono font-semibold"
                      >
                        Register →
                      </Button>
                    ) : (
                      <Link 
                        href={`/events/${event.slug}`}
                        className="inline-flex items-center justify-center px-3 py-1.5 rounded-md border border-[#CBD5E1] text-[#1D3461] hover:bg-[#F8FAFC] text-xs font-mono transition-colors"
                      >
                        View →
                      </Link>
                    )}
                  </div>
                </div>
              ))) }
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}
