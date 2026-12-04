'use client';

import * as React from 'react';
import { Button } from '@/components/ui/Button';
import { Sparkles } from 'lucide-react';
import { VentureShowcaseGrid } from '@/components/startups/VentureShowcaseGrid';
import { getSiteContent, SiteContent, DEFAULT_SITE_CONTENT } from '@/lib/site-content';
import { PageHeader } from '@/components/ui/PageHeader';
import { MagneticButton } from '@/components/motion/MotionPrimitives';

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
    <div className="bg-[#F5F2E9] text-[#15191A] min-h-screen pb-16">
      <PageHeader
        eyebrow={sp.eyebrow}
        title={sp.title}
        description={sp.description}
        actions={
          <MagneticButton>
            <Button
              variant="white-primary"
              size="md"
              onClick={handleOpenPitchModal}
              className="text-xs gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#65A88A]" />
              {sp.buttonText || 'Pitch Your Venture'}
            </Button>
          </MagneticButton>
        }
      />

      {/* Directory Content on Warm Ivory (#F5F2E9) */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#15191A]/10 pb-3 text-xs font-mono text-[#424B4D]">
            <span>Showing Active Incubated Cohorts (I–IV)</span>
            <span className="text-[#102F35] font-semibold">100% Student-Led IP</span>
          </div>

          <VentureShowcaseGrid />
        </div>
      </section>
    </div>
  );
}
