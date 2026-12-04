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
  const filteredAccreditations = (
    brand?.accreditations && brand.accreditations.length > 0
      ? brand.accreditations.filter(
          (acc) => !/t-?hub|ecosystem partner|\b20\d{2}\b/i.test(acc)
        )
      : []
  );
  const displayAccreditations =
    filteredAccreditations.length > 0
      ? filteredAccreditations
      : ['NAAC A+ Accredited', 'Autonomous Institution', 'Student Venture Cell'];
  const cleanCopyright = (
    brand?.copyrightText || 'Entrepreneurship Development Cell, HITAM. All rights reserved.'
  )
    .replace(/\b20\d{2}\b[,\s·-]*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return (
    <footer className="bg-[#15191A] text-white/75 border-t border-white/10 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3.5">
              <Image
                src="/images/brand/edc-logo-white.png"
                alt="EDC HITAM Official Logo"
                width={140}
                height={65}
                unoptimized
                className="h-11 w-auto object-contain shrink-0"
                priority
              />
              <div className="h-8 w-px bg-white/15 shrink-0 hidden sm:block" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="font-semibold text-white text-sm tracking-tight font-heading">
                  {brand?.siteName ? `${brand.siteName} — Incubation Cell` : 'Entrepreneurship Development Cell'}
                </span>
                <span className="text-[11px] text-[#65A88A] font-mono font-medium">
                  {brand?.collegeSubtext || 'HITAM Hyderabad · Autonomous'}
                </span>
              </div>
            </div>

            <p className="text-xs text-white/70 leading-relaxed max-w-sm">
              {brand?.tagline
                ? `${brand.tagline}. Fostering student engineering ventures, research commercialization, and patent filing across the regional innovation corridor.`
                : 'Fostering student-led engineering ventures, research commercialization, and patent filing across the Medchal innovation corridor.'}
            </p>

            <div className="pt-1 flex flex-wrap gap-2 text-[10px] font-mono">
              {displayAccreditations.map((acc, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-full bg-[#102F35] border border-[#65A88A]/30 text-[#F5F2E9]"
                >
                  {acc}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-[11px] font-semibold text-white font-mono uppercase tracking-wider">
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

          <div className="space-y-3">
            <h2 className="text-[11px] font-semibold text-white font-mono uppercase tracking-wider">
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
                      <ArrowUpRight className="h-3 w-3 text-[#65A88A] group-hover:text-[#D5A45D] shrink-0 ml-1" />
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

          <div className="space-y-3">
            <h2 className="text-[11px] font-semibold text-white font-mono uppercase tracking-wider">
              Campus &amp; Contact
            </h2>
            <div className="space-y-2.5 text-xs text-white/75">
              <p className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#65A88A] shrink-0 mt-0.5" />
                <span>
                  {brand?.campusAddress || 'HITAM Campus, Gowdavelly, Medchal, Hyderabad, Telangana 501401'}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#65A88A] shrink-0" />
                <a
                  href={`mailto:${brand?.contactEmail || 'edc@hitam.org'}`}
                  className="hover:text-white transition-colors font-mono text-[11px]"
                >
                  {brand?.contactEmail || 'edc@hitam.org'}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-[#65A88A] shrink-0" />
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
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#D5A45D] hover:text-white transition-colors"
                >
                  Contact Secretariat <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/55">
          <p>© {cleanCopyright}</p>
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
