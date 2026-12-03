'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Mail, Globe, ArrowUpRight } from 'lucide-react';
import { getSiteContent, SiteContent } from '@/lib/site-content';
import { getEvents } from '@/lib/data-store';
import { EventItem } from '@/types';

export function Footer() {
  const [content, setContent] = React.useState<SiteContent | null>(null);
  const [footerEvents, setFooterEvents] = React.useState<EventItem[]>([]);

  const loadData = React.useCallback(() => {
    setContent(getSiteContent());
    const allEvents = getEvents();
    const activeFooterEvts = allEvents.filter(
      (e) => (e.show_in_footer || e.is_featured) && e.publication_status === 'Published'
    );
    setFooterEvents(activeFooterEvts);
  }, []);

  React.useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('edc_store_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [loadData]);

  const brand = content?.brand;

  return (
    <footer className="bg-[#05090B] text-[#9CB0B8] border-t border-white/[0.08] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Main 5-Column Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Col 1 & 2: Branding & Accreditations */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-white/[0.08] border border-white/15 p-1.5 flex items-center justify-center shrink-0">
                <Image
                  src="/images/brand/edc-logo.png"
                  alt="EDC Logo"
                  width={26}
                  height={26}
                  className="object-contain brightness-0 invert"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-[#F3F6F7] text-sm tracking-tight font-heading">
                  {brand?.siteName ? `${brand.siteName} — Incubation Cell` : 'Entrepreneurship Development Cell'}
                </span>
                <span className="text-[11px] text-emerald-400 font-mono font-medium">
                  {brand?.collegeSubtext || 'HITAM Hyderabad · Autonomous'}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#9CB0B8] leading-relaxed max-w-sm">
              {brand?.tagline
                ? `${brand.tagline}. Fostering student engineering ventures, research commercialization, and patent filing across the regional innovation corridor.`
                : 'Fostering student-led engineering ventures, research commercialization, and patent filing across the Medchal innovation corridor.'}
            </p>

            <div className="pt-1 flex flex-wrap gap-2 text-[10px] font-mono">
              {(brand?.accreditations && brand.accreditations.length > 0
                ? brand.accreditations
                : ['NAAC A+ Accredited', 'Autonomous Institution', 'Student Venture Cell']
              ).map((acc, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[#E4ECEF]"
                >
                  {acc}
                </span>
              ))}
            </div>
          </div>

          {/* Col 3: Explore */}
          <div className="space-y-3">
            <h2 className="text-[11px] font-semibold text-[#F3F6F7] font-mono uppercase tracking-wider">
              Explore
            </h2>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Incubation Framework
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-white transition-colors">
                  Events &amp; Conclaves
                </Link>
              </li>
              <li>
                <Link href="/startups" className="hover:text-white transition-colors">
                  Student Startup Directory
                </Link>
              </li>
              <li>
                <Link href="/opportunities" className="hover:text-white transition-colors">
                  Roles &amp; Grants Ledger
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-white transition-colors">
                  Faculty &amp; Student Board
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Programs & Portals */}
          <div className="space-y-3">
            <h2 className="text-[11px] font-semibold text-[#F3F6F7] font-mono uppercase tracking-wider">
              {footerEvents.length > 0 ? 'Featured Conclaves' : 'Programs & Portals'}
            </h2>
            <ul className="space-y-2 text-xs">
              {footerEvents.length > 0 ? (
                footerEvents.slice(0, 3).map((evt) => (
                  <li key={evt.id}>
                    <Link
                      href={`/events/${evt.slug}`}
                      className="hover:text-white transition-colors flex items-center justify-between group"
                    >
                      <span className="truncate group-hover:text-white">{evt.title}</span>
                      <ArrowUpRight className="h-3 w-3 text-emerald-400/70 group-hover:text-emerald-300 shrink-0 ml-1" />
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Link href="/about#catalyst" className="hover:text-white transition-colors">
                      Catalyst Venture Foundry
                    </Link>
                  </li>
                  <li>
                    <Link href="/about#patents" className="hover:text-white transition-colors">
                      Patent Legal Aid Program
                    </Link>
                  </li>
                  <li>
                    <Link href="/about#maker-bay" className="hover:text-white transition-colors">
                      24/7 Green Makerspace Labs
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link href="/startups/submit" className="hover:text-white transition-colors">
                  Submit a Startup Pitch
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-white transition-colors">
                  Founder Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Campus & Contact */}
          <div className="space-y-3">
            <h2 className="text-[11px] font-semibold text-[#F3F6F7] font-mono uppercase tracking-wider">
              Campus &amp; Contact
            </h2>
            <div className="space-y-2.5 text-xs text-[#9CB0B8]">
              <p className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  {brand?.campusAddress || 'HITAM Campus, Gowdavelly, Medchal, Hyderabad, Telangana 501401'}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <a
                  href={`mailto:${brand?.contactEmail || 'edc@hitam.org'}`}
                  className="hover:text-white transition-colors font-mono text-[11px]"
                >
                  {brand?.contactEmail || 'edc@hitam.org'}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <a
                  href={brand?.websiteUrl || 'https://hitam.org'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors font-mono text-[11px] flex items-center gap-1"
                >
                  {(brand?.websiteUrl || 'hitam.org').replace(/^https?:\/\//, '')}{' '}
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </p>
              <div className="pt-1">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-emerald-300 transition-colors"
                >
                  Contact Secretariat <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#7F939C]">
          <p>
            © {new Date().getFullYear()}{' '}
            {brand?.copyrightText || 'Entrepreneurship Development Cell, HITAM. All rights reserved.'}
          </p>
          <div className="flex items-center gap-5 font-mono">
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Student Portal
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact Desk
            </Link>
            <Link href="/auth/login" className="hover:text-white transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
