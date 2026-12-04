'use client';

import * as React from 'react';
import Link from 'next/link';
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
import { PageHeader } from '@/components/ui/PageHeader';
import { ProtectedImage } from '@/components/security/ProtectedImage';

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
    const rawCat = String(event.category || '');
    const normalizedCat = rawCat.replace(/_/g, ' ').toLowerCase();
    const selLower = selectedCategory.replace(/_/g, ' ').toLowerCase();

    const matchesCat =
      selectedCategory === 'All' ||
      (selectedCategory === 'Conclaves' && (rawCat === 'Flagship_Conclave' || rawCat === 'Networking')) ||
      (selectedCategory === 'Hackathons' && (rawCat === 'Hackathon' || rawCat === 'Ideathon')) ||
      (selectedCategory === 'Workshops' && rawCat === 'Workshop') ||
      (selectedCategory === 'Seminars' && (rawCat === 'Seminar' || rawCat === 'Webinar' || rawCat === 'Guest_Lecture' || rawCat === 'Fireside_Chat' || rawCat === 'Panel_Discussion')) ||
      (selectedCategory === 'Bootcamps' && (rawCat === 'Bootcamp' || rawCat === 'Workshop_Bootcamp' || rawCat === 'Design_Sprint')) ||
      (selectedCategory === 'Competitions' && (rawCat === 'Competition' || rawCat === 'Pitch_Showdown' || rawCat === 'Demo_Day')) ||
      rawCat === selectedCategory ||
      normalizedCat === selLower;
    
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
    <div className="bg-[#F5F2E9] text-[#15191A] min-h-screen">
      <PageHeader
        eyebrow={ep.eyebrow}
        title={ep.title}
        description={ep.description}
      >
        {/* Timeline Selector */}
        <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTimelineFilter('upcoming')}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              timelineFilter === 'upcoming'
                ? 'bg-white text-[#15191A]'
                : 'bg-[#15191A]/60 border border-white/15 text-white/80 hover:text-white'
            }`}
          >
            <Calendar className="h-3.5 w-3.5 text-[#65A88A]" />
            <span>Upcoming Events ({upcomingEvents.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTimelineFilter('past')}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              timelineFilter === 'past'
                ? 'bg-white text-[#15191A]'
                : 'bg-[#15191A]/60 border border-white/15 text-white/80 hover:text-white'
            }`}
          >
            <History className="h-3.5 w-3.5 text-[#D5A45D]" />
            <span>Past Events &amp; Archive ({pastEvents.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTimelineFilter('all')}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              timelineFilter === 'all'
                ? 'bg-white text-[#15191A]'
                : 'bg-[#15191A]/60 border border-white/15 text-white/80 hover:text-white'
            }`}
          >
            <span>All Records ({publishedEvents.length})</span>
          </button>
        </div>

        {/* Filters & Search Row */}
        <div className="mt-4 pt-4 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-5 overflow-x-auto pb-1 md:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-semibold py-1 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'border-[#65A88A] text-white'
                    : 'border-transparent text-white/60 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search event, track, venue..."
              className="w-full pl-9 pr-3 py-2 rounded-full border border-white/20 bg-[#15191A] text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#65A88A] font-mono"
            />
          </div>
        </div>
      </PageHeader>

      {/* Structured Editorial Ledger on Warm Ivory (#F5F2E9) */}
      <section className="py-12 bg-[#F5F2E9] text-[#15191A] border-b border-[#15191A]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border border-[#15191A]/10 rounded-2xl overflow-hidden bg-white shadow-card">
            <div className="hidden sm:grid grid-cols-12 px-5 py-3.5 bg-[#102F35] text-white border-b border-white/10 text-[10px] font-mono uppercase tracking-wider font-semibold">
              <div className="col-span-2">Date &amp; Time</div>
              <div className="col-span-5">Conclave &amp; Focus Track</div>
              <div className="col-span-3">Venue &amp; Quota</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            <div className="divide-y divide-[#15191A]/10">
              {filteredEvents.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#65A88A] font-semibold block">
                    Campus Calendar Status
                  </span>
                  <h3 className="text-base font-semibold text-[#15191A] font-heading">
                    {timelineFilter === 'past' ? 'No Concluded Events in Archive' : 'No Events Scheduled Yet'}
                  </h3>
                  <p className="text-xs text-[#424B4D] max-w-sm mx-auto leading-relaxed">
                    {timelineFilter === 'past'
                      ? 'Archived conclaves and past retrospective summaries will appear here once finalized.'
                      : 'Official conclaves, bootcamps, and hackathons will appear here soon. Stay tuned for upcoming announcements!'}
                  </p>
                </div>
              ) : (
                filteredEvents.map((event) => {
                  const lc = computeEventLifecycle(event, new Date());
                  const isPast = lc.lifecycle_status === 'Completed' || lc.lifecycle_status === 'Cancelled';
                  return (
                    <div
                      key={event.id}
                      className="grid grid-cols-1 sm:grid-cols-12 px-5 py-4 sm:items-center gap-3 hover:bg-[#F5F2E9]/70 transition-colors"
                    >
                      <div className="sm:col-span-2 space-y-0.5">
                        <span className="text-xs font-mono font-semibold text-[#15191A] block">
                          {isNaN(new Date(event.start_time).getTime())
                            ? 'UPCOMING'
                            : new Date(event.start_time)
                                .toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
                                .toUpperCase()}
                        </span>
                        <span className="text-[10px] font-mono text-[#424B4D] block">
                          {isNaN(new Date(event.start_time).getTime())
                            ? 2026
                            : new Date(event.start_time).getFullYear()}{' '}
                          · 09:30 AM
                        </span>
                      </div>

                      <div className="sm:col-span-5 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/events/${event.slug}`}
                            className="text-sm font-semibold text-[#15191A] hover:text-[#102F35] transition-colors font-heading"
                          >
                            {event.title}
                          </Link>
                          {event.is_featured && (
                            <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#D5A45D]/20 border border-[#D5A45D]/40 text-[#543618] font-semibold">
                              Flagship
                            </span>
                          )}
                          <span
                            className={`text-[9px] font-mono px-2 py-0.5 rounded-full border font-semibold uppercase ${
                              isPast
                                ? 'bg-[#15191A]/5 border-[#15191A]/15 text-[#424B4D]'
                                : 'bg-[#65A88A]/20 border-[#65A88A]/45 text-[#102F35]'
                            }`}
                          >
                            {lc.lifecycle_status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-[#424B4D] line-clamp-1">{event.tagline}</p>
                        <div className="flex items-center gap-3 text-[10px] font-mono text-[#424B4D] pt-0.5">
                          <span className="text-[#102F35] font-semibold">
                            Pool: ₹{(((event.prize_pool_inr || 0)) / 100000).toFixed(1)}L
                          </span>
                          <span>·</span>
                          <span>
                            Team: {event.min_team_size}–{event.max_team_size} Builders
                          </span>
                        </div>
                      </div>

                      <div className="sm:col-span-3 text-xs text-[#424B4D] font-mono space-y-0.5">
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin className="h-3.5 w-3.5 text-[#65A88A] shrink-0" />
                          <span className="truncate">{event.venue}</span>
                        </div>
                        <div className="text-[11px] text-[#424B4D]/80">Cap: {event.max_registrations} teams</div>
                      </div>

                      <div className="sm:col-span-2 sm:text-right">
                        {event.slug === 'concept-fusion-2026' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={handleRegisterModal}
                            className="text-xs font-mono font-semibold"
                          >
                            Register →
                          </Button>
                        ) : (
                          <Link
                            href={`/events/${event.slug}`}
                            className="inline-flex items-center justify-center px-4 py-1.5 rounded-full border border-[#15191A]/20 bg-white text-[#15191A] hover:bg-[#102F35] hover:text-white text-xs font-mono transition-colors"
                          >
                            View →
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          PERMANENT EVENT GALLERY ON CHARCOAL SECTION (#15191A)
      ========================================================================= */}
      <section className="py-16 bg-[#15191A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
            <div>
              <span className="text-[11px] font-mono uppercase text-[#65A88A] font-semibold tracking-wider flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5" /> Official Event Gallery &amp; Media Archive
              </span>
              <h2 className="text-2xl font-semibold text-white font-heading mt-1">
                Moments &amp; Prototypes from Campus Conclaves
              </h2>
              <p className="text-xs sm:text-sm text-[#F5F2E9]/75 max-w-xl mt-0.5">
                Photography, sprint checkpoints, and keynote moments captured across HITAM Entrepreneurship Development Cell conclaves.
              </p>
            </div>
            <div className="text-xs font-mono text-[#D5A45D]">Click any photo to view full size</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {galleryItems.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => handleOpenLightbox(idx)}
                className="group relative rounded-2xl border border-white/10 bg-[#102F35] overflow-hidden shadow-card hover:border-[#65A88A] transition-all hover:-translate-y-1 cursor-pointer flex flex-col"
              >
                <div className="relative w-full aspect-[4/3] bg-[#0B1417] overflow-hidden">
                  <ProtectedImage
                    src={item.url}
                    alt={item.title || 'Event Photograph'}
                    objectFit="cover"
                    aspectRatioClass="w-full h-full"
                    showWatermark={true}
                    enableAntiCapture={true}
                  />
                  <div className="absolute inset-0 z-10 bg-[#15191A]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3 pointer-events-none">
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-white bg-[#15191A]/90 border border-white/20 px-2.5 py-1 rounded-full">
                      <Maximize2 className="h-3 w-3 text-[#D5A45D]" /> Expand
                    </span>
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between space-y-1">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#65A88A] font-semibold block truncate">
                      {item.eventTitle}
                    </span>
                    <h4 className="text-xs font-semibold text-white line-clamp-1 font-heading">
                      {item.title}
                    </h4>
                    {item.caption && (
                      <p className="text-[11px] text-[#F5F2E9]/75 line-clamp-2 mt-0.5">{item.caption}</p>
                    )}
                  </div>
                  {item.date && (
                    <span className="text-[10px] font-mono text-white/55 block pt-1.5 border-t border-white/10">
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
