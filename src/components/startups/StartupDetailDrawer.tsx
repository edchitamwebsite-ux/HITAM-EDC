'use client';

import * as React from 'react';
import { X, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { sanitizeExternalUrl } from '@/lib/utils';

export function StartupDetailDrawer() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [startup, setStartup] = React.useState<any | null>(null);

  React.useEffect(() => {
    const handleOpen = (e: any) => {
      if (e.detail?.startup) {
        setStartup(e.detail.startup);
        setIsOpen(true);
      }
    };
    window.addEventListener('open_startup_drawer', handleOpen);
    return () => window.removeEventListener('open_startup_drawer', handleOpen);
  }, []);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen || !startup) return null;

  const cohort = startup.incubation_cohort || startup.cohort || 'HITAM Incubator';
  const sector = startup.sector || 'Technology';
  const founders = startup.founders || startup.founder_names || 'HITAM Student Founders';
  const summary =
    startup.summary ||
    startup.description ||
    'Incubated campus venture developing applied engineering solutions.';
  const traction = startup.traction_metric || startup.traction || 'Verified Student Venture';
  const techStack: string[] = Array.isArray(startup.techStack)
    ? startup.techStack
    : Array.isArray(startup.skills_needed)
      ? startup.skills_needed
      : [];
  const openRoles: string[] = Array.isArray(startup.openRoles)
    ? startup.openRoles
    : Array.isArray(startup.roles_open)
      ? startup.roles_open
      : [];
  const stage = startup.stage || startup.funding_stage || 'Prototype';

  const safeWebsiteUrl = sanitizeExternalUrl(startup.website_url);
  const safeGithubUrl = sanitizeExternalUrl(startup.github_url);
  const safeDeckUrl = sanitizeExternalUrl(startup.deck_url);

  const handleApplyRole = (roleTitle: string) => {
    setIsOpen(false);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('open_role_apply_modal', {
        detail: {
          roleTitle,
          startupName: startup.name,
        }
      }));
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${startup.name || 'Startup'} details`}
      className="fixed inset-0 z-50 overflow-hidden bg-[#1D3461]/40 backdrop-blur-xs"
      onClick={() => setIsOpen(false)}
    >
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10" onClick={(e) => e.stopPropagation()}>
        <div className="w-screen max-w-md bg-white border-l border-[#E2E8F0] shadow-xl flex flex-col justify-between">
          
          {/* Header */}
          <div>
            <div className="px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#174581] text-white">
                  {cohort}
                </span>
                <span className="text-xs font-mono text-slate-500">
                  {sector}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close drawer"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-140px)]">
              <div>
                <h3 className="text-xl font-bold text-[#1D3461] font-heading">
                  {startup.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Founders: {founders}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed mt-2.5">
                  {summary}
                </p>
              </div>

              {(safeWebsiteUrl || safeGithubUrl || safeDeckUrl) && (
                <div className="flex flex-wrap gap-2">
                  {safeWebsiteUrl && (
                    <a
                      href={safeWebsiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#437BC1] text-xs font-medium text-[#1D3461] transition-colors"
                    >
                      Website <ExternalLink className="h-3 w-3 text-[#437BC1]" />
                    </a>
                  )}
                  {safeGithubUrl && (
                    <a
                      href={safeGithubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#437BC1] text-xs font-medium text-[#1D3461] transition-colors"
                    >
                      Repository <ExternalLink className="h-3 w-3 text-[#437BC1]" />
                    </a>
                  )}
                  {safeDeckUrl && (
                    <a
                      href={safeDeckUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#437BC1] text-xs font-medium text-[#1D3461] transition-colors"
                    >
                      Pitch Deck <ExternalLink className="h-3 w-3 text-[#437BC1]" />
                    </a>
                  )}
                </div>
              )}

              {/* Traction Box */}
              <div className="p-3.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <span className="text-[10px] font-mono uppercase text-[#5A83B5] font-bold block">
                  Verified Campus Traction
                </span>
                <span className="text-xs font-mono font-bold text-[#1D3461] block">
                  {traction}
                </span>
              </div>

              {/* Engineering Tech Stack */}
              {techStack.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-mono uppercase text-slate-400 font-bold block">
                    Engineering Stack & BOM:
                  </span>
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                    {techStack.map((tech: string, i: number) => (
                      <span key={i} className="px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-slate-700">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Open Roles */}
              <div className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
                <span className="text-[11px] font-mono uppercase text-slate-400 font-bold block">
                  Open Student Roles:
                </span>
                {openRoles.length > 0 ? (
                  <div className="space-y-2">
                    {openRoles.map((role: string, idx: number) => (
                      <div key={idx} className="p-3 rounded-md border border-[#E2E8F0] bg-white flex items-center justify-between text-xs">
                        <div>
                          <strong className="text-[#1D3461] block">{role}</strong>
                          <span className="text-[10px] text-slate-500 font-mono">HITAM Student Cohort</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApplyRole(role)}
                          className="text-[11px] font-mono font-bold text-[#437BC1] hover:underline cursor-pointer"
                        >
                          Apply →
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    No open student positions listed right now. Reach out via the team or opportunities directory.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Footer Action */}
          <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500">
              Stage: {stage}
            </span>
            <Button
              variant="outline-light"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="text-xs"
            >
              Close Drawer
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
}
