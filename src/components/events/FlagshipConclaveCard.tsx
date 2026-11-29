'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Trophy, MapPin, Users, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getHeroConfig, HeroConfig } from '@/lib/data-store';

export function FlagshipConclaveCard() {
  const [config, setConfig] = React.useState<HeroConfig | null>(null);

  const loadData = React.useCallback(() => {
    setConfig(getHeroConfig());
  }, []);

  React.useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, [loadData]);

  const handleOpenRegister = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_event_register_modal'));
    }
  };

  const totalCapacity = config?.conclaveSpotsTotal ?? 100;
  const registeredTeams = config?.conclaveSpotsRegistered ?? 0;
  const spotsLeft = Math.max(0, totalCapacity - registeredTeams);
  const progressPercent = Math.min(100, (registeredTeams / (totalCapacity || 1)) * 100);
  const prizePool = config?.conclavePrize || '₹2,50,000 Prize Pool';
  const eventDates = config?.conclaveDates || 'March 18–20, 2026';

  return (
    <div className="bg-[#174581] border border-[#376996] rounded-md p-6 text-white shadow-sm flex flex-col justify-between">
      
      {/* Top Tag & Status */}
      <div>
        <div className="flex items-center justify-between gap-3 border-b border-[#376996]/60 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse"></span>
            <span className="text-[10px] font-mono font-bold tracking-wider text-[#5A83B5] uppercase">
              FLAGSHIP CONCLAVE 2026
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-300 px-2 py-0.5 rounded bg-[#1D3461] border border-[#376996]">
            3-Day Immersion
          </span>
        </div>

        {/* Title & Scope */}
        <div className="space-y-1.5">
          <h3 className="text-2xl font-bold tracking-tight text-white font-heading">
            {config?.conclaveTitle || 'Concept Fusion 2026'}
          </h3>
          <p className="text-xs text-slate-200 leading-relaxed">
            {config?.conclaveTagline || 'Multidisciplinary innovation sprint bringing hardware prototypes, faculty mentors, and venture capital syndicates under one campus roof.'}
          </p>
        </div>

        {/* Metadata Details */}
        <div className="mt-5 grid grid-cols-2 gap-2 text-xs border-t border-[#376996]/60 pt-4">
          <div className="flex items-center gap-2 text-slate-200">
            <Trophy className="h-3.5 w-3.5 text-[#5A83B5] shrink-0" />
            <span className="font-mono text-[11px]">{prizePool}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-[#5A83B5] shrink-0" />
            <span className="truncate text-[11px]">HITAM Green Campus</span>
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <Calendar className="h-3.5 w-3.5 text-[#5A83B5] shrink-0" />
            <span className="font-mono text-[11px]">{eventDates}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <Users className="h-3.5 w-3.5 text-[#5A83B5] shrink-0" />
            <span className="font-mono text-[11px]">Team Cap: 2–4 Builders</span>
          </div>
        </div>

        {/* Tracks List */}
        <div className="mt-4 pt-3 border-t border-[#376996]/60">
          <span className="text-[10px] font-mono text-slate-300 block mb-1.5 uppercase tracking-wide">
            Evaluated Tracks:
          </span>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
            {['AI/ML & Edge', 'CleanTech & Energy', 'AgriTech & Hardware', 'Biomedical Sensors'].map((track, i) => (
              <span key={i} className="px-2 py-0.5 rounded bg-[#1D3461] border border-[#376996] text-slate-200">
                {track}
              </span>
            ))}
          </div>
        </div>

        {/* Capacity Bar */}
        <div className="mt-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-300 text-[11px]">Registration Quota:</span>
            <span className="text-white font-bold text-[11px]">
              {spotsLeft} spots remaining ({registeredTeams}/{totalCapacity})
            </span>
          </div>
          <div className="w-full h-1.5 rounded bg-[#1D3461] overflow-hidden border border-[#376996]/60">
            <div 
              className="h-full bg-[#5A83B5] rounded transition-all duration-300" 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 pt-4 border-t border-[#376996]/60 flex items-center gap-3">
        <Button
          variant="white-primary"
          size="md"
          onClick={handleOpenRegister}
          className="flex-1 text-xs gap-1.5"
        >
          Register Team →
        </Button>
        <Link href="/events/concept-fusion-2026">
          <Button
            variant="outline-dark"
            size="md"
            className="text-xs"
          >
            Details
          </Button>
        </Link>
      </div>

    </div>
  );
}
