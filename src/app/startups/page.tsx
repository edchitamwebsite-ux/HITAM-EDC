'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Search, Sparkles, ArrowRight, ExternalLink } from 'lucide-react';
import { VentureShowcaseGrid } from '@/components/startups/VentureShowcaseGrid';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';

export default function StartupsPage() {
  const [siteContent, setSiteContent] = React.useState<SiteContent | null>(null);

  React.useEffect(() => {
    setSiteContent(getSiteContent());
    const handleUpdate = () => setSiteContent(getSiteContent());
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, []);

  const sp = siteContent?.startupsPage || DEFAULT_SITE_CONTENT.startupsPage;

  const handleOpenPitchModal = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open_pitch_modal'));
    }
  };

  return (
    <div className="bg-white text-slate-700 min-h-screen pb-20">
      
      {/* Header */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold tracking-wider">
                {sp.eyebrow}
              </span>
              <h1 className="text-3xl font-extrabold text-[#1D3461] tracking-tight font-heading">
                {sp.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {sp.description}
              </p>
            </div>

            <Button
              variant="steel-primary"
              size="md"
              onClick={handleOpenPitchModal}
              className="text-xs font-bold gap-1.5 shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {sp.buttonText || 'Pitch Your Venture'}
            </Button>
          </div>
        </div>
      </section>

      {/* Directory Content */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 text-xs font-mono text-slate-500">
            <span>Showing Active Incubated Cohorts (I–IV)</span>
            <span className="text-[#174581] font-bold">100% Student-Led IP</span>
          </div>

          <VentureShowcaseGrid />
        </div>
      </section>

    </div>
  );
}
