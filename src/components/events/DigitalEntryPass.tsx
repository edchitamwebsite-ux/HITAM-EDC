'use client';

import * as React from 'react';
import Image from 'next/image';
import QRCode from 'qrcode';
import { EventTeam } from '@/lib/data-store';
import { ShieldCheck, Printer, CheckCircle2, AlertTriangle, Users, MapPin, Calendar, Clock, Download, Share2 } from 'lucide-react';

interface DigitalEntryPassProps {
  team: EventTeam;
  onPrint?: () => void;
  showActions?: boolean;
}

export function DigitalEntryPass({ team, onPrint, showActions = true }: DigitalEntryPassProps) {
  const [qrDataUrl, setQrDataUrl] = React.useState<string>('');
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    QRCode.toDataURL(team.qrToken || team.inviteCode, {
      width: 256,
      margin: 1,
      color: {
        dark: '#1D3461',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR Generation failed:', err));
  }, [team.qrToken, team.inviteCode]);

  const handleCopyPassLink = () => {
    if (typeof window !== 'undefined') {
      const url = `${window.location.origin}/events/pass/${encodeURIComponent(team.qrToken)}`;
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    if (onPrint) {
      onPrint();
    } else if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto bg-white border border-[#E2E8F0] rounded-md shadow-sm overflow-hidden text-slate-800 print:shadow-none print:border-black print:m-0 print:max-w-none">
      {/* Top Institutional Header */}
      <div className="bg-[#102F35] text-white p-5 border-b border-[#65A88A]/30 relative">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="mb-2">
              <Image
                unoptimized
                src="/images/brand/edc-logo-white.png"
                alt="EDC HITAM Official Logo"
                width={106}
                height={49}
                className="h-7 w-auto object-contain"
              />
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono tracking-widest uppercase text-[#65A88A] font-semibold">
              <ShieldCheck className="h-3.5 w-3.5 text-[#D5A45D]" />
              <span>HITAM Autonomous · EDCHITAM</span>
            </div>
            <h2 className="text-lg font-bold font-heading text-white tracking-tight mt-0.5">
              Official Entry Pass
            </h2>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 bg-white/10 rounded-full border border-white/20 text-white font-bold tracking-wider shrink-0">
            {team.inviteCode}
          </span>
        </div>
        <p className="text-xs text-white/80 mt-1 line-clamp-1 font-medium">
          {team.eventName}
        </p>

        {/* Live Attendance Ribbon */}
        <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-white/15">
          <div className="flex items-center gap-1.5">
            <span className={`inline-block h-2 w-2 rounded-full ${team.checkedIn ? 'bg-emerald-400' : 'bg-[#F59E0B] animate-pulse'}`} />
            <span className="font-mono uppercase font-bold tracking-wider">
              {team.checkedIn ? 'CHECKED IN / ACCREDITED' : 'REGISTRATION CONFIRMED'}
            </span>
          </div>
          <span className="font-mono text-white/70 text-[10px]">
            {team.checkedIn ? `Gate: ${team.checkedInBy || 'Verified'}` : 'Requires Gate Scan'}
          </span>
        </div>
      </div>

      {/* Main Pass Body */}
      <div className="p-5 space-y-4">
        {/* Team & Track Highlight */}
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded">
          <div className="text-[10px] font-mono uppercase text-[#5A83B5] font-semibold">Venture Team</div>
          <div className="text-base font-bold text-[#1D3461]">{team.teamName}</div>
          <div className="inline-block mt-1 text-[11px] font-medium bg-[#174581]/10 text-[#174581] px-2 py-0.5 rounded">
            Track: {team.track}
          </div>
        </div>

        {/* High-Contrast QR Code Box */}
        <div className="flex flex-col items-center justify-center p-4 bg-white border border-[#E2E8F0] rounded">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`QR Gate Token for ${team.teamName}`}
              className="w-48 h-48 object-contain"
            />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center bg-slate-50 text-slate-400 font-mono text-xs">
              Generating Signed QR...
            </div>
          )}
          <div className="text-center mt-2">
            <div className="text-[11px] font-mono text-slate-600 font-semibold tracking-wider">
              TOKEN: {team.qrToken}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Present this pass at HITAM Green Campus Security & Registration Gate
            </p>
          </div>
        </div>

        {/* Team Members Roster */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3 text-[#174581]" />
              Accredited Delegates ({team.members.length} Members)
            </span>
            <span className="font-mono text-[10px] text-slate-500">Max 4</span>
          </div>
          <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded text-xs">
            {team.members.map((m, idx) => (
              <div key={m.id || idx} className="p-2.5 flex items-center justify-between bg-white hover:bg-[#F8FAFC]">
                <div>
                  <div className="font-semibold text-slate-800">
                    {m.name} {idx === 0 && <span className="text-[10px] text-[#437BC1] font-mono font-bold">(Team Lead)</span>}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    {m.department || 'Engineering'} · {m.email}
                  </div>
                </div>
                <span className="font-mono text-[11px] font-bold text-[#1D3461] bg-[#F8FAFC] px-1.5 py-0.5 border border-[#E2E8F0] rounded">
                  {m.rollNo}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Venue & Logistical Details */}
        <div className="grid grid-cols-2 gap-2 text-[11px] border-t border-[#E2E8F0] pt-3 text-slate-600">
          <div className="flex items-start gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#174581] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-slate-800">Venue</div>
              <div>Green Campus, Medchal</div>
            </div>
          </div>
          <div className="flex items-start gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#174581] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-slate-800">Reporting Time</div>
              <div>08:30 AM IST</div>
            </div>
          </div>
        </div>

        {/* Security Stamp Watermark */}
        <div className="text-[9px] font-mono text-center text-slate-400 border-t border-[#E2E8F0] pt-2">
          AUTHORIZED BY ENTREPRENEURSHIP DEVELOPMENT CELL · HITAM (AUTONOMOUS)
        </div>
      </div>

      {/* Action Footer (Hidden when printing) */}
      {showActions && (
        <div className="p-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between gap-2 print:hidden">
          <button
            onClick={handleCopyPassLink}
            type="button"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1D3461] bg-white border border-[#E2E8F0] rounded hover:bg-slate-50 cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{copied ? 'Link Copied!' : 'Share Pass'}</span>
          </button>
          <button
            onClick={handlePrint}
            type="button"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#437BC1] hover:bg-[#376996] rounded cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Pass</span>
          </button>
        </div>
      )}
    </div>
  );
}
