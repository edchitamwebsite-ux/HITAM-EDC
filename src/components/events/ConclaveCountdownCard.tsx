'use client';

import * as React from 'react';
import Link from 'next/link';
import { 
  Flame, 
  Calendar, 
  MapPin, 
  Trophy, 
  Users, 
  ArrowRight, 
  QrCode, 
  CheckCircle2, 
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SensitiveWatermark } from '@/components/security/SensitiveWatermark';

export function ConclaveCountdownCard() {
  const [timeLeft, setTimeLeft] = React.useState({
    days: 6,
    hours: 8,
    minutes: 38,
    seconds: 33,
  });

  const [isPassPreviewOpen, setIsPassPreviewOpen] = React.useState(false);

  // Real countdown calculator to Nov 20, 2026
  React.useEffect(() => {
    const target = new Date('2026-11-20T09:00:00+05:30').getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const diff = Math.max(0, target - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const totalCapacity = 100;
  const registeredTeams = 74;
  const spotsLeft = totalCapacity - registeredTeams;

  return (
    <>
      <div className="relative rounded-3xl bg-gradient-to-br from-[#1D3461] via-[#174581] to-[#1D3461] text-white p-7 sm:p-8 border border-[#376996]/60 shadow-2xl overflow-hidden group">
        
        {/* Ambient Glow Orbs */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#437BC1]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-[#5A83B5]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header Badge Strip */}
        <div className="flex items-center justify-between gap-3 mb-6 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5A83B5]/20 border border-[#5A83B5]/40 text-[#5A83B5] text-xs font-bold tracking-wide">
            <Flame className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
            FLAGSHIP CONCLAVE 2026
          </div>
          <span className="text-[11px] font-mono text-slate-300 font-semibold px-2.5 py-1 rounded-lg bg-[#174581]/80 border border-[#376996]">
            3-Day Immersion
          </span>
        </div>

        {/* Conclave Title & Tagline */}
        <div className="space-y-2 relative z-10">
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-heading">
            Concept Fusion <span className="text-[#5A83B5]">2026</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            Multidisciplinary innovation sprint bringing engineering prototypes, maker labs, and venture investors under one campus roof.
          </p>
        </div>

        {/* Live Countdown Grid */}
        <div className="mt-6 pt-5 border-t border-[#376996]/50 relative z-10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase tracking-wider text-slate-300 font-bold">
              Conclave Commences In:
            </span>
            <span className="text-[10px] text-[#5A83B5] font-semibold flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#437BC1] animate-ping" />
              Live Sync
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-[#1D3461]/80 border border-[#376996]/50 backdrop-blur-sm">
              <span className="text-2xl sm:text-3xl font-extrabold text-white font-heading block">
                {String(timeLeft.days).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-slate-300 uppercase font-semibold">Days</span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#1D3461]/80 border border-[#376996]/50 backdrop-blur-sm">
              <span className="text-2xl sm:text-3xl font-extrabold text-white font-heading block">
                {String(timeLeft.hours).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-slate-300 uppercase font-semibold">Hours</span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#1D3461]/80 border border-[#376996]/50 backdrop-blur-sm">
              <span className="text-2xl sm:text-3xl font-extrabold text-white font-heading block">
                {String(timeLeft.minutes).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-slate-300 uppercase font-semibold">Mins</span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#1D3461]/80 border border-[#376996]/50 backdrop-blur-sm">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#5A83B5] font-heading block">
                {String(timeLeft.seconds).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-slate-300 uppercase font-semibold">Secs</span>
            </div>
          </div>
        </div>

        {/* Capacity / Spot Availability Bar */}
        <div className="mt-5 space-y-2 relative z-10">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1.5 font-medium">
              <Users className="h-3.5 w-3.5 text-[#5A83B5]" />
              Team Registrations:
            </span>
            <span className="font-bold text-amber-300 text-xs">
              {spotsLeft} spots remaining ({registeredTeams}/{totalCapacity})
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-[#1D3461] overflow-hidden border border-[#376996]/50">
            <div 
              className="h-full bg-gradient-to-r from-[#437BC1] to-[#5A83B5] rounded-full transition-all duration-500"
              style={{ width: `${(registeredTeams / totalCapacity) * 100}%` }}
            />
          </div>
        </div>

        {/* Quick Highlights Pills */}
        <div className="mt-5 grid grid-cols-2 gap-2 text-xs text-slate-200 relative z-10">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#174581]/50 border border-[#376996]/40">
            <Trophy className="h-4 w-4 text-amber-400 shrink-0" />
            <span className="truncate"><strong>₹2,50,000</strong> Pool</span>
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-[#174581]/50 border border-[#376996]/40">
            <MapPin className="h-4 w-4 text-[#5A83B5] shrink-0" />
            <span className="truncate">HITAM Green Campus</span>
          </div>
        </div>

        {/* Actions Strip */}
        <div className="mt-6 pt-5 border-t border-[#376996]/50 flex flex-col sm:flex-row items-center gap-2.5 relative z-10">
          <Link
            href="/events/concept-fusion-2026"
            className="w-full sm:flex-1 inline-flex items-center justify-center font-bold rounded-md bg-[#437BC1] hover:bg-[#174581] text-white border border-[#174581] shadow-lg hover:shadow-[#437BC1]/20 text-xs py-3 px-4 gap-2 transition-all"
          >
            Register Team Now
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <Button 
            variant="outline" 
            size="lg" 
            onClick={() => setIsPassPreviewOpen(false || true)}
            className="w-full sm:w-auto text-xs bg-[#174581]/80 text-white border-[#376996] hover:bg-[#1D3461] hover:text-white gap-1.5"
          >
            <QrCode className="h-3.5 w-3.5 text-[#5A83B5]" />
            Preview Pass
          </Button>
        </div>

      </div>

      {/* Interactive Pass Preview Modal */}
      <Modal
        isOpen={isPassPreviewOpen}
        onClose={() => setIsPassPreviewOpen(false)}
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h4 className="text-lg font-bold text-navy-900 font-heading">Digital Entry Pass Sample</h4>
              <p className="text-xs text-slate-500">Issued to verified teams upon registration confirmation</p>
            </div>
            <Badge variant="teal" className="text-[10px]">
              Institutional Security
            </Badge>
          </div>

          {/* Realistic Pass Ticket */}
          <div className="relative rounded-2xl bg-gradient-to-br from-slate-900 via-navy-950 to-slate-900 text-white p-6 border border-slate-700 shadow-xl overflow-hidden font-mono text-xs">
            <SensitiveWatermark identifier="SAMPLE-CF26-PREVIEW" subText="SAMPLE ADMISSION PASS" />

            <div className="flex items-center justify-between border-b border-navy-800 pb-3 relative z-10">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-teal-400 animate-ping" />
                <span className="font-bold text-white font-sans text-sm">CONCEPT FUSION 2026 PASS</span>
              </div>
              <span className="text-amber-400 font-bold">VIP ENTRY</span>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 relative z-10 text-[11px]">
              <div>
                <span className="text-slate-400 text-[10px] block font-sans">TEAM NAME</span>
                <span className="text-white font-bold font-sans">Catalyst Builders</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block font-sans">PASS CODE</span>
                <span className="text-teal-400 font-bold">HITAM-CF26-7842</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block font-sans">EVENT VENUE</span>
                <span className="text-white font-sans">HITAM Maker Hall & Bay 4</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block font-sans">DATES</span>
                <span className="text-white font-sans">20 – 22 Nov 2026</span>
              </div>
            </div>

            <div className="pt-3 border-t border-navy-800 flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-sans">
                <QrCode className="h-7 w-7 text-white p-0.5 bg-navy-800 rounded" />
                <span>Scan for Gate Security & Refreshment Tokens</span>
              </div>
              <span className="text-[10px] text-teal-400 font-sans font-bold">VERIFIED</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsPassPreviewOpen(false)} className="text-xs">
              Close Preview
            </Button>
            <Link
              href="/events/concept-fusion-2026"
              className="inline-flex items-center justify-center font-medium rounded-md bg-[#437BC1] hover:bg-[#174581] text-white border border-[#174581] shadow-sm text-xs py-1.5 px-3 gap-1.5 transition-colors"
            >
              Register For This Conclave
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </Modal>
    </>
  );
}
