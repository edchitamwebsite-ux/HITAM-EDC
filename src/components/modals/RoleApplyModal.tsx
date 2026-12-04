'use client';

import * as React from 'react';
import Image from 'next/image';
import { X, CheckCircle2, AlertCircle, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function RoleApplyModal() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [roleTitle, setRoleTitle] = React.useState('Lead Embedded IoT Firmware Engineer');
  const [startupName, setStartupName] = React.useState('AgroSense AI');
  const [applicantName, setApplicantName] = React.useState('');
  const [applicantEmail, setApplicantEmail] = React.useState('');
  const [portfolioUrl, setPortfolioUrl] = React.useState('');
  const [note, setNote] = React.useState('');
  
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const handleOpen = (e: any) => {
      if (e.detail) {
        setRoleTitle(e.detail.roleTitle || 'Lead Technical Role');
        setStartupName(e.detail.startupName || 'HITAM Venture');
      }
      setIsOpen(true);
      setIsSuccess(false);
      setError(null);
    };
    window.addEventListener('open_role_apply_modal', handleOpen);
    return () => window.removeEventListener('open_role_apply_modal', handleOpen);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName || !applicantEmail) {
      setError('Please provide your name and email.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const application = {
        id: `app-${Date.now()}`,
        roleTitle,
        startupName,
        applicantName,
        applicantEmail,
        portfolioUrl,
        note,
        submittedAt: new Date().toISOString(),
      };

      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: applicantName.trim(),
          email: applicantEmail.trim(),
          subject: `Role Application: ${roleTitle} (${startupName})`,
          category: 'role_application',
          message: `Role: ${roleTitle}\nStartup: ${startupName}\nPortfolio/GitHub: ${portfolioUrl || 'Not provided'}\nPitch Note: ${note || 'Student applicant via EDC Opportunities'}`,
        }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error || 'Could not submit application. Check your name and email.');
        return;
      }

      let existing: any[] = [];
      try {
        existing = JSON.parse(localStorage.getItem('edc_collab_requests') || '[]');
      } catch {}
      existing.unshift(application);
      localStorage.setItem('edc_collab_requests', JSON.stringify(existing));

      setIsSuccess(true);
    } catch {
      setError('Failed to submit application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div
        className="w-full max-w-lg bg-[#102F35] rounded-2xl border border-white/15 shadow-2xl overflow-hidden text-white"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#091115]">
          <div className="flex items-center gap-3 min-w-0">
            <Image
              unoptimized
                src="/images/brand/edc-logo-white.png"
              alt="EDC HITAM Official Logo"
              width={92}
              height={43}
              className="h-7 w-auto object-contain shrink-0 hidden sm:block"
            />
            <div className="h-6 w-px bg-white/15 shrink-0 hidden sm:block" aria-hidden="true" />
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-[#F3F6F7] font-heading truncate">
                Apply for Co-Founder / Builder Role
              </h3>
              <p className="text-[11px] text-[#65A88A] font-mono truncate">
                {roleTitle} · {startupName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-full text-white/55 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {isSuccess ? (
            <div className="text-center py-6 space-y-3">
              <div className="h-10 w-10 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h4 className="text-base font-semibold text-[#F3F6F7] font-heading">
                Application Transmitted
              </h4>
              <p className="text-xs text-[#9CB0B8] max-w-sm mx-auto leading-relaxed">
                Your profile has been forwarded directly to {startupName}&apos;s founding team. You will hear back via your registered student email.
              </p>
              <div className="pt-2">
                <Button variant="white-primary" size="sm" onClick={() => setIsOpen(false)} className="text-xs">
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#E4ECEF] mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="e.g. Student Innovator"
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#070D10] text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#E4ECEF] mb-1">
                    Student Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    placeholder="rollno@hitam.org"
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#070D10] text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#E4ECEF] mb-1">
                  GitHub / LinkedIn / Portfolio Link
                </label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://github.com/yourhandle"
                  className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#070D10] text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#E4ECEF] mb-1">
                  Brief Technical Experience / Why You Want to Join
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Mention your relevant projects, firmware/software stacks, or previous hackathon work."
                  className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#070D10] text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-1.5 text-xs text-[#9CB0B8] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <Button type="submit" variant="white-primary" size="sm" isLoading={isSubmitting} className="text-xs">
                  Send Application
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
