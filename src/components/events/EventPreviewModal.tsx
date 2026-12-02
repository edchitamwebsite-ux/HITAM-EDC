'use client';

import * as React from 'react';
import { 
  X, 
  Monitor, 
  Smartphone, 
  Eye, 
  Bell, 
  FileText, 
  Calendar, 
  MapPin, 
  Users, 
  Trophy, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Share2, 
  ArrowRight,
  Sparkles,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  Send
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EventItem, EventSpeaker, EventAgendaItem, EventPrizeItem, EventSponsorItem, EventCustomQuestion } from '@/types';
import { computeEventLifecycle, validateEventForPublishing } from '@/lib/event-manager';

interface EventPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Partial<EventItem>;
  onPublish?: () => void;
  onSaveDraft?: () => void;
  isPublishing?: boolean;
}

export function EventPreviewModal({
  isOpen,
  onClose,
  event,
  onPublish,
  onSaveDraft,
  isPublishing = false,
}: EventPreviewModalProps) {
  const [device, setDevice] = React.useState<'desktop' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = React.useState<'page' | 'popup' | 'registration'>('page');

  if (!isOpen) return null;

  const lifecycle = computeEventLifecycle(event, new Date());
  const validation = validateEventForPublishing(event);

  const formatDateTime = (dtStr?: string) => {
    if (!dtStr) return 'TBD';
    try {
      const d = new Date(dtStr);
      return d.toLocaleDateString('en-IN', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dtStr;
    }
  };

  const rulesList: string[] = Array.isArray(event.rules) 
    ? event.rules 
    : (event.rules ? [event.rules] : [
        'Bring valid student ID badge.',
        'HITAM Makerspace lab guidelines apply.',
        'Teams must register all co-builders before kickoff.'
      ]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-slate-900/95 backdrop-blur-md text-slate-800 animate-in fade-in duration-200">
      
      {/* =========================================================================
          TOP CONTROL BAR
      ========================================================================= */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between shrink-0 shadow-sm">
        
        {/* Left: Indicator & Tabs */}
        <div className="flex items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase bg-amber-100 text-amber-800 border border-amber-300">
              Preview Mode
            </span>
            <span className="hidden md:inline text-xs font-semibold text-slate-600 truncate max-w-xs">
              {event.title || 'Untitled Event Draft'}
            </span>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setActiveTab('page')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                activeTab === 'page' ? 'bg-white text-[#174581] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Event Page</span>
            </button>
            <button
              onClick={() => setActiveTab('popup')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                activeTab === 'popup' ? 'bg-white text-[#174581] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Announcement Popup</span>
            </button>
            <button
              onClick={() => setActiveTab('registration')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                activeTab === 'registration' ? 'bg-white text-[#174581] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Registration Form</span>
            </button>
          </div>
        </div>

        {/* Center: Device Viewport Switcher */}
        <div className="hidden lg:flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
          <button
            onClick={() => setDevice('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              device === 'desktop' ? 'bg-white text-[#174581] shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Desktop View (100% Canvas)"
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Desktop</span>
          </button>
          <button
            onClick={() => setDevice('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              device === 'mobile' ? 'bg-white text-[#174581] shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Mobile View (390px Viewport)"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Mobile</span>
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {onSaveDraft && (
            <Button
              variant="outline-light"
              size="sm"
              onClick={onSaveDraft}
              className="text-xs font-semibold hidden sm:inline-flex"
            >
              Save Draft
            </Button>
          )}

          {onPublish && (
            <Button
              variant="steel-primary"
              size="sm"
              onClick={onPublish}
              disabled={isPublishing || !validation.valid}
              className="text-xs font-bold gap-1.5"
            >
              {isPublishing ? 'Publishing...' : 'Publish Event'}
            </Button>
          )}

          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title="Exit Preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* =========================================================================
          PRE-FLIGHT VALIDATION NOTIFICATION STRIP
      ========================================================================= */}
      {!validation.valid && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 sm:px-6 py-2.5 flex items-center justify-between text-xs text-rose-800 shrink-0">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
            <span className="font-semibold">Publication Checklist:</span>
            <span>{validation.errors.join(' • ')}</span>
          </div>
          <span className="font-mono text-[11px] text-rose-600 hidden md:inline">Fix required fields before public publishing</span>
        </div>
      )}

      {/* =========================================================================
          PREVIEW CANVAS AREA
      ========================================================================= */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center items-start">
        
        {/* Device Container Frame */}
        <div
          className={`transition-all duration-300 bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-300 ${
            device === 'mobile'
              ? 'w-[390px] min-h-[780px] max-w-full my-4 ring-8 ring-slate-800/80 rounded-[36px]'
              : 'w-full max-w-6xl min-h-[85vh]'
          }`}
        >
          {/* Mobile Simulated Status Bar */}
          {device === 'mobile' && (
            <div className="bg-[#1D3461] text-white text-[10px] px-6 py-1 flex items-center justify-between select-none">
              <span className="font-mono">9:41</span>
              <div className="h-4 w-28 bg-slate-900 rounded-b-xl mx-auto -mt-1"></div>
              <span className="font-mono">5G 100%</span>
            </div>
          )}

          {/* =====================================================================
              MODE 1: FULL EVENT PAGE PREVIEW
          ===================================================================== */}
          {activeTab === 'page' && (
            <div className="flex flex-col min-h-full bg-white text-slate-800">
              
              {/* Event Hero Banner */}
              <section className="bg-gradient-to-b from-[#1D3461] to-[#174581] text-white p-6 sm:p-12 relative overflow-hidden border-b border-[#376996]/60">
                <div className="space-y-4 max-w-3xl">
                  
                  {/* Category & Status Pill */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded bg-[#1D3461] border border-[#376996] text-[11px] font-mono tracking-wider text-[#5A83B5] uppercase font-bold">
                      {event.category || 'Workshop'}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold uppercase border ${lifecycle.badge_color_class}`}>
                      {lifecycle.lifecycle_status.replace('_', ' ')}
                    </span>
                    {event.publication_status === 'Draft' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/20 text-amber-200 border border-amber-400/40">
                        Draft Preview
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white font-heading">
                    {event.title || 'Event Title Not Yet Set'}
                  </h1>

                  {/* Tagline / Subtitle */}
                  {event.tagline && (
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans">
                      {event.tagline}
                    </p>
                  )}

                  {/* Key Metadata Grid */}
                  <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs border-t border-[#376996]/60">
                    <div className="flex items-center gap-2 text-slate-200">
                      <Calendar className="h-4 w-4 text-[#5A83B5] shrink-0" />
                      <div>
                        <span className="block font-bold text-white">{formatDateTime(event.start_time)}</span>
                        <span className="text-[10px] text-slate-300">To: {formatDateTime(event.end_time)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-slate-200">
                      <MapPin className="h-4 w-4 text-[#5A83B5] shrink-0" />
                      <div>
                        <span className="block font-bold text-white">{event.venue || 'HITAM Green Campus'}</span>
                        <span className="text-[10px] text-slate-300">Hyderabad, Telangana</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-slate-200">
                      <Users className="h-4 w-4 text-[#5A83B5] shrink-0" />
                      <div>
                        <span className="block font-bold text-white">
                          {event.is_team_event ? `Team: ${event.min_team_size || 2}–${event.max_team_size || 4} Builders` : 'Individual Attendee'}
                        </span>
                        <span className="text-[10px] text-slate-300">
                          Quota: {event.max_registrations || 100} spots max
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Hero CTA Strip */}
                  <div className="pt-3 flex flex-wrap items-center gap-3">
                    <Button
                      variant="white-primary"
                      size="md"
                      disabled={!lifecycle.can_register}
                      className="text-xs font-bold gap-2"
                      onClick={() => setActiveTab('registration')}
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#174581]" />
                      <span>{lifecycle.can_register ? 'Register Now' : 'Registration Closed'}</span>
                    </Button>
                    <span className="text-[11px] font-mono text-slate-300">
                      {event.registration_fee_inr === 0 || !event.registration_fee_inr ? 'Free Admission (Verified Students)' : `₹${event.registration_fee_inr} per entry`}
                    </span>
                  </div>

                </div>
              </section>

              {/* Event Content Sections */}
              <div className="p-6 sm:p-10 space-y-10 max-w-4xl mx-auto w-full">
                
                {/* 1. About / Description */}
                <section className="space-y-3">
                  <h2 className="text-lg font-bold text-[#1D3461] border-b border-slate-200 pb-2">
                    About This Initiative
                  </h2>
                  <div className="text-xs sm:text-sm text-slate-600 leading-relaxed space-y-3 whitespace-pre-line">
                    {event.about || event.description || 'No detailed description provided yet.'}
                  </div>
                </section>

                {/* 2. Agenda Timeline */}
                {event.agenda && event.agenda.length > 0 && (
                  <section className="space-y-4">
                    <h2 className="text-lg font-bold text-[#1D3461] border-b border-slate-200 pb-2 flex items-center justify-between">
                      <span>Schedule & Agenda</span>
                      <Clock className="h-4 w-4 text-slate-400" />
                    </h2>
                    <div className="space-y-3">
                      {event.agenda.map((slot: EventAgendaItem, idx: number) => (
                        <div key={idx} className="flex gap-4 p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                          <span className="font-mono text-xs font-bold text-[#174581] w-28 shrink-0">
                            {slot.time}
                          </span>
                          <div className="space-y-0.5">
                            <h4 className="text-xs font-bold text-slate-900">{slot.title}</h4>
                            {slot.speaker && (
                              <p className="text-[11px] text-[#437BC1] font-medium">Speaker: {slot.speaker}</p>
                            )}
                            {slot.description && (
                              <p className="text-xs text-slate-600">{slot.description}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 3. Speakers & Mentors */}
                {event.speakers && event.speakers.length > 0 && (
                  <section className="space-y-4">
                    <h2 className="text-lg font-bold text-[#1D3461] border-b border-slate-200 pb-2">
                      Speakers, Jury & Mentors
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {event.speakers.map((spk: EventSpeaker, idx: number) => (
                        <div key={idx} className="p-4 rounded-lg border border-slate-200 bg-white flex items-start gap-3">
                          <div className="h-10 w-10 rounded-full bg-[#174581]/10 text-[#174581] flex items-center justify-center font-bold text-sm shrink-0">
                            {spk.name.charAt(0)}
                          </div>
                          <div className="space-y-0.5">
                            <h4 className="text-xs font-bold text-slate-900">{spk.name}</h4>
                            <p className="text-[11px] text-[#437BC1] font-medium">{spk.role || spk.title || 'Distinguished Mentor'}</p>
                            {spk.bio && <p className="text-[11px] text-slate-500 line-clamp-2">{spk.bio}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 4. Prizes & Awards */}
                {event.prizes && event.prizes.length > 0 && (
                  <section className="space-y-4">
                    <h2 className="text-lg font-bold text-[#1D3461] border-b border-slate-200 pb-2 flex items-center gap-2">
                      <Trophy className="h-4 w-4 text-amber-500" />
                      <span>Prizes & Incubation Grants</span>
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {event.prizes.map((prz: EventPrizeItem, idx: number) => (
                        <div key={idx} className="p-4 rounded-lg border border-amber-200 bg-amber-50/40 text-center space-y-1">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-bold block">
                            {prz.rank}
                          </span>
                          <span className="text-lg font-extrabold text-[#174581] block">
                            {prz.amount || prz.reward || 'Seed Grant'}
                          </span>
                          {prz.description && (
                            <p className="text-[11px] text-slate-600">{prz.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 5. Rules & Guidelines */}
                {rulesList.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="text-lg font-bold text-[#1D3461] border-b border-slate-200 pb-2">
                      Rules & Code of Conduct
                    </h2>
                    <ul className="space-y-2">
                      {rulesList.map((rule, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* 6. FAQs */}
                {event.faqs && event.faqs.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="text-lg font-bold text-[#1D3461] border-b border-slate-200 pb-2">
                      Frequently Asked Questions
                    </h2>
                    <div className="space-y-3">
                      {event.faqs.map((faq, idx) => (
                        <div key={idx} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                          <h4 className="text-xs font-bold text-slate-900 mb-1">{faq.question}</h4>
                          <p className="text-xs text-slate-600">{faq.answer}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Bottom Registration CTA Box */}
                <div className="p-6 rounded-xl bg-slate-100 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Ready to participate?</h3>
                    <p className="text-xs text-slate-600">Secure your entry pass for {event.title || 'this session'}.</p>
                  </div>
                  <Button
                    variant="steel-primary"
                    size="md"
                    disabled={!lifecycle.can_register}
                    onClick={() => setActiveTab('registration')}
                    className="text-xs font-bold gap-2 shrink-0"
                  >
                    <span>{lifecycle.can_register ? 'Proceed to Registration' : 'Registration Closed'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>

              </div>
            </div>
          )}

          {/* =====================================================================
              MODE 2: ANNOUNCEMENT POPUP PREVIEW
          ===================================================================== */}
          {activeTab === 'popup' && (
            <div className="p-8 sm:p-14 flex flex-col items-center justify-center min-h-[500px] bg-slate-900/10">
              <div className="text-center mb-4 text-xs text-slate-500 font-mono">
                Simulated visitor homepage popup banner preview
              </div>
              <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-800 animate-in zoom-in-95 duration-200">
                <div className="bg-[#1D3461] text-white p-5 space-y-2 relative">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#376996] text-white">
                      {event.popup_config?.badge_text || 'Featured Conclave'}
                    </span>
                    <span className="text-[10px] font-mono text-slate-300">Just Announced</span>
                  </div>
                  <h3 className="text-lg font-bold text-white font-heading">
                    {event.popup_config?.banner_title || event.title || 'Innovation Sprint Registrations Open'}
                  </h3>
                  <p className="text-xs text-slate-200 line-clamp-2">
                    {event.tagline || event.description || 'Join builders and innovators at HITAM for this exclusive event.'}
                  </p>
                </div>
                <div className="p-5 space-y-3 bg-white">
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#174581]" />
                      <span className="font-mono text-[11px]">{formatDateTime(event.start_time)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#174581]" />
                      <span className="truncate text-[11px]">{event.venue || 'HITAM Campus'}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                      onClick={() => {}}
                    >
                      Remind Me Later
                    </button>
                    <Button
                      variant="steel-primary"
                      size="sm"
                      className="text-xs font-bold gap-1.5"
                      onClick={() => setActiveTab('registration')}
                    >
                      <span>{event.popup_config?.cta_label || 'Register Now'}</span>
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              MODE 3: REGISTRATION FORM PREVIEW
          ===================================================================== */}
          {activeTab === 'registration' && (
            <div className="p-6 sm:p-10 max-w-xl mx-auto space-y-6">
              <div className="border-b border-slate-200 pb-3 space-y-1">
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                  Event Registration Preview
                </span>
                <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                  {event.title || 'Event Registration'}
                </h2>
                <p className="text-xs text-slate-500">
                  {event.is_team_event ? `Team Registration (${event.min_team_size || 2}–${event.max_team_size || 4} Members)` : 'Individual Attendee Pass'}
                </p>
              </div>

              {/* Standard Lead Attendee Fields */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                  Primary Registrant / Team Lead
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
                    <input
                      type="text"
                      disabled
                      placeholder="e.g. Rahul Sharma"
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">College Email *</label>
                    <input
                      type="email"
                      disabled
                      placeholder="e.g. 23hitam001@hitam.org"
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">WhatsApp / Contact No *</label>
                    <input
                      type="tel"
                      disabled
                      placeholder="+91 98765 43210"
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Department / Branch *</label>
                    <input
                      type="text"
                      disabled
                      placeholder="e.g. CSE - AI & ML"
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600"
                    />
                  </div>
                </div>

                {event.is_team_event && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Team Name *</label>
                    <input
                      type="text"
                      disabled
                      placeholder="e.g. Apex Builders"
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600"
                    />
                  </div>
                )}
              </div>

              {/* Template Custom Questions */}
              {event.custom_questions && event.custom_questions.length > 0 && (
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                    Event-Specific Custom Questionnaire
                  </h3>

                  {event.custom_questions.map((q: EventCustomQuestion, idx: number) => (
                    <div key={idx} className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">
                        {q.label} {q.required && <span className="text-rose-600">*</span>}
                      </label>
                      {q.help_text && (
                        <p className="text-[11px] text-slate-500">{q.help_text}</p>
                      )}
                      {q.type === 'select' ? (
                        <select
                          disabled
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600"
                        >
                          <option>Select an option...</option>
                          {q.options?.map((opt, oIdx) => (
                            <option key={oIdx}>{opt}</option>
                          ))}
                        </select>
                      ) : q.type === 'textarea' ? (
                        <textarea
                          disabled
                          rows={2}
                          placeholder="Your answer..."
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600"
                        />
                      ) : (
                        <input
                          type="text"
                          disabled
                          placeholder="Your answer..."
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Submit CTA Placeholder */}
              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <Button
                  variant="steel-primary"
                  size="md"
                  disabled
                  className="text-xs font-bold gap-2"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Submit Registration Pass (Preview)</span>
                </Button>
              </div>

            </div>
          )}

        </div>
      </main>

    </div>
  );
}
