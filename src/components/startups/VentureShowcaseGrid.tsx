'use client';

import * as React from 'react';
import { ArrowRight } from 'lucide-react';
import { getStartups } from '@/lib/data-store';
import { Startup } from '@/types';
import { ProtectedImage } from '@/components/security/ProtectedImage';

export function VentureShowcaseGrid() {
  const [startups, setStartups] = React.useState<Startup[]>([]);

  const loadData = React.useCallback(() => {
    setStartups(getStartups());
  }, []);

  React.useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, [loadData]);

  const handleOpenDrawer = (startup: any) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('open_startup_drawer', {
          detail: { startup },
        })
      );
    }
  };

  if (startups.length === 0) {
    return (
      <div className="col-span-full border border-dashed border-white/15 rounded-2xl p-10 text-center bg-[#0C1519]">
        <div className="max-w-md mx-auto space-y-3">
          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold block">
            Catalyst Cohorts Status
          </span>
          <h3 className="text-base font-semibold text-[#F3F6F7] font-heading">
            No Incubated Ventures Published Yet
          </h3>
          <p className="text-xs text-[#9CB0B8] leading-relaxed">
            All student-founded startups, hardware patents, and spinouts will appear here as incubator cohorts graduate.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') window.dispatchEvent(new Event('open_pitch_modal'));
              }}
              className="text-xs font-semibold px-5 py-2.5 rounded-full bg-white hover:bg-white/90 text-[#0B0F12] transition-colors cursor-pointer"
            >
              Pitch an Idea →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {startups.map((venture) => {
        const foundersStr = Array.isArray(venture.founder_names)
          ? venture.founder_names.join(', ')
          : venture.founder_names || 'Student Founder Team';

        return (
          <article
            key={venture.id}
            className="rounded-2xl border border-white/10 bg-[#0C1519] p-5 flex flex-col justify-between hover:border-emerald-400/35 transition-all duration-300 hover:-translate-y-0.5 shadow-md"
          >
            {/* Top Metadata */}
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5 mb-3">
                <span className="text-[10px] font-mono font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                  [{venture.incubation_cohort || 'Catalyst Cohort'} ·{' '}
                  {venture.stage ? venture.stage.replace(/_/g, ' ') : 'Early Traction'}]
                </span>
                <span className="text-[11px] font-mono text-[#7F939C]">
                  {venture.sector ? venture.sector.replace(/_/g, ' ') : 'DeepTech'}
                </span>
              </div>

              <div className="flex items-start gap-3">
                {venture.logo_url && (
                  <div className="h-11 w-11 rounded-xl border border-white/10 bg-[#070D10] shrink-0 overflow-hidden">
                    <ProtectedImage
                      src={venture.logo_url}
                      alt={venture.name}
                      objectFit="contain"
                      aspectRatioClass="w-11 h-11"
                      showWatermark={false}
                      enableAntiCapture={true}
                    />
                  </div>
                )}
                <div className="space-y-1 min-w-0">
                  <h3 className="text-base font-semibold text-[#F3F6F7] font-heading tracking-tight">
                    {venture.name}
                  </h3>
                  <p className="text-[11px] text-[#7F939C]">Founders: {foundersStr}</p>
                </div>
              </div>
              <p className="text-xs text-[#9CB0B8] leading-relaxed pt-2">
                {venture.tagline || venture.description}
              </p>
            </div>

            {/* Bottom Traction & Drawer Trigger */}
            <div className="mt-4 pt-3 border-t border-white/10 space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#070D10] border border-white/[0.08] text-[11px] font-mono text-emerald-300 font-medium truncate">
                {venture.traction_metric || 'HITAM Incubated Venture'}
              </div>

              <button
                type="button"
                onClick={() =>
                  handleOpenDrawer({
                    ...venture,
                    founders: foundersStr,
                    summary: venture.description || venture.tagline,
                    traction: venture.traction_metric,
                    techStack: venture.skills_needed || ['Edge IoT', 'Next.js', 'Firmware C++'],
                    openRoles: ['Technical Co-Founder', 'Firmware Engineer'],
                  })
                }
                className="group w-full flex items-center justify-between text-xs font-semibold text-[#E4ECEF] hover:text-emerald-300 transition-colors py-1 cursor-pointer"
              >
                <span>View Stack &amp; Open Roles</span>
                <ArrowRight className="h-3.5 w-3.5 text-emerald-400 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
