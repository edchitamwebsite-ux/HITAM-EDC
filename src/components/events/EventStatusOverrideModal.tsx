'use client';

import * as React from 'react';
import { 
  X, 
  AlertTriangle, 
  ShieldAlert, 
  RotateCcw, 
  Clock, 
  Check, 
  User, 
  History,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EventItem, EventLifecycleStatus } from '@/types';
import { 
  applyManualStatusOverride, 
  resumeAutomaticLifecycle, 
  getEventLifecycleLogs,
  computeEventLifecycle
} from '@/lib/event-manager';

interface EventStatusOverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: EventItem | null;
  onUpdated: () => void;
}

export function EventStatusOverrideModal({
  isOpen,
  onClose,
  event,
  onUpdated,
}: EventStatusOverrideModalProps) {
  const [targetStatus, setTargetStatus] = React.useState<EventLifecycleStatus>('Ongoing');
  const [reason, setReason] = React.useState('');
  const [adminEmail, setAdminEmail] = React.useState('admin@hitam.org');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (event) {
      setTargetStatus(event.lifecycle_status || (event.status as any) || 'Ongoing');
      setReason('');
      setErrorMsg(null);
    }
  }, [event]);

  if (!isOpen || !event) return null;

  const currentLifecycle = computeEventLifecycle(event, new Date());
  const logs = getEventLifecycleLogs(event.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason || reason.trim().length < 5) {
      setErrorMsg('A detailed reason is mandatory for auditing manual lifecycle overrides.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      applyManualStatusOverride(event.id, targetStatus, reason.trim(), adminEmail);
      onUpdated();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update status');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResumeAuto = () => {
    if (confirm('Resume automatic lifecycle for this event? Status will automatically transition based on configured dates and capacity.')) {
      setIsSubmitting(true);
      try {
        resumeAutomaticLifecycle(event.id, adminEmail);
        onUpdated();
        onClose();
      } catch (err: any) {
        setErrorMsg(err.message || 'Failed to resume auto lifecycle');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const statuses: Array<{ value: EventLifecycleStatus; label: string; desc: string }> = [
    { value: 'Upcoming', label: 'Upcoming', desc: 'Event is scheduled for a future date.' },
    { value: 'Registration_Open', label: 'Registration Open', desc: 'Accepting registrations actively.' },
    { value: 'Registration_Closed', label: 'Registration Closed', desc: 'Registrations are paused or cutoff.' },
    { value: 'Ongoing', label: 'Live / Ongoing', desc: 'Event is taking place right now.' },
    { value: 'Completed', label: 'Completed', desc: 'Event has finished. Registrations permanently closed.' },
    { value: 'Cancelled', label: 'Cancelled', desc: 'Event is cancelled and will not take place.' },
    { value: 'Archived', label: 'Archived', desc: 'Moved to long-term archive. Hidden from public listings.' },
  ];

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-amber-500/10 text-amber-700 flex items-center justify-center">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1D3461] font-heading">
                Manual Status Override & Lifecycle Control
              </h2>
              <p className="text-xs text-slate-500">
                Event: <span className="font-semibold text-slate-800">{event.title}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Current Status Pill Strip */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono uppercase text-slate-500 font-bold block">
                Current Active Status
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2.5 py-0.5 rounded text-xs font-mono font-bold uppercase border ${currentLifecycle.badge_color_class}`}>
                  {currentLifecycle.lifecycle_status.replace('_', ' ')}
                </span>
                {event.is_manual_override && (
                  <span className="text-[10px] font-mono bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded font-bold">
                    Manual Override Active
                  </span>
                )}
              </div>
            </div>

            {event.is_manual_override && (
              <Button
                variant="outline-light"
                size="sm"
                onClick={handleResumeAuto}
                disabled={isSubmitting}
                className="text-xs font-bold gap-1.5 border-emerald-300 text-emerald-800 hover:bg-emerald-50"
              >
                <RotateCcw className="h-3.5 w-3.5 text-emerald-600" />
                <span>Resume Automatic Lifecycle</span>
              </Button>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Select New Target Lifecycle Status *
              </label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value as EventLifecycleStatus)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#437BC1] focus:bg-white"
              >
                {statuses.map((s, idx) => (
                  <option key={idx} value={s.value}>{s.label} — {s.desc}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Reason for Manual Override (Mandatory Audit Trail) *
              </label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Session concluded 30 minutes early; marking Completed ahead of schedule / Registration reached auditorium fire-code capacity."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#437BC1] focus:bg-white leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Admin Authority Email *
                </label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700"
                />
              </div>

              <div className="flex items-end">
                <Button
                  type="submit"
                  variant="steel-primary"
                  size="md"
                  disabled={isSubmitting}
                  className="w-full text-xs font-bold gap-2"
                >
                  <Check className="h-4 w-4" />
                  <span>{isSubmitting ? 'Applying Override...' : 'Apply Status Override'}</span>
                </Button>
              </div>
            </div>
          </form>

          {/* Audit Trail History */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 font-mono">
              <History className="h-3.5 w-3.5 text-slate-500" />
              <span>Lifecycle Transition Audit History</span>
            </div>

            {logs.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No manual lifecycle overrides recorded for this event yet.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {logs.map((log) => (
                  <div key={log.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-[#174581] font-bold">
                        {log.previous_status} → {log.new_status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(log.timestamp).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-slate-700 italic">&ldquo;{log.reason}&rdquo;</p>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono">
                      <User className="h-3 w-3" />
                      <span>{log.admin_email}</span>
                      <span className="text-slate-300">•</span>
                      <span>{log.trigger_type || 'manual_override'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
