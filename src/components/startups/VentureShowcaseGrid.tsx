'use client';

import * as React from 'react';
import { ArrowRight } from 'lucide-react';
import { getStartups } from '@/lib/data-store';
import { Startup } from '@/types';
import { ProtectedImage } from '@/components/security/ProtectedImage';
import { TiltCard, MaskedReveal } from '@/components/motion/MotionPrimitives';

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
      <div className="col-span-full border border-dashed border-[#15191A]/20 rounded-2xl p-10 text-center bg-white">
        <div className="max-w-md mx-auto space-y-3">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#65A88A] font-bold block">
            Catalyst Cohorts Status
          </span>
          <h3 className="text-base font-semibold text-[#15191A] font-heading">
            No Incubated Ventures Published Yet
          </h3>
          <p className="text-xs text-[#424B4D] leading-relaxed">
            All student-founded startups, hardware patents, and spinouts will appear here as incubator cohorts graduate.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') window.dispatchEvent(new Event('open_pitch_modal'));
              }}
              className="text-xs font-semibold px-5 py-2.5 rounded-full bg-[#15191A] hover:bg-[#102F35] text-white transition-colors cursor-pointer"
            >
              Pitch an Idea →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {startups.map((venture, idx) => {
        const foundersStr = Array.isArray(venture.founder_names)
          ? venture.founder_names.join(', ')
          : venture.founder_names || 'Student Founder Team';

        return (
          <MaskedReveal key={venture.id} delay={0.07 * (idx % 4)}>
            <TiltCard className="h-full">
              <article className="h-full rounded-2xl border border-[#15191A]/10 bg-white p-6 flex flex-col justify-between hover:border-[#65A88A] transition-colors shadow-subtle">
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#15191A]/10 pb-3 mb-3.5">
                    <span className="text-[10px] font-mono font-semibold text-[#102F35] bg-[#65A88A]/15 border border-[#65A88A]/35 px-2.5 py-0.5 rounded-full">
                      [{venture.incubation_cohort || 'Catalyst Cohort'} ·{' '}
                      {venture.stage ? venture.stage.replace(/_/g, ' ') : 'Early Traction'}]
                    </span>
                    <span className="text-[11px] font-mono text-[#424B4D]">
                      {venture.sector ? venture.sector.replace(/_/g, ' ') : 'DeepTech'}
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    {venture.logo_url && (
                      <div className="h-11 w-11 rounded-xl border border-[#15191A]/10 bg-[#F5F2E9] shrink-0 overflow-hidden">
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
                      <h3 className="text-base font-semibold text-[#15191A] font-heading tracking-tight">
                        {venture.name}
                      </h3>
                      <p className="text-[11px] text-[#424B4D]">Founders: {foundersStr}</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#424B4D] leading-relaxed pt-2">
                    {venture.tagline || venture.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#15191A]/10 space-y-2.5">
                  <div className="p-2.5 rounded-xl bg-[#F5F2E9] border border-[#15191A]/10 text-[11px] font-mono text-[#102F35] font-semibold truncate">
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
                    className="group w-full flex items-center justify-between text-xs font-semibold text-[#15191A] hover:text-[#102F35] transition-colors py-1 cursor-pointer"
                  >
                    <span>View Stack &amp; Open Roles</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#65A88A] transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </article>
            </TiltCard>
          </MaskedReveal>
        );
      })}
    </div>
  );
}
