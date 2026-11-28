'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getEventTeamByQrToken, getEventTeams, EventTeam } from '@/lib/data-store';
import { DigitalEntryPass } from '@/components/events/DigitalEntryPass';
import { ArrowLeft, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function StandalonePassPage() {
  const params = useParams();
  const router = useRouter();
  const token = params?.token as string;

  const [team, setTeam] = React.useState<EventTeam | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!token) return;
    const match = getEventTeamByQrToken(decodeURIComponent(token));
    if (match) {
      setTeam(match);
    } else {
      // Fallback check all teams
      const all = getEventTeams();
      const fallback = all.find(t => t.qrToken === token || t.inviteCode.toUpperCase() === token.toUpperCase());
      setTeam(fallback || null);
    }
    setLoading(false);
  }, [token]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6">
      <div className="max-w-md mx-auto mb-4 print:hidden">
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#1D3461]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Events
        </Link>
      </div>

      {loading ? (
        <div className="max-w-md mx-auto bg-white border border-[#E2E8F0] p-12 text-center rounded text-slate-400 font-mono text-xs">
          Loading signed pass credentials...
        </div>
      ) : team ? (
        <div className="max-w-md mx-auto">
          <DigitalEntryPass team={team} />
        </div>
      ) : (
        <div className="max-w-md mx-auto bg-white border border-rose-200 p-8 rounded text-center">
          <ShieldAlert className="h-10 w-10 text-rose-500 mx-auto mb-3" />
          <h2 className="text-base font-bold text-slate-800">Pass Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            No active Conclave entry pass was found matching token: <span className="font-mono font-semibold">{token}</span>
          </p>
          <div className="mt-4">
            <Link
              href="/events/concept-fusion-2026"
              className="inline-block px-4 py-2 bg-[#1D3461] text-white text-xs font-semibold rounded"
            >
              Register Team
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
