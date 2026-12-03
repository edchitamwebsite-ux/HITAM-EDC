'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle2, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';

export function VentureLifecycleStepper() {
  const [activeStep, setActiveStep] = React.useState(0);
  const [siteContent, setSiteContent] = React.useState<SiteContent | null>(null);

  React.useEffect(() => {
    setSiteContent(getSiteContent());
    const handleUpdate = () => setSiteContent(getSiteContent());
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, []);

  const steps = siteContent?.homepage?.methodology?.steps || DEFAULT_SITE_CONTENT.homepage.methodology.steps;
  const current = steps[Math.min(activeStep, steps.length - 1)] || steps[0];

  const handleCta = (action: string) => {
    if (action === 'pitch' && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_pitch_modal'));
    }
  };

  return (
    <div className="w-full">
      {/* 4-Tab Step-Ledger */}
      <div className="grid grid-cols-2 md:grid-cols-4 border-b border-white/10">
        {steps.map((step, idx) => {
          const isActive = idx === activeStep;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveStep(idx)}
              className={`text-left p-4 border-b-2 transition-all relative cursor-pointer ${
                isActive
                  ? 'border-emerald-400 bg-white/[0.05]'
                  : 'border-transparent hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`text-[10px] font-mono font-semibold ${
                    isActive ? 'text-emerald-400' : 'text-[#7F939C]'
                  }`}
                >
                  Phase {step.id}
                </span>
                <span className="text-[10px] font-mono text-[#7F939C]">{step.timeline}</span>
              </div>
              <div
                className={`text-xs font-semibold font-heading truncate ${
                  isActive ? 'text-[#F3F6F7]' : 'text-[#B4C3CA]'
                }`}
              >
                {step.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* 2-Column Content Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
        {/* Left Column Narrative */}
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase text-emerald-400 font-semibold">
              Phase {current.id} Focus
            </span>
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F3F6F7] font-heading">
              {current.headline}
            </h3>
          </div>

          <p className="text-xs sm:text-sm text-[#9CB0B8] leading-relaxed">{current.narrative}</p>

          <div className="pt-2 space-y-2">
            <span className="text-[11px] font-mono uppercase text-[#7F939C] font-semibold block">
              Tangible Milestones:
            </span>
            <ul className="space-y-2 text-xs text-[#E4ECEF]">
              {current.milestones.map((milestone, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{milestone}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column Infrastructure Panel */}
        <div className="lg:col-span-5 p-6 rounded-xl bg-[#070D10] border border-white/10 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="text-[11px] font-mono uppercase text-[#7F939C] font-semibold block">
              Allocated Campus Infrastructure:
            </span>
            <div className="p-3.5 rounded-xl border border-white/10 bg-[#0C1519] text-xs font-medium text-[#F3F6F7] flex items-start gap-2.5">
              <Building2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{current.infrastructure}</span>
            </div>
            <p className="text-[11px] text-[#7F939C] leading-relaxed">
              Fully supervised by HITAM faculty coordinators, technical lab assistants, and visiting industry venture leads.
            </p>
          </div>

          <div className="pt-4 border-t border-white/10">
            {current.ctaAction === 'pitch' ? (
              <Button
                variant="white-primary"
                size="sm"
                onClick={() => handleCta('pitch')}
                className="w-full text-xs gap-1.5"
              >
                {current.ctaText} →
              </Button>
            ) : (
              <Link
                href={current.ctaAction === 'startups' ? '/startups' : '/about'}
                className="w-full inline-flex items-center justify-center font-semibold rounded-full bg-white hover:bg-white/90 text-[#0B0F12] shadow-sm text-xs py-2.5 px-4 gap-1.5 transition-colors"
              >
                {current.ctaText} →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
