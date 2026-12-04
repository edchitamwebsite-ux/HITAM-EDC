'use client';

import * as React from 'react';
import Image from 'next/image';
import { X, AlertCircle, Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getSystemControls, getEvents, getHeroConfig, EventTeam, SystemControls } from '@/lib/data-store';
import { computeEventLifecycle } from '@/lib/event-manager';

export function EventRegisterModal() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [teamName, setTeamName] = React.useState('');
  const [leadName, setLeadName] = React.useState('');
  const [leadEmail, setLeadEmail] = React.useState('');
  const [leadPhone, setLeadPhone] = React.useState('');
  const [department, setDepartment] = React.useState('CSE');
  const [track, setTrack] = React.useState<EventTeam['track']>('AI/ML & Edge Computing');

  const [activeEventMeta, setActiveEventMeta] = React.useState<{
    id: string;
    title: string;
    venue: string;
    dateLabel: string;
  }>({
    id: 'concept-fusion-2026',
    title: 'Concept Fusion 2026',
    venue: 'HITAM Green Campus',
    dateLabel: 'December 11–13, 2026',
  });

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [confirmedPass, setConfirmedPass] = React.useState<any | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [controls, setControls] = React.useState<SystemControls | null>(null);

  React.useEffect(() => {
    setControls(getSystemControls());
    const syncControls = () => setControls(getSystemControls());
    window.addEventListener('edc_store_updated', syncControls);
    return () => window.removeEventListener('edc_store_updated', syncControls);
  }, []);

  React.useEffect(() => {
    const handleOpen = (e: any) => {
      setControls(getSystemControls());
      const events = getEvents();
      const hero = getHeroConfig();
      const now = new Date();
      const openPublished = events.filter((ev) => {
        if (ev.publication_status !== 'Published' || ev.hide_from_public) return false;
        const lc = computeEventLifecycle(ev, now);
        return lc.can_register && lc.lifecycle_status !== 'Completed' && lc.lifecycle_status !== 'Cancelled';
      });
      const featured =
        openPublished.find((ev) => ev.show_on_homepage || ev.is_featured) ||
        openPublished[0] ||
        events.find((ev) => (ev.show_on_homepage || ev.is_featured) && ev.publication_status === 'Published') ||
        events.find((ev) => ev.publication_status === 'Published');

      const detailEvent = e?.detail?.event;
      const target = detailEvent || featured;
      if (target) {
        setActiveEventMeta({
          id: target.id || target.slug,
          title: target.title,
          venue: target.venue || 'HITAM Green Campus',
          dateLabel: target.start_time
            ? new Date(target.start_time).toLocaleDateString('en-IN', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : hero.conclaveDates,
        });
      } else {
        setActiveEventMeta({
          id: 'concept-fusion-2026',
          title: hero.conclaveTitle || 'Concept Fusion 2026',
          venue: 'HITAM Green Campus',
          dateLabel: hero.conclaveDates || 'December 11–13, 2026',
        });
      }

      try {
        const uStr = localStorage.getItem('edc_current_user');
        if (uStr) {
          const u = JSON.parse(uStr);
          if (u.fullName && !leadName) setLeadName(u.fullName);
          if (u.email && !leadEmail) setLeadEmail(u.email);
        }
      } catch {}

      setIsOpen(true);
      setConfirmedPass(null);
      setError(null);
    };
    window.addEventListener('open_event_register_modal', handleOpen);
    return () => window.removeEventListener('open_event_register_modal', handleOpen);
  }, [leadName, leadEmail]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (controls?.registrationFreeze) {
      setError('Registrations are currently frozen by administration for quota balancing.');
      return;
    }

    if (!leadName.trim() || !leadEmail.trim() || leadPhone.trim().length < 8) {
      setError('Please provide lead name, valid email, and contact phone number (min 8 digits).');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const effectiveTeamName = teamName.trim() || `${leadName.trim()}'s Squad`;
      const res = await fetch('/api/events/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: activeEventMeta.id,
          reg_type: 'team',
          team_name: effectiveTeamName,
          track,
          lead: {
            name: leadName.trim(),
            email: leadEmail.trim(),
            phone: leadPhone.trim(),
            college: 'HITAM',
            department,
            roll_no: leadEmail.trim().split('@')[0].toUpperCase(),
          },
          members: [],
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setError(data?.error || 'Registration could not be completed.');
        return;
      }

      const pass = {
        reg_code: data.invite_code,
        qr_token: data.qr_token,
        event_id: activeEventMeta.id,
        event_title: activeEventMeta.title,
        team_name: data.team?.teamName || effectiveTeamName,
        lead_name: leadName.trim(),
        lead_email: leadEmail.trim(),
        department,
        track,
        status: 'Confirmed',
        timestamp: new Date().toISOString(),
      };

      try {
        const myRegs = JSON.parse(localStorage.getItem('edc_my_registrations') || '[]');
        myRegs.unshift(pass);
        localStorage.setItem('edc_my_registrations', JSON.stringify(myRegs));

        if (data.team) {
          const teams = JSON.parse(localStorage.getItem('edc_event_teams') || '[]');
          teams.unshift(data.team);
          localStorage.setItem('edc_event_teams', JSON.stringify(teams));
        }
      } catch {}

      setConfirmedPass(pass);
    } catch {
      setError('Network error while submitting registration.');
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
                {activeEventMeta.title} Registration
              </h3>
              <p className="text-[11px] text-[#65A88A] font-mono truncate">
                Official Registration · {activeEventMeta.venue}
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

        <div className="p-6">
          {confirmedPass ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-white/10 bg-[#070D10] space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-[10px] font-mono uppercase text-emerald-400 font-semibold">
                    Official Digital Entry Pass
                  </span>
                  <span className="text-[11px] font-mono font-bold text-white">{confirmedPass.reg_code}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[#7F939C] text-[10px] block">Lead Attendee:</span>
                    <strong className="text-[#F3F6F7]">{confirmedPass.lead_name}</strong>
                  </div>
                  <div>
                    <span className="text-[#7F939C] text-[10px] block">Team Name:</span>
                    <strong className="text-[#F3F6F7]">{confirmedPass.team_name}</strong>
                  </div>
                  <div>
                    <span className="text-[#7F939C] text-[10px] block">Department:</span>
                    <span className="text-[#E4ECEF]">{confirmedPass.department}</span>
                  </div>
                  <div>
                    <span className="text-[#7F939C] text-[10px] block">Status:</span>
                    <span className="text-emerald-400 font-semibold">✓ Confirmed</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-[#7F939C] font-mono">
                  <span>Venue: {activeEventMeta.venue}</span>
                  <span>{activeEventMeta.dateLabel}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <Button variant="outline-dark" size="sm" onClick={() => window.print()} className="text-xs gap-1.5">
                  <Printer className="h-3.5 w-3.5" />
                  Print Pass
                </Button>
                <Button variant="white-primary" size="sm" onClick={() => setIsOpen(false)} className="text-xs">
                  Close &amp; View Dashboard
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              {error && (
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#E4ECEF] mb-1">
                  Team Name (or Individual Founder) *
                </label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. NextGen Innovators"
                  className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#070D10] text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#E4ECEF] mb-1">Lead Name *</label>
                  <input
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#070D10] text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#E4ECEF] mb-1">College Email *</label>
                  <input
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="rollno@hitam.org"
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#070D10] text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#E4ECEF] mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#070D10] text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#E4ECEF] mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#070D10] text-xs text-white focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  >
                    <option value="CSE">Computer Science (CSE)</option>
                    <option value="ECE">Electronics (ECE)</option>
                    <option value="MECH">Mechanical Engg (MECH)</option>
                    <option value="EEE">Electrical Engg (EEE)</option>
                    <option value="CSBS">CS &amp; Business Systems</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#E4ECEF] mb-1">Pitch Track</label>
                  <select
                    value={track}
                    onChange={(e) => setTrack(e.target.value as EventTeam['track'])}
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#070D10] text-xs text-white focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  >
                    <option value="AI/ML & Edge Computing">AI/ML &amp; Edge Computing</option>
                    <option value="CleanTech & EV Mobility">CleanTech &amp; EV Mobility</option>
                    <option value="Smart Cities & IoT">Smart Cities &amp; IoT</option>
                    <option value="HealthTech & MedDev">HealthTech &amp; MedDev</option>
                    <option value="Agritech">Agritech &amp; Robotics</option>
                    <option value="Open Innovation">Open Innovation</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] font-mono text-[#7F939C]">
                  Registration Fee: Free (Student Access)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-3 py-1.5 text-xs text-[#9CB0B8] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <Button type="submit" variant="white-primary" size="sm" isLoading={isSubmitting} className="text-xs">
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
