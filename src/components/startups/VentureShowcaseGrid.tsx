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
      window.dispatchEvent(new CustomEvent('open_startup_drawer', {
        detail: { startup }
      }));
    }
  };

  if (startups.length === 0) {
    return (
      <div className="col-span-full border border-dashed border-[#E2E8F0] rounded-md p-10 text-center bg-[#F8FAFC]">
        <div className="max-w-md mx-auto space-y-3">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#437BC1] font-bold block">
            Catalyst Cohorts Status
          </span>
          <h3 className="text-base font-bold text-[#1D3461] font-heading">
            No Incubated Ventures Published Yet
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            All student-founded startups, hardware patents, and spinouts will appear here as incubator cohorts graduate.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={() => {
                if (typeof window !== 'undefined') window.dispatchEvent(new Event('open_pitch_modal'));
              }}
              className="text-xs font-semibold px-4 py-2 rounded bg-[#1D3461] hover:bg-[#174581] text-white transition-colors cursor-pointer"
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
            className="rounded-md border border-[#E2E8F0] bg-white p-5 flex flex-col justify-between hover:border-[#376996]/50 transition-colors shadow-xs"
          >
            {/* Top Metadata */}
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5 mb-3">
                <span className="text-[10px] font-mono font-bold text-[#174581] bg-[#174581]/10 px-2 py-0.5 rounded">
                  [{venture.incubation_cohort || 'Catalyst Cohort'} · {venture.stage ? venture.stage.replace(/_/g, ' ') : 'Early Traction'}]
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  {venture.sector ? venture.sector.replace(/_/g, ' ') : 'DeepTech'}
                </span>
              </div>

              <div className="flex items-start gap-3">
                {venture.logo_url && (
                  <div className="h-11 w-11 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] shrink-0 overflow-hidden">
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
                  <h4 className="text-base font-bold text-[#1D3461] font-heading tracking-tight">
                    {venture.name}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Founders: {foundersStr}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pt-1.5">
                {venture.tagline || venture.description}
              </p>
            </div>

            {/* Bottom Traction & Drawer Trigger */}
            <div className="mt-4 pt-3 border-t border-[#E2E8F0] space-y-2.5">
              <div className="p-2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-mono text-[#1D3461] font-semibold truncate">
                {venture.traction_metric || 'HITAM Incubated Venture'}
              </div>

              <button
                type="button"
                onClick={() => handleOpenDrawer({
                  ...venture,
                  founders: foundersStr,
                  summary: venture.description || venture.tagline,
                  traction: venture.traction_metric,
                  techStack: venture.skills_needed || ['Edge IoT', 'Next.js', 'Firmware C++'],
                  openRoles: ['Technical Co-Founder', 'Firmware Engineer']
                })}
                className="w-full flex items-center justify-between text-xs font-semibold text-[#437BC1] hover:text-[#174581] transition-colors py-1 cursor-pointer"
              >
                <span>View Stack & Open Roles</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
