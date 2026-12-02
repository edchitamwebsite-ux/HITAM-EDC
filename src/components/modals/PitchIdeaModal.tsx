'use client';

import * as React from 'react';
import { X, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { savePitch, getSystemControls, SystemControls } from '@/lib/data-store';
import { STARTUP_SECTORS, STARTUP_STAGES } from '@/lib/constants';

export function PitchIdeaModal() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [tagline, setTagline] = React.useState('');
  const [problem, setProblem] = React.useState('');
  const [solution, setSolution] = React.useState('');
  const [sector, setSector] = React.useState('AgriTech');
  const [stage, setStage] = React.useState('Ideation');
  const [targetAudience, setTargetAudience] = React.useState('');
  const [founderNames, setFounderNames] = React.useState('');
  const [skillsNeeded, setSkillsNeeded] = React.useState('');
  const [deckUrl, setDeckUrl] = React.useState('');
  const [founderEmail, setFounderEmail] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [controls, setControls] = React.useState<SystemControls | null>(null);

  React.useEffect(() => {
    setControls(getSystemControls());
    const syncControls = () => setControls(getSystemControls());
    window.addEventListener('edc_store_updated', syncControls);
    return () => window.removeEventListener('edc_store_updated', syncControls);
  }, []);

  React.useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      setIsSuccess(false);
      setError(null);
      if (typeof window !== 'undefined') {
        try {
          const uStr = localStorage.getItem('edc_current_user');
          if (uStr) {
            const u = JSON.parse(uStr);
            if (u.email) setFounderEmail(u.email);
            if (u.fullName && !founderNames) setFounderNames(u.fullName);
          }
        } catch {}
      }
    };
    window.addEventListener('open_pitch_modal', handleOpen);
    return () => window.removeEventListener('open_pitch_modal', handleOpen);
  }, [founderNames]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!controls?.pitchIntakeActive) {
      setError('Student pitch intake is temporarily closed by administration for milestone audits.');
      return;
    }

    if (!title.trim() || !problem.trim() || !solution.trim() || !founderEmail.trim()) {
      setError('Please complete all required fields.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const cleanTagline = (tagline.trim() || problem.trim()).slice(0, 120);
      const payload = {
        name: title.trim(),
        tagline: cleanTagline,
        problem: problem.trim(),
        solution: solution.trim(),
        target_audience: targetAudience.trim() || 'General Market',
        sector,
        stage,
        lead_email: founderEmail.trim(),
        founder_names: founderNames.split(',').map((s) => s.trim()).filter(Boolean),
        skills_needed: skillsNeeded.split(',').map((s) => s.trim()).filter(Boolean),
        deck_url: deckUrl.trim(),
        funding_requested: 100000,
        status: 'Under_Review' as const,
      };

      const res = await fetch('/api/startups/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const apiData = await res.json().catch(() => null);
      if (!res.ok || !apiData?.success) {
        setError(apiData?.error || 'Could not save venture pitch. Ensure problem and solution are at least 10 characters.');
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

      setIsSuccess(true);
    } catch {
      setError('Failed to record idea. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D3461]/60 backdrop-blur-xs">
      <div
        className="w-full max-w-2xl bg-white rounded-md border border-[#E2E8F0] shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] shrink-0">
          <div>
            <h3 className="text-base font-bold text-[#1D3461] font-heading">
              Confidential Idea Intake
            </h3>
            <p className="text-[11px] text-slate-500 font-mono">
              EDC Catalyst Incubation Intake · HITAM Autonomous
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200/50"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto">
          {isSuccess ? (
            <div className="text-center py-6 space-y-3">
              <div className="h-10 w-10 rounded-full bg-[#5A83B5]/15 text-[#174581] flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h4 className="text-base font-bold text-[#1D3461] font-heading">
                Proposal Received
              </h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                Your submission is logged for faculty and steering committee evaluation under the EDC Student IP Charter.
              </p>
              <div className="pt-2">
                <Button
                  variant="steel-primary"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="text-xs"
                >
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-2.5 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Working Title / Venture Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Autonomous Robotic Rover"
                    className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    One-Line Tagline
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="Brief summary of what you are building"
                    className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Sector Track *
                  </label>
                  <select
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] bg-white"
                  >
                    {STARTUP_SECTORS.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Current Stage
                  </label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] bg-white"
                  >
                    {STARTUP_STAGES.map((st) => (
                      <option key={st.value} value={st.value}>{st.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Lead Founder Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={founderEmail}
                    onChange={(e) => setFounderEmail(e.target.value)}
                    placeholder="student@hitam.org"
                    className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                  Specific Problem Statement *
                </label>
                <textarea
                  rows={2}
                  required
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  placeholder="What problem are you solving and who experiences it?"
                  className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                  Proposed Solution & Architecture *
                </label>
                <textarea
                  rows={2}
                  required
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  placeholder="Describe your product, software/hardware stack, or prototype approach."
                  className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Team Members / Co-Founders
                  </label>
                  <input
                    type="text"
                    value={founderNames}
                    onChange={(e) => setFounderNames(e.target.value)}
                    placeholder="e.g. Member 1 (CSE), Member 2 (ECE)"
                    className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Skills Needed to Recruit
                  </label>
                  <input
                    type="text"
                    value={skillsNeeded}
                    onChange={(e) => setSkillsNeeded(e.target.value)}
                    placeholder="e.g. Embedded C, UI/UX, React"
                    className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Target Audience / Market
                  </label>
                  <input
                    type="text"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g. Students, Agri co-ops, clinics"
                    className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Pitch Deck / Demo Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={deckUrl}
                    onChange={(e) => setDeckUrl(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full px-3 py-2 rounded-md border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between text-[11px] text-slate-500 border-t border-[#E2E8F0]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#5A83B5]" />
                  Protected by EDC Student IP Charter
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-3 py-1.5 text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <Button
                    type="submit"
                    variant="steel-primary"
                    size="sm"
                    isLoading={isSubmitting}
                    className="text-xs"
                  >
                    Submit Proposal
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
