'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Search, Sparkles, ArrowRight, ExternalLink } from 'lucide-react';
import { VentureShowcaseGrid } from '@/components/startups/VentureShowcaseGrid';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { PageHeader } from '@/components/ui/PageHeader';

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
    <div className="bg-white text-slate-700 min-h-screen pb-16">
      <PageHeader
        eyebrow={sp.eyebrow}
        title={sp.title}
        description={sp.description}
        actions={
          <Button
            variant="steel-primary"
            size="md"
            onClick={handleOpenPitchModal}
            className="text-xs font-bold gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {sp.buttonText || 'Pitch Your Venture'}
          </Button>
        }
      />

      {/* Directory Content */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3 text-xs font-mono text-slate-500">
            <span>Showing Active Incubated Cohorts (I–IV)</span>
            <span className="text-[#174581] font-bold">100% Student-Led IP</span>
          </div>

          <VentureShowcaseGrid />
        </div>
      </section>
    </div>
  );
}
