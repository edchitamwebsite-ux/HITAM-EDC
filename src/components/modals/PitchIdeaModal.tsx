'use client';

import * as React from 'react';
import { X, Sparkles, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { savePitch, getSystemControls } from '@/lib/data-store';

export function PitchIdeaModal() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [problem, setProblem] = React.useState('');
  const [solution, setSolution] = React.useState('');
  const [sector, setSector] = React.useState('AgriTech');
  const [founderEmail, setFounderEmail] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const controls = typeof window !== 'undefined' ? getSystemControls() : null;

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
          }
        } catch {}
      }
    };
    window.addEventListener('open_pitch_modal', handleOpen);
    return () => window.removeEventListener('open_pitch_modal', handleOpen);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!controls?.pitchIntakeActive) {
      setError('Student pitch intake is temporarily closed by administration for milestone audits.');
      return;
    }

    if (!title || !problem || !solution || !founderEmail) {
      setError('Please complete all required fields.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        name: title.trim(),
        tagline: problem.trim().slice(0, 100),
        problem: problem.trim(),
        solution: solution.trim(),
        sector,
        stage: 'Ideation',
        lead_email: founderEmail.trim(),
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
        setError(apiData?.error || 'Could not save venture pitch. Please verify your inputs (problem & solution min 10 chars).');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D3461]/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="w-full max-w-lg bg-white rounded-md border border-[#E2E8F0] shadow-xl overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div>
            <h3 className="text-base font-bold text-[#1D3461] font-heading">
              Confidential Idea Intake
            </h3>
            <p className="text-[11px] text-slate-500 font-mono">
              EDC Catalyst Incubation Cohort V · HITAM
            </p>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200/50"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {isSuccess ? (
            <div className="text-center py-6 space-y-3">
              <div className="h-10 w-10 rounded-full bg-[#5A83B5]/15 text-[#174581] flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h4 className="text-base font-bold text-[#1D3461] font-heading">
                Proposal Received
              </h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                Your submission is assigned to the Catalyst Technical Steering Committee. We respect your IP under the EDC Confidentiality Charter.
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
                <div className="p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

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
                  className="w-full px-3 py-2 rounded border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:ring-1 focus:ring-[#437BC1]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Sector Track
                  </label>
                  <select
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:ring-1 focus:ring-[#437BC1] bg-white"
                  >
                    <option value="AgriTech">AgriTech & Rural Hardware</option>
                    <option value="CleanTech">CleanTech & Energy</option>
                    <option value="AI/SaaS">Enterprise AI & Edge ML</option>
                    <option value="HealthTech">HealthTech & Biomedical</option>
                    <option value="Robotics">Robotics & Embedded Systems</option>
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
                    className="w-full px-3 py-2 rounded border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:ring-1 focus:ring-[#437BC1]"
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
                  placeholder="What regional or industrial bottleneck are you targeting?"
                  className="w-full px-3 py-2 rounded border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:ring-1 focus:ring-[#437BC1]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                  Proposed Engineering Solution *
                </label>
                <textarea
                  rows={2}
                  required
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                  placeholder="Outline your hardware/software architecture or prototype stage."
                  className="w-full px-3 py-2 rounded border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:ring-1 focus:ring-[#437BC1]"
                />
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-[#E2E8F0]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#5A83B5]" />
                  Protected by EDC Charter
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
