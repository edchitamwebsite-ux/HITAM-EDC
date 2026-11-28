'use client';

import * as React from 'react';
import Link from 'next/link';
import { Flame, Sparkles, Trophy, Users, ArrowRight } from 'lucide-react';

export function InnovationTicker() {
  const announcements = [
    {
      icon: Flame,
      color: 'text-amber-400',
      text: 'Concept Fusion 2026: 74/100 Teams Registered — Final 26 Seats Available',
      href: '/events/concept-fusion-2026',
      badge: 'Flagship',
    },
    {
      icon: Trophy,
      color: 'text-teal-400',
      text: '₹2,50,000 Innovation Cash Grant Pool Approved by HITAM Academic Senate',
      href: '/events',
      badge: 'Grants',
    },
    {
      icon: Sparkles,
      color: 'text-amber-300',
      text: 'Catalyst Cohort 5 Incubation Open: Submit Hardware, SaaS & CleanTech Ideas',
      href: '/startups/submit',
      badge: 'Incubation',
    },
    {
      icon: Users,
      color: 'text-sky-400',
      text: 'Co-Founder Talent Match: 14 Technical & Product Roles Seeking Student Builders',
      href: '/opportunities',
      badge: 'Talent',
    },
  ];

  const [currentIndex, setCurrentIndex] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [announcements.length]);

  const current = announcements[currentIndex];
  const IconComponent = current.icon;

  return (
    <div className="w-full bg-[#1D3461] border-b border-[#376996]/50 text-xs py-2 px-4 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Left Live Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#437BC1] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#5A83B5]"></span>
          </span>
          <span className="text-[11px] font-bold text-[#5A83B5] uppercase tracking-widest hidden sm:inline">
            EDC LIVE
          </span>
          <span className="text-slate-400 hidden sm:inline">•</span>
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#174581] text-slate-200 border border-[#376996] uppercase">
            {current.badge}
          </span>
        </div>

        {/* Ticker Content */}
        <div className="flex-1 overflow-hidden">
          <Link
            href={current.href}
            className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors truncate group"
          >
            <IconComponent className={`h-3.5 w-3.5 shrink-0 ${current.color}`} />
            <span className="truncate font-medium text-xs">
              {current.text}
            </span>
            <ArrowRight className="h-3 w-3 text-slate-500 shrink-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>

        {/* Quick Ticker Controls / Indicator */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          {announcements.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === currentIndex ? 'w-4 bg-teal-400' : 'w-1.5 bg-navy-700 hover:bg-slate-500'
              }`}
              title={`View bulletin ${idx + 1}`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>

      </div>
    </div>
  );
}
