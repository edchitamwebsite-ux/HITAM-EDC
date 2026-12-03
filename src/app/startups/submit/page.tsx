'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { savePitch } from '@/lib/data-store';
import { STARTUP_SECTORS, STARTUP_STAGES } from '@/lib/constants';
import { Sparkles, ArrowLeft, AlertCircle, ShieldCheck, Check } from 'lucide-react';
import { KineticHeading, MaskedReveal, MagneticButton } from '@/components/motion/MotionPrimitives';

export default function SubmitStartupIdeaPage() {
  const [name, setName] = React.useState('');
  const [tagline, setTagline] = React.useState('');
  const [problem, setProblem] = React.useState('');
  const [solution, setSolution] = React.useState('');
  const [targetAudience, setTargetAudience] = React.useState('');
  const [sector, setSector] = React.useState('AgriTech');
  const [stage, setStage] = React.useState('Ideation');
  const [founderNames, setFounderNames] = React.useState('');
  const [skillsNeeded, setSkillsNeeded] = React.useState('');
  const [deckUrl, setDeckUrl] = React.useState('');

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name || !tagline || !problem || !solution) {
      setError('Please fill in all required problem and solution fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      const currentUserStr = typeof window !== 'undefined' ? localStorage.getItem('edc_current_user') : null;
      let leadEmail = 'student@hitam.org';
      if (currentUserStr) {
        try {
          const u = JSON.parse(currentUserStr);
          if (u.email) leadEmail = u.email;
        } catch {}
      }

      const payload = {
        name: name.trim(),
        tagline: tagline.trim(),
        problem: problem.trim(),
        solution: solution.trim(),
        target_audience: targetAudience || 'General Market',
        sector,
        stage,
        lead_email: leadEmail,
        founder_names: founderNames.split(',').map((s) => s.trim()).filter(Boolean),
        skills_needed: skillsNeeded.split(',').map((s) => s.trim()).filter(Boolean),
        deck_url: deckUrl.trim(),
        status: 'Under_Review' as const,
      };

      const res = await fetch('/api/startups/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const apiData = await res.json().catch(() => null);
      if (!res.ok || !apiData?.success) {
        setError(apiData?.error || 'Submission failed validation or server check. Ensure problem & solution are at least 10 characters.');
        return;
      }

      const savedRecord = {
        id: apiData.id || apiData.data?.id,
        ...payload,
        ...(apiData.data || {}),
        created_at: apiData.data?.created_at || new Date().toISOString(),
      };

      savePitch(savedRecord);

      let existing: any[] = [];
      try {
        existing = JSON.parse(localStorage.getItem('edc_my_startups') || '[]');
      } catch {}
      existing.unshift(savedRecord);
      localStorage.setItem('edc_my_startups', JSON.stringify(existing));

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F2E9] text-[#15191A] min-h-screen pb-16">
      <section className="bg-[#102F35] text-white border-b border-white/10 py-10 sm:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            href="/startups"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#65A88A] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Startup Hub
          </Link>

          <div className="space-y-1.5">
            <span className="text-[11px] font-mono uppercase text-[#65A88A] font-semibold tracking-wider block">
              Catalyst Venture Foundry
            </span>
            <KineticHeading as="h1" immediate className="text-2xl sm:text-3xl font-semibold text-white tracking-tight font-heading">
              Submit Your Startup Idea
            </KineticHeading>
            <p className="text-sm text-[#F5F2E9]/80 leading-relaxed max-w-2xl">
              Submit your venture blueprint for faculty evaluation, makerspace bay allocation, and seed grant mentorship.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <MaskedReveal immediate>
            <Card className="border-[#15191A]/10 bg-white rounded-2xl p-6 sm:p-8 shadow-card">
              {success ? (
                <div className="text-center py-10 space-y-5">
                  <div className="inline-flex p-4 rounded-full bg-[#65A88A]/15 border border-[#65A88A]/40 text-[#102F35]">
                    <Check className="h-10 w-10" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-[#15191A] font-heading">Idea Blueprint Submitted</h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#424B4D] max-w-md mx-auto leading-relaxed">
                      Your venture <strong className="text-[#15191A]">{name}</strong> has been logged into the EDC Innovation Registry. The faculty incubation panel will review your application for the upcoming Catalyst Cohort.
                    </p>
                  </div>

                  <div className="pt-4 flex justify-center gap-3">
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#15191A] text-white hover:bg-[#102F35] text-xs font-semibold transition-colors"
                    >
                      View in My Portal
                    </Link>
                    <Link
                      href="/startups"
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-[#15191A]/20 text-[#15191A] hover:bg-[#F5F2E9] text-xs font-semibold transition-colors"
                    >
                      Browse Startups
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-800 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="space-y-4">
                    <h3 className="text-[11px] font-mono font-semibold text-[#65A88A] uppercase tracking-wider">
                      1. Venture Identity
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-[#15191A] block mb-1">
                          Startup / Project Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. NextGen Autonomous Robotics"
                          className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-[#15191A] block mb-1">
                          Primary Sector *
                        </label>
                        <select
                          value={sector}
                          onChange={(e) => setSector(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                        >
                          {STARTUP_SECTORS.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#15191A] block mb-1">Elevator Tagline *</label>
                      <input
                        type="text"
                        required
                        value={tagline}
                        onChange={(e) => setTagline(e.target.value)}
                        placeholder="One concise sentence explaining what you build"
                        className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-4 pt-5 border-t border-[#15191A]/10">
                    <h3 className="text-[11px] font-mono font-semibold text-[#65A88A] uppercase tracking-wider">
                      2. Problem &amp; Solution Blueprint
                    </h3>

                    <div>
                      <label className="text-xs font-medium text-[#15191A] block mb-1">
                        What is the specific problem you are solving? *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={problem}
                        onChange={(e) => setProblem(e.target.value)}
                        placeholder="Detail who faces this problem and why existing alternatives fall short..."
                        className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#15191A] block mb-1">
                        Proposed Solution &amp; Architecture *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={solution}
                        onChange={(e) => setSolution(e.target.value)}
                        placeholder="Describe your product, prototype, software stack, or hardware design..."
                        className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-[#15191A] block mb-1">
                          Target Market / Audience
                        </label>
                        <input
                          type="text"
                          value={targetAudience}
                          onChange={(e) => setTargetAudience(e.target.value)}
                          placeholder="e.g. Agritech co-ops, clinics, campus teams"
                          className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-[#15191A] block mb-1">
                          Current Development Stage
                        </label>
                        <select
                          value={stage}
                          onChange={(e) => setStage(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                        >
                          {STARTUP_STAGES.map((st) => (
                            <option key={st.value} value={st.value}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 pt-5 border-t border-[#15191A]/10">
                    <h3 className="text-[11px] font-mono font-semibold text-[#65A88A] uppercase tracking-wider">
                      3. Team &amp; Collaboration
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-[#15191A] block mb-1">
                          Founders / Team Members (comma separated)
                        </label>
                        <input
                          type="text"
                          value={founderNames}
                          onChange={(e) => setFounderNames(e.target.value)}
                          placeholder="e.g. Lead Founder (CSE), Co-Lead (ECE)"
                          className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-[#15191A] block mb-1">
                          Skills You Want to Recruit on Campus
                        </label>
                        <input
                          type="text"
                          value={skillsNeeded}
                          onChange={(e) => setSkillsNeeded(e.target.value)}
                          placeholder="e.g. Flutter, Embedded C, UI/UX, Operations"
                          className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#15191A] block mb-1">
                        Pitch Deck / CAD / Demo Link (Optional)
                      </label>
                      <input
                        type="url"
                        value={deckUrl}
                        onChange={(e) => setDeckUrl(e.target.value)}
                        placeholder="https://drive.google.com/file/..."
                        className="w-full px-3.5 py-2.5 bg-[#F5F2E9]/70 border border-[#15191A]/15 rounded-xl text-xs text-[#15191A] placeholder:text-[#424B4D]/60 focus:outline-none focus:border-[#65A88A] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  <div className="pt-5 border-t border-[#15191A]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="text-[11px] font-mono text-[#424B4D] flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-[#65A88A]" />
                      Protected under EDC Student IP Charter
                    </span>

                    <div className="flex gap-3 w-full sm:w-auto justify-end">
                      <Link
                        href="/startups"
                        className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-[#15191A]/15 text-[#15191A] hover:bg-[#F5F2E9] text-xs font-medium transition-colors"
                      >
                        Cancel
                      </Link>
                      <MagneticButton>
                        <Button type="submit" variant="primary" size="md" isLoading={isSubmitting} className="text-xs px-6 gap-1.5">
                          <Sparkles className="h-4 w-4 text-[#65A88A]" />
                          Submit Idea for Evaluation
                        </Button>
                      </MagneticButton>
                    </div>
                  </div>
                </form>
              )}
            </Card>
          </MaskedReveal>
        </div>
      </section>
    </div>
  );
}
