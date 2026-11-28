'use client';

import * as React from 'react';
import { X, ExternalLink, Cpu, Users, Award, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';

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

  if (!isOpen || !startup) return null;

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
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#1D3461]/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white border-l border-[#E2E8F0] shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div>
            <div className="px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#174581] text-white">
                  {startup.cohort}
                </span>
                <span className="text-xs font-mono text-slate-500">
                  {startup.sector}
                </span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200/50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-160px)]">
              <div>
                <h3 className="text-xl font-bold text-[#1D3461] font-heading">
                  {startup.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Founders: {startup.founders}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed mt-2.5">
                  {startup.summary}
                </p>
              </div>

              {/* Traction Box */}
              <div className="p-3.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <span className="text-[10px] font-mono uppercase text-[#5A83B5] font-bold block">
                  Verified Campus Traction
                </span>
                <span className="text-xs font-mono font-bold text-[#1D3461] block">
                  {startup.traction}
                </span>
              </div>

              {/* Engineering Tech Stack */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono uppercase text-slate-400 font-bold block">
                  Engineering Stack & BOM:
                </span>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                  {startup.techStack?.map((tech: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-slate-700">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Open Roles */}
              <div className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
                <span className="text-[11px] font-mono uppercase text-slate-400 font-bold block">
                  Open Student Roles:
                </span>
                <div className="space-y-2">
                  {startup.openRoles?.map((role: string, idx: number) => (
                    <div key={idx} className="p-3 rounded border border-[#E2E8F0] bg-white flex items-center justify-between text-xs">
                      <div>
                        <strong className="text-[#1D3461] block">{role}</strong>
                        <span className="text-[10px] text-slate-500 font-mono">HITAM Student Cohort</span>
                      </div>
                      <button
                        onClick={() => handleApplyRole(role)}
                        className="text-[11px] font-mono font-bold text-[#437BC1] hover:underline cursor-pointer"
                      >
                        Apply →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Action */}
          <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500">
              Stage: {startup.stage}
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
