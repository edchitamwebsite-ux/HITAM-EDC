'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getEvents } from '@/lib/data-store';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { 
  Search, 
  MapPin, 
  Trophy, 
  Users, 
  ArrowRight, 
  Camera, 
  Calendar, 
  History, 
  Sparkles, 
  Maximize2 
} from 'lucide-react';
import { EventItem } from '@/types';
import { computeEventLifecycle } from '@/lib/event-manager';
import { EventGalleryLightbox, GalleryItem } from '@/components/events/EventGalleryLightbox';

export default function EventsDirectoryPage() {
  const [eventsList, setEventsList] = React.useState<EventItem[]>([]);
  const [timelineFilter, setTimelineFilter] = React.useState<'all' | 'upcoming' | 'past'>('upcoming');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('All');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [siteContent, setSiteContent] = React.useState<SiteContent | null>(null);

  // Lightbox Modal state
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [lightboxIndex, setLightboxIndex] = React.useState(0);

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

  // Base list of visible events
  const publishedEvents = eventsList.filter((event) => {
    return event.publication_status !== 'Draft' && event.publication_status !== 'Unpublished' && event.publication_status !== 'Archived';
  });

  const now = new Date();

  // Filter by timeline (Upcoming vs Past)
  const upcomingEvents = publishedEvents.filter(e => {
    const end = e.end_time ? new Date(e.end_time) : (e.start_time ? new Date(e.start_time) : new Date(2099, 0, 1));
    return isNaN(end.getTime()) || end >= now;
  });

  const pastEvents = publishedEvents.filter(e => {
    const end = e.end_time ? new Date(e.end_time) : (e.start_time ? new Date(e.start_time) : null);
    return end && !isNaN(end.getTime()) && end < now;
  });

  const filteredEvents = (timelineFilter === 'upcoming' 
    ? upcomingEvents 
    : timelineFilter === 'past' 
    ? pastEvents 
    : publishedEvents
  ).filter((event) => {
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

  // Extract all gallery photos across events + default assets
  const galleryItems: GalleryItem[] = React.useMemo(() => {
    const items: GalleryItem[] = [
      {
        id: 'gal-cf-header',
        url: '/images/events/ConceptFusion-headerbanner.png',
        title: 'Concept Fusion 2026 Conclave Preview',
        caption: 'Autonomous campus engineering and venture pitch stage banner at HITAM Green Campus.',
        eventTitle: 'Concept Fusion 2026',
        date: 'December 2026',
      },
      {
        id: 'gal-cf-poster',
        url: '/images/events/ConceptFusion-Poster.jpeg',
        title: 'Concept Fusion Official Immersion Poster',
        caption: 'Full 3-day hardware and prototype immersion schedule featuring jury evaluations.',
        eventTitle: 'Concept Fusion 2026',
        date: 'December 2026',
      },
      {
        id: 'gal-cf-poster1',
        url: '/images/events/ConceptFusion-poster1.png',
        title: 'Editorial Track Announcement',
        caption: 'Multidisciplinary prototyping tracks: AI/ML, CleanTech, IoT & Agritech.',
        eventTitle: 'Concept Fusion 2026',
        date: 'December 2026',
      },
      {
        id: 'gal-11july',
        url: '/images/events/11july.png',
        title: 'Hardware Prototyping Sprint & Maker Bay',
        caption: 'Student engineers working late in the HITAM 24/7 Green Makerspace PCB lab.',
        eventTitle: 'Campus Prototyping Sprint',
        date: 'July 2025',
      },
    ];

    // Collect images attached directly to published events
    publishedEvents.forEach((ev) => {
      if (ev.gallery_images && Array.isArray(ev.gallery_images)) {
        ev.gallery_images.forEach((gi, idx) => {
          items.push({
            id: `gal-ev-${ev.id}-${idx}`,
            url: gi.url,
            title: gi.caption || ev.title,
            caption: gi.caption || `Official moment from ${ev.title}`,
            eventTitle: ev.title,
            date: ev.start_time ? new Date(ev.start_time).toLocaleDateString() : undefined,
          });
        });
      }
    });

    return items;
  }, [publishedEvents]);

  const handleOpenLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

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

          {/* Timeline Selector: Upcoming vs Past vs All */}
          <div className="mt-8 pt-6 border-t border-[#E2E8F0] flex flex-wrap items-center gap-3">
            <button
              onClick={() => setTimelineFilter('upcoming')}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                timelineFilter === 'upcoming'
                  ? 'bg-[#1D3461] text-white shadow-xs'
                  : 'bg-white border border-[#CBD5E1] text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Upcoming Events ({upcomingEvents.length})</span>
            </button>

            <button
              onClick={() => setTimelineFilter('past')}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                timelineFilter === 'past'
                  ? 'bg-[#1D3461] text-white shadow-xs'
                  : 'bg-white border border-[#CBD5E1] text-slate-700 hover:bg-slate-50'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>Past Events & Archive ({pastEvents.length})</span>
            </button>

            <button
              onClick={() => setTimelineFilter('all')}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                timelineFilter === 'all'
                  ? 'bg-[#1D3461] text-white shadow-xs'
                  : 'bg-white border border-[#CBD5E1] text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>All Ledger Records ({publishedEvents.length})</span>
            </button>
          </div>

          {/* Filters & Search Row */}
          <div className="mt-4 pt-4 border-t border-[#E2E8F0] flex flex-col md:flex-row md:items-center justify-between gap-4">
            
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
                    {timelineFilter === 'past' ? 'No Concluded Events in Archive' : 'No Events Scheduled Yet'}
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    {timelineFilter === 'past' 
                      ? 'Archived conclaves and past retrospective summaries will appear here once finalized.'
                      : 'Official conclaves, bootcamps, and hackathons will appear here soon. Stay tuned for upcoming announcements!'}
                  </p>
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
                    <div className="flex items-center gap-2 flex-wrap">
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

      {/* =========================================================================
          PERMANENT EVENT GALLERY & MEDIA ARCHIVE SECTION
      ========================================================================= */}
      <section className="mt-8 border-t border-[#E2E8F0] pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5" /> Official Event Gallery & Media Archive
              </span>
              <h2 className="text-2xl font-bold text-[#1D3461] font-heading mt-1">
                Moments & Prototypes from Campus Conclaves
              </h2>
              <p className="text-xs text-slate-500 max-w-xl mt-0.5">
                Photography, sprint checkpoints, and keynote moments captured across HITAM Entrepreneurship Development Cell conclaves.
              </p>
            </div>
            <div className="text-xs font-mono text-slate-400">
              Click any photo to view full size
            </div>
          </div>

          {/* Photo Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {galleryItems.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => handleOpenLightbox(idx)}
                className="group relative rounded-lg border border-[#E2E8F0] bg-white overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col"
              >
                {/* Photo Preview Container */}
                <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
                  <Image
                    src={item.url}
                    alt={item.title || 'Event Photograph'}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-white bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded">
                      <Maximize2 className="h-3 w-3" /> Click to Expand
                    </span>
                  </div>
                </div>

                {/* Caption / Card Meta */}
                <div className="p-3 flex-1 flex flex-col justify-between space-y-1">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#437BC1] font-bold block truncate">
                      {item.eventTitle}
                    </span>
                    <h4 className="text-xs font-bold text-[#1D3461] line-clamp-1 font-heading">
                      {item.title}
                    </h4>
                    {item.caption && (
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                        {item.caption}
                      </p>
                    )}
                  </div>
                  {item.date && (
                    <span className="text-[10px] font-mono text-slate-400 block pt-1 border-t border-slate-100">
                      {item.date}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Lightbox Modal */}
      <EventGalleryLightbox
        isOpen={lightboxOpen}
        items={galleryItems}
        initialIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
      />

    </div>
  );
}
