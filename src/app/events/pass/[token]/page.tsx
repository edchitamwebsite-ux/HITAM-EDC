'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getEventTeamByQrToken, getEventTeams, EventTeam } from '@/lib/data-store';
import { DigitalEntryPass } from '@/components/events/DigitalEntryPass';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

export default function StandalonePassPage() {
  const params = useParams();
  const token = params?.token as string;

  const [team, setTeam] = React.useState<EventTeam | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!token) return;
    let active = true;
    const decoded = decodeURIComponent(token);
    const match = getEventTeamByQrToken(decoded);
    if (match) {
      setTeam(match);
      setLoading(false);
      return;
    }

    const all = getEventTeams();
    let fallback = all.find(
      (t) =>
        t.qrToken === decoded ||
        t.inviteCode.toUpperCase() === decoded.toUpperCase() ||
        (t as any).reg_code === decoded ||
        t.leadEmail.toLowerCase() === decoded.toLowerCase()
    );

    if (!fallback && typeof window !== 'undefined') {
      try {
        const myRegs = JSON.parse(localStorage.getItem('edc_my_registrations') || '[]');
        const allRegs = JSON.parse(localStorage.getItem('edc_all_registrations') || '[]');
        const combined = [...myRegs, ...allRegs];
        const regMatch = combined.find(
          (r: any) => r.reg_code === decoded || r.qr_token === decoded || r.id === decoded
        );
        if (regMatch) {
          fallback = {
            id: regMatch.id || regMatch.reg_code,
            eventId: regMatch.event_id || 'concept-fusion-2026',
            eventName: regMatch.event_title || 'Concept Fusion 2026: Flagship Innovation Conclave',
            teamName: regMatch.team_name || `${regMatch.lead_name || 'Innovator'}'s Squad`,
            inviteCode: regMatch.reg_code || 'EDC-PASS',
            track: regMatch.track || 'AI/ML & Edge Computing',
            leadName: regMatch.lead_name || 'Student Innovator',
            leadEmail: regMatch.lead_email || '',
            leadRollNo: (regMatch.lead_email || '').split('@')[0].toUpperCase(),
            members: [
              {
                id: `mem-${Date.now()}`,
                name: regMatch.lead_name || 'Student Innovator',
                email: regMatch.lead_email || '',
                rollNo: (regMatch.lead_email || '').split('@')[0].toUpperCase(),
                department: regMatch.department || 'Engineering',
              },
            ],
            qrToken: regMatch.qr_token || regMatch.reg_code,
            checkedIn: Boolean(regMatch.attended),
          } as EventTeam;
        }
      } catch {}
    }

    if (fallback) {
      setTeam(fallback);
      setLoading(false);
      return;
    }

    fetch(`/api/events/pass/${encodeURIComponent(decoded)}`)
      .then((r) => r.json())
      .then((json) => {
        if (active && json?.success && json?.team) {
          setTeam(json.team);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="min-h-screen bg-[#070D10] py-8 px-4 sm:px-6 text-[#E4ECEF]">
      <div className="max-w-md mx-auto mb-4 print:hidden">
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Events
        </Link>
      </div>

      {loading ? (
        <div className="max-w-md mx-auto bg-[#0C1519] border border-white/10 p-12 text-center rounded-2xl text-[#9CB0B8] font-mono text-xs">
          Loading signed pass credentials...
        </div>
      ) : team ? (
        <div className="max-w-md mx-auto">
          <DigitalEntryPass team={team} />
        </div>
      ) : (
        <div className="max-w-md mx-auto bg-[#0C1519] border border-rose-500/30 p-8 rounded-2xl text-center">
          <ShieldAlert className="h-10 w-10 text-rose-400 mx-auto mb-3" />
          <h2 className="text-base font-semibold text-[#F3F6F7]">Pass Not Found</h2>
          <p className="text-xs text-[#9CB0B8] mt-1">
            No active Conclave entry pass was found matching token:{' '}
            <span className="font-mono font-semibold text-white">{token}</span>
          </p>
          <div className="mt-4">
            <Link
              href="/events/concept-fusion-2026"
              className="inline-block px-5 py-2 rounded-full bg-white text-[#0B0F12] hover:bg-white/90 text-xs font-semibold"
            >
              Register Team
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
