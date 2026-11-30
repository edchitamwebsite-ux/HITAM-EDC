'use client';

import * as React from 'react';
import { X, CheckCircle2, AlertCircle, QrCode, Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getSystemControls, createEventTeam, EventTeam } from '@/lib/data-store';

export function EventRegisterModal() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [teamName, setTeamName] = React.useState('');
  const [leadName, setLeadName] = React.useState('');
  const [leadEmail, setLeadEmail] = React.useState('');
  const [department, setDepartment] = React.useState('CSE');
  const [track, setTrack] = React.useState<EventTeam['track']>('AI/ML & Edge Computing');
  
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [confirmedPass, setConfirmedPass] = React.useState<any | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const controls = typeof window !== 'undefined' ? getSystemControls() : null;

  React.useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      setConfirmedPass(null);
      setError(null);
    };
    window.addEventListener('open_event_register_modal', handleOpen);
    return () => window.removeEventListener('open_event_register_modal', handleOpen);
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (controls?.registrationFreeze) {
      setError('Registrations are currently frozen by administration for quota balancing.');
      return;
    }

    if (!leadName || !leadEmail) {
      setError('Please provide lead name and email.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const regCode = `HITAM-CF26-${Math.floor(1000 + Math.random() * 9000)}`;
      const pass = {
        reg_code: regCode,
        event_id: 'concept-fusion-2026',
        event_title: 'Concept Fusion 2026: Flagship Innovation Conclave',
        team_name: teamName || `${leadName}'s Squad`,
        lead_name: leadName,
        lead_email: leadEmail,
        department,
        track,
        status: 'Confirmed',
        timestamp: new Date().toISOString(),
      };

      // Direct Supabase insertion via createEventTeam
      createEventTeam({
        eventId: 'concept-fusion-2026',
        eventName: 'Concept Fusion 2026: Flagship Innovation Conclave',
        teamName: pass.team_name,
        track,
        leadName,
        leadEmail,
        leadRollNo: leadEmail.split('@')[0].toUpperCase(),
      });

      // Local storage synchronization
      let myRegs: any[] = [];
      try {
        myRegs = JSON.parse(localStorage.getItem('edc_my_registrations') || '[]');
      } catch {}
      myRegs.unshift(pass);
      localStorage.setItem('edc_my_registrations', JSON.stringify(myRegs));

      setConfirmedPass(pass);
    } catch {
      setError('Registration could not be completed.');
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
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div>
            <h3 className="text-base font-bold text-[#1D3461] font-heading">
              Concept Fusion 2026 Registration
            </h3>
            <p className="text-[11px] text-slate-500 font-mono">
              Official Innovation Conclave · HITAM Campus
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

        {/* Content */}
        <div className="p-6">
          {confirmedPass ? (
            <div className="space-y-4">
              <div className="p-4 rounded border border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                  <span className="text-[10px] font-mono uppercase text-[#5A83B5] font-bold">
                    Official Digital Entry Pass
                  </span>
                  <span className="text-[11px] font-mono font-bold text-[#174581]">
                    {confirmedPass.reg_code}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Lead Attendee:</span>
                    <strong className="text-[#1D3461]">{confirmedPass.lead_name}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Team Name:</span>
                    <strong className="text-[#1D3461]">{confirmedPass.team_name}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Department:</span>
                    <span className="text-slate-700">{confirmedPass.department}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Status:</span>
                    <span className="text-[#174581] font-semibold">✓ Confirmed</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>Venue: HITAM Campus Arena</span>
                  <span>March 18, 2026</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <Button
                  variant="outline-light"
                  size="sm"
                  onClick={() => window.print()}
                  className="text-xs gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Pass
                </Button>
                <Button
                  variant="steel-primary"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="text-xs"
                >
                  Close & View Dashboard
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              {error && (
                <div className="p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                  Team Name (or Individual Founder) *
                </label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. NextGen Innovators"
                  className="w-full px-3 py-2 rounded border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:ring-1 focus:ring-[#437BC1]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Lead Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-3 py-2 rounded border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:ring-1 focus:ring-[#437BC1]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    College / Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="rollno@hitam.org"
                    className="w-full px-3 py-2 rounded border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:ring-1 focus:ring-[#437BC1]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:ring-1 focus:ring-[#437BC1] bg-white"
                  >
                    <option value="CSE">Computer Science (CSE)</option>
                    <option value="ECE">Electronics (ECE)</option>
                    <option value="MECH">Mechanical Engg (MECH)</option>
                    <option value="EEE">Electrical Engg (EEE)</option>
                    <option value="CSBS">CS & Business Systems</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1D3461] mb-1">
                    Pitch Track
                  </label>
                  <select
                    value={track}
                    onChange={(e) => setTrack(e.target.value as EventTeam['track'])}
                    className="w-full px-3 py-2 rounded border border-[#E2E8F0] text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:ring-1 focus:ring-[#437BC1] bg-white"
                  >
                    <option value="AI/ML & Edge Computing">AI/ML & Edge Computing</option>
                    <option value="CleanTech & EV Mobility">CleanTech & EV Mobility</option>
                    <option value="Smart Cities & IoT">Smart Cities & IoT</option>
                    <option value="HealthTech & MedDev">HealthTech & MedDev</option>
                    <option value="Agritech">Agritech & Robotics</option>
                    <option value="Open Innovation">Open Innovation</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-500">
                  Registration Fee: Free (Student Access)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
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
                    Confirm Registration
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
