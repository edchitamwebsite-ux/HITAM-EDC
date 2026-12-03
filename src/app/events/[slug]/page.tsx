'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { FEATURED_EVENTS } from '@/lib/data';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { SensitiveWatermark } from '@/components/security/SensitiveWatermark';
import { ProtectedImage } from '@/components/security/ProtectedImage';
import { DigitalEntryPass } from '@/components/events/DigitalEntryPass';
import { 
  getEvents,
  joinEventTeam, 
  getEventTeamByInviteCode, 
  EventTeam, 
  getSystemControls, 
  onStoreUpdate 
} from '@/lib/data-store';
import { computeEventLifecycle } from '@/lib/event-manager';
import { EventGalleryLightbox, GalleryItem } from '@/components/events/EventGalleryLightbox';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Trophy, 
  AlertCircle, 
  HelpCircle, 
  ArrowLeft,
  Check,
  QrCode,
  Printer,
  Copy,
  Users,
  KeyRound,
  Sparkles,
  Maximize2
} from 'lucide-react';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [event, setEvent] = React.useState<any>(null);
  const [isLoadingEvent, setIsLoadingEvent] = React.useState(true);
  const [galleryLightboxOpen, setGalleryLightboxOpen] = React.useState(false);
  const [galleryLightboxIndex, setGalleryLightboxIndex] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    const loadEvent = () => {
      const list = getEvents();
      const match = list.find((e: any) => e.slug === slug || e.id === slug);
      if (match) {
        if (active) {
          setEvent(match);
          setIsLoadingEvent(false);
        }
        return true;
      }
      return false;
    };

    const foundLocal = loadEvent();
    if (!foundLocal && slug) {
      fetch(`/api/events?slug=${encodeURIComponent(slug)}`)
        .then((r) => r.json())
        .then((json) => {
          if (active && json?.success && json?.data) {
            setEvent(json.data);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (active) setIsLoadingEvent(false);
        });
    }

    const unsub = onStoreUpdate(() => loadEvent());
    return () => {
      active = false;
      unsub();
    };
  }, [slug]);

  // Dynamic Registration Modal State
  const [isRegisterModalOpen, setIsRegisterModalOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [registrationSuccess, setRegistrationSuccess] = React.useState<any | null>(null);
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const handleCopyCode = (code: string) => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2500);
    }
  };

  const handlePrintTicket = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  // Form Fields
  const [regType, setRegType] = React.useState<'team' | 'join' | 'individual'>('team');

  React.useEffect(() => {
    if (event && event.is_team_event === false) {
      setRegType('individual');
    }
  }, [event]);
  const [track, setTrack] = React.useState<EventTeam['track']>('AI/ML & Edge Computing');
  const [leadRollNo, setLeadRollNo] = React.useState('');
  const [joinCode, setJoinCode] = React.useState('');
  const [joinName, setJoinName] = React.useState('');
  const [joinRollNo, setJoinRollNo] = React.useState('');
  const [joinEmail, setJoinEmail] = React.useState('');
  const [joinDept, setJoinDept] = React.useState('CSE');
  const [teamName, setTeamName] = React.useState('');
  const [leadName, setLeadName] = React.useState('');
  const [leadEmail, setLeadEmail] = React.useState('');
  const [leadPhone, setLeadPhone] = React.useState('');
  const [leadCollege, setLeadCollege] = React.useState('HITAM');
  const [leadDepartment, setLeadDepartment] = React.useState('CSE');
  const [leadYear, setLeadYear] = React.useState('2026');
  
  // Dynamic Team Members
  const [members, setMembers] = React.useState<Array<{ name: string; email: string; college: string }>>([
    { name: '', email: '', college: 'HITAM' }
  ]);

  const [formError, setFormError] = React.useState<string | null>(null);
  const [customAnswers, setCustomAnswers] = React.useState<Record<string, any>>({});

  const eventGalleryPhotos: GalleryItem[] = React.useMemo(() => {
    if (!event) return [];
    if (event.gallery_images && Array.isArray(event.gallery_images) && event.gallery_images.length > 0) {
      return event.gallery_images.map((g: any, idx: number) => ({
        id: g.id || `eg-${idx}`,
        url: g.url,
        title: g.caption || event.title,
        caption: g.caption || `Official moment from ${event.title}`,
        eventTitle: event.title,
        date: event.start_time ? new Date(event.start_time).toLocaleDateString() : undefined,
        mediaType: g.media_type || (g.url?.toLowerCase().includes('poster') || g.url?.toLowerCase().includes('banner') ? 'promotional_asset' : 'event_photograph'),
      }));
    }
    return [
      {
        id: 'cf-banner',
        url: event.banner_url || '/images/events/ConceptFusion-headerbanner.png',
        title: `${event.title} Stage Header`,
        caption: event.tagline || 'HITAM Autonomous Campus Stage',
        eventTitle: event.title,
        mediaType: 'promotional_asset',
      },
      {
        id: 'cf-poster',
        url: event.poster_url || '/images/events/ConceptFusion-Poster.jpeg',
        title: 'Official Immersion Poster',
        caption: 'Full 3-day immersion guidelines and prize distribution.',
        eventTitle: event.title,
        mediaType: 'promotional_asset',
      },
      {
        id: 'cf-sprint',
        url: '/images/events/11july.png',
        title: 'Campus Prototyping Bay',
        caption: '24/7 Green Makerspace hardware development lab.',
        eventTitle: event.title,
        mediaType: 'event_photograph',
      },
    ];
  }, [event]);

  if (isLoadingEvent && !event) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
        <div className="flex items-center gap-3 font-mono text-xs text-slate-500">
          <div className="h-4 w-4 border-2 border-slate-300 border-t-[#1D3461] rounded-full animate-spin" />
          <span>Loading event details from registry...</span>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md bg-white border border-[#E2E8F0] rounded-md p-8 shadow-xs space-y-4">
          <AlertCircle className="h-10 w-10 text-[#437BC1] mx-auto" />
          <h2 className="text-xl font-bold text-[#1D3461] font-heading">Event Not Found in Registry</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            This event may not be published yet or was rescheduled. You can review scheduled events in the events directory.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link 
              href="/events"
              className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-[#1D3461] text-white hover:bg-[#174581] text-xs font-semibold transition-colors"
            >
              ← Back to Events Directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isFull = (event.current_registrations || 0) >= (event.max_registrations || 100);
  const lifecycle = computeEventLifecycle(event, new Date());
  const isCompleted =
    lifecycle.lifecycle_status === 'Completed' || lifecycle.lifecycle_status === 'Archived';
  const canRegister = lifecycle.can_register && !isFull;

  const handleAddMember = () => {
    if (members.length < ((event.max_team_size || 4) - 1)) {
      setMembers([...members, { name: '', email: '', college: 'HITAM' }]);
    }
  };

  const handleRemoveMember = (idx: number) => {
    setMembers(members.filter((_, i) => i !== idx));
  };

  const handleMemberChange = (idx: number, field: string, value: string) => {
    const updated = [...members];
    updated[idx] = { ...updated[idx], [field]: value };
    setMembers(updated);
  };

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!joinCode.trim() || !joinName.trim() || !joinRollNo.trim() || !joinEmail.trim()) {
      setFormError('Please fill in invite code and all candidate fields.');
      return;
    }

    const res = await joinEventTeam(joinCode, {
      name: joinName.trim(),
      email: joinEmail.trim(),
      rollNo: joinRollNo.trim().toUpperCase(),
      department: joinDept,
    });

    if (!res.success || !res.team) {
      setFormError(res.error || 'Failed to join team. Check code.');
      return;
    }

    setRegistrationSuccess({
      reg_code: res.team.inviteCode,
      team: res.team,
      lead: { name: res.team.leadName, email: res.team.leadEmail, college: 'HITAM', department: res.team.track },
      team_name: res.team.teamName,
      timestamp: new Date().toISOString(),
    });
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!leadName || !leadEmail || !leadPhone) {
      setFormError('Please fill in all required primary contact fields.');
      return;
    }

    if (regType === 'team' && !teamName.trim()) {
      setFormError('Please provide a team name.');
      return;
    }

    setIsSubmitting(true);

    try {
      const cleanMembers =
        regType === 'team'
          ? members
              .filter((m) => m.name.trim() !== '' && m.email.trim() !== '')
              .map((m) => ({
                name: m.name.trim(),
                email: m.email.trim(),
                roll_no: m.email.split('@')[0].toUpperCase(),
                department: m.college || 'Engineering',
                college: m.college || 'HITAM',
              }))
          : [];

      const res = await fetch('/api/events/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: event.id || event.slug,
          reg_type: regType,
          team_name: regType === 'team' ? teamName.trim() : `${leadName.trim()} (Solo)`,
          track,
          lead: {
            name: leadName.trim(),
            email: leadEmail.trim(),
            phone: leadPhone.trim(),
            college: leadCollege,
            department: leadDepartment,
            roll_no: leadRollNo.trim().toUpperCase() || leadEmail.split('@')[0].toUpperCase(),
            graduation_year: leadYear,
          },
          members: cleanMembers,
          custom_answers: customAnswers,
        }),
      });

      const apiData = await res.json().catch(() => null);
      if (!res.ok || !apiData?.success) {
        setFormError(apiData?.error || `Registration failed (HTTP ${res.status}).`);
        return;
      }

      const serverTeam = apiData.team;
      const regCode = apiData.invite_code || serverTeam?.inviteCode;

      const payload = {
        event_id: event.id,
        reg_code: regCode,
        reg_type: regType,
        custom_answers: customAnswers,
        team: serverTeam,
        team_name: serverTeam?.teamName || (regType === 'team' ? teamName : null),
        lead: {
          name: leadName.trim(),
          email: leadEmail.trim(),
          phone: leadPhone.trim(),
          college: leadCollege,
          department: leadDepartment,
          graduation_year: leadYear,
        },
        members: cleanMembers,
        timestamp: new Date().toISOString(),
      };

      try {
        const existing = JSON.parse(localStorage.getItem('edc_my_registrations') || '[]');
        existing.unshift(payload);
        localStorage.setItem('edc_my_registrations', JSON.stringify(existing));

        if (serverTeam) {
          const teams = JSON.parse(localStorage.getItem('edc_event_teams') || '[]');
          teams.unshift(serverTeam);
          localStorage.setItem('edc_event_teams', JSON.stringify(teams));
        }

        const allRegs = JSON.parse(localStorage.getItem('edc_all_registrations') || '[]');
        allRegs.unshift({
          id: serverTeam?.id || `reg-${Date.now()}`,
          reg_code: regCode,
          event_id: event.id,
          lead: payload.lead,
          team_name: payload.team_name,
          reg_type: payload.reg_type,
          status: 'Confirmed',
          attended: false,
          timestamp: payload.timestamp,
        });
        localStorage.setItem('edc_all_registrations', JSON.stringify(allRegs));

        const eventsRegistry = JSON.parse(localStorage.getItem('edc_events_registry') || '[]');
        const updatedEvents = (eventsRegistry.length > 0 ? eventsRegistry : FEATURED_EVENTS).map((e: any) =>
          e.id === event.id ? { ...e, current_registrations: Math.min(e.max_registrations, (e.current_registrations || 0) + 1) } : e
        );
        localStorage.setItem('edc_events_registry', JSON.stringify(updatedEvents));
      } catch {}

      setRegistrationSuccess(payload);
    } catch (err: any) {
      setFormError(err.message || 'An error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="edc-aurora-surface bg-[#070D10] text-[#E4ECEF] min-h-screen pb-20">
      
      {/* Top Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <Link href="/events" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-navy-900 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Events Directory
        </Link>
      </div>

      {/* Hero Poster Banner */}
      <section className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-md border border-[#E2E8F0] bg-white overflow-hidden shadow-xs">
            
            {/* Banner Image */}
            <div className="relative w-full aspect-[16/4] min-h-[200px] bg-slate-100">
              <Image
                src={event.banner_url || '/images/events/ConceptFusion-headerbanner.png'}
                alt={event.title}
                fill
                className="object-cover"
                priority
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1D3461]/85 via-[#1D3461]/25 to-transparent" />
              
              {/* Event Floating Badges */}
              <div className="absolute top-5 left-5 flex flex-wrap gap-2">
                <Badge variant="navy" className="bg-white/95 backdrop-blur-md shadow-xs">
                  {event.category.replace('_', ' ')}
                </Badge>
                {isCompleted && (
                  <Badge variant="teal" className="bg-emerald-700 text-white border-emerald-800 shadow-xs">
                    Concluded Event Archive
                  </Badge>
                )}
                {event.prize_pool_inr > 0 && (
                  <Badge variant="amber" className="bg-amber-500 text-white shadow-xs border-amber-600">
                    ₹{event.prize_pool_inr.toLocaleString('en-IN')} Prize Pool
                  </Badge>
                )}
              </div>

              {/* Title Overlay in Banner */}
              <div className="absolute bottom-6 left-6 right-6">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight font-heading">
                  {event.title}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-200 font-medium max-w-3xl">
                  {event.tagline}
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Main Grid: Details + Registration Console */}
      <section className="mt-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left 8 Columns: Description, Guidelines, Rules, FAQ */}
            <div className="lg:col-span-8 space-y-8">

              {/* Concluded Event Archive Summary (Dynamic, non-fabricated) */}
              {isCompleted && (
                <div className="p-6 rounded-md bg-white border border-[#E2E8F0] shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 font-semibold block">
                        Completed Program Record
                      </span>
                      <h2 className="text-lg font-bold text-[#1D3461] font-heading">
                        Concluded Event Archive — Highlights & Documentation
                      </h2>
                    </div>
                    <Badge variant="teal" className="text-[10px]">
                      {lifecycle.lifecycle_status}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    This event has concluded. Verified schedule milestones, prizes, and captured photographs preserved by EDC HITAM are archived below.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-md bg-[#F8FAFC] border border-[#E2E8F0]">
                      <span className="text-[10px] font-mono uppercase text-slate-500 block">
                        Recorded Participants
                      </span>
                      <strong className="text-sm text-[#1D3461] font-mono">
                        {event.current_registrations || 0} Registered
                      </strong>
                    </div>
                    <div className="p-3 rounded-md bg-[#F8FAFC] border border-[#E2E8F0]">
                      <span className="text-[10px] font-mono uppercase text-slate-500 block">
                        Media Documentation
                      </span>
                      <strong className="text-sm text-[#1D3461] font-mono">
                        {eventGalleryPhotos.length} Gallery Item{eventGalleryPhotos.length === 1 ? '' : 's'}
                      </strong>
                    </div>
                    <div className="p-3 rounded-md bg-[#F8FAFC] border border-[#E2E8F0]">
                      <span className="text-[10px] font-mono uppercase text-slate-500 block">
                        Awards & Tracks
                      </span>
                      <strong className="text-sm text-[#1D3461] font-mono">
                        {event.prizes && event.prizes.length > 0
                          ? `${event.prizes.length} Listed Awards`
                          : 'Institutional Showcase'}
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              {/* About the Event */}
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-[#1D3461] tracking-tight font-heading">About the Event</h2>
                <div className="p-6 rounded-md bg-white border border-[#E2E8F0] text-sm text-slate-600 leading-relaxed space-y-3 shadow-xs">
                  <p>{event.about || event.description}</p>
                  <p>
                    Participants receive direct access to HITAM IoT and AI prototyping bays alongside dedicated reviews from faculty coordinators and regional ecosystem mentors.
                  </p>
                </div>
              </div>

              {/* Eligibility & Guidelines */}
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-[#1D3461] tracking-tight font-heading">Eligibility & Guidelines</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-md bg-white border border-[#E2E8F0] text-xs text-slate-600 space-y-1.5 shadow-xs">
                    <span className="font-bold text-[#1D3461] text-sm block font-heading">Who Can Participate</span>
                    <p>{event.eligibility_criteria || 'Undergraduate and postgraduate students across all branches and institutions.'}</p>
                  </div>
                  <div className="p-5 rounded-md bg-white border border-[#E2E8F0] text-xs text-slate-600 space-y-1.5 shadow-xs">
                    <span className="font-bold text-[#1D3461] text-sm block font-heading">Team Limits</span>
                    <p>
                      {event.is_team_event 
                        ? `Teams of ${event.min_team_size} to ${event.max_team_size} members. Interdisciplinary teams are strongly encouraged.` 
                        : 'Individual participation only.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rules & Code of Conduct */}
              {event.rules && (
                <div className="space-y-3">
                  <h2 className="text-xl font-bold text-[#1D3461] tracking-tight font-heading">Rules & Code of Conduct</h2>
                  <div className="p-6 rounded-md bg-white border border-[#E2E8F0] text-xs text-slate-600 leading-relaxed shadow-xs">
                    <p>{event.rules}</p>
                  </div>
                </div>
              )}

              
              {/* Event Agenda & Schedule */}
              {event.agenda && event.agenda.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-xl font-bold text-[#1D3461] tracking-tight font-heading">Event Schedule & Sessions</h2>
                  <div className="space-y-3">
                    {event.agenda.map((slot: any, idx: number) => (
                      <div key={idx} className="p-4 rounded-md bg-white border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                        <div className="space-y-1">
                          <span className="text-xs font-mono font-bold text-[#174581] bg-blue-50 px-2 py-0.5 rounded">
                            {slot.time || slot.time_slot || slot.session_time || 'Session ' + (idx + 1)}
                          </span>
                          <h3 className="font-bold text-sm text-[#1D3461]">{slot.title || slot.session_title}</h3>
                          {slot.description && <p className="text-xs text-slate-500">{slot.description}</p>}
                        </div>
                        {slot.speaker && (
                          <span className="text-xs text-slate-600 bg-slate-50 px-2.5 py-1 rounded border border-[#E2E8F0] self-start sm:self-center font-medium">
                            Speaker: {slot.speaker}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Speakers, Judges & Mentors */}
              {event.speakers && event.speakers.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-xl font-bold text-[#1D3461] tracking-tight font-heading">Distinguished Speakers & Mentors</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {event.speakers.map((spk: any, idx: number) => (
                      <div key={idx} className="p-4 rounded-md bg-white border border-[#E2E8F0] text-center space-y-2 shadow-xs">
                        <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto overflow-hidden border border-[#E2E8F0] flex items-center justify-center relative">
                          {spk.photo_url || spk.avatar ? (
                            <Image src={spk.photo_url || spk.avatar} alt={spk.name} width={64} height={64} className="w-full h-full object-cover" unoptimized />
                          ) : (
                            <Users className="h-7 w-7 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-[#1D3461]">{spk.name}</h3>
                          <p className="text-[11px] text-[#437BC1] font-medium">{spk.role || spk.designation || 'Keynote Speaker'}</p>
                          {spk.organization && <p className="text-[10px] text-slate-500">{spk.organization}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prizes & Grant Rewards */}
              {event.prizes && event.prizes.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-xl font-bold text-[#1D3461] tracking-tight font-heading">Prizes & Grants</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {event.prizes.map((prz: any, idx: number) => (
                      <div key={idx} className="p-4 rounded-md bg-amber-50/50 border border-amber-200/80 text-center space-y-1.5 shadow-xs">
                        <Trophy className="h-6 w-6 text-amber-600 mx-auto" />
                        <h3 className="font-bold text-xs uppercase text-amber-900 tracking-wider font-heading">{prz.title || prz.position || 'Prize'}</h3>
                        <p className="text-lg font-black text-[#1D3461]">{prz.amount || prz.reward}</p>
                        {prz.description && <p className="text-[11px] text-slate-600">{prz.description}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dynamic Custom Sections */}
              {event.custom_sections && event.custom_sections.length > 0 && (
                <div className="space-y-6">
                  {event.custom_sections.map((sec: any) => (
                    <div key={sec.id} className="space-y-3">
                      <h2 className="text-xl font-bold text-[#1D3461] tracking-tight font-heading">{sec.title}</h2>
                      <div className="p-6 rounded-md bg-white border border-[#E2E8F0] text-sm text-slate-600 leading-relaxed shadow-xs whitespace-pre-line">
                        {sec.content}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Event Gallery & Media Highlights */}
              {eventGalleryPhotos.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-[#1D3461] tracking-tight font-heading">
                        Event Photographs & Media Gallery
                      </h2>
                      <p className="text-xs text-slate-500">
                        Official moments, stage banners, and prototype highlights. Click any photo to expand.
                      </p>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      {eventGalleryPhotos.length} Photos
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {eventGalleryPhotos.map((img, idx) => (
                      <div
                        key={img.id}
                        onClick={() => {
                          setGalleryLightboxIndex(idx);
                          setGalleryLightboxOpen(true);
                        }}
                        className="rounded-md overflow-hidden border border-[#E2E8F0] bg-slate-100 aspect-[4/3] relative group cursor-pointer shadow-xs hover:shadow-md transition-all"
                      >
                        <ProtectedImage
                          src={img.url}
                          alt={img.caption || img.title || 'Event photograph'}
                          className="w-full h-full object-cover"
                          showWatermark={true}
                        />
                        <div className="absolute top-2 left-2 z-20 pointer-events-none">
                          {img.mediaType === 'promotional_asset' ? (
                            <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-sky-950/80 text-sky-200 border border-sky-600/50 backdrop-blur-xs font-semibold shadow-xs">
                              Poster / Asset
                            </span>
                          ) : (
                            <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-200 border border-emerald-600/50 backdrop-blur-xs font-semibold shadow-xs">
                              Retrospective Photo
                            </span>
                          )}
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2.5 z-20 pointer-events-none">
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-white bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs">
                            <Maximize2 className="h-3 w-3" /> Expand
                          </span>
                        </div>
                        {img.caption && (
                          <div className="absolute inset-x-0 bottom-0 bg-black/60 backdrop-blur-xs p-1.5 text-white text-[10px] text-center truncate group-hover:opacity-0 transition-opacity z-20 pointer-events-none">
                            {img.caption}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ecosystem Sponsors & Partners */}
              {event.sponsors && event.sponsors.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-xl font-bold text-[#1D3461] tracking-tight font-heading">Ecosystem Sponsors & Partners</h2>
                  <div className="flex flex-wrap items-center gap-4 p-5 rounded-md bg-white border border-[#E2E8F0] shadow-xs">
                    {event.sponsors.map((sp: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-slate-700">
                        {sp.logo_url && <Image src={sp.logo_url} alt={sp.name || 'Sponsor'} width={24} height={20} className="h-5 w-auto object-contain" unoptimized />}
                        <span>{sp.name || sp.organization}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* FAQs */}
              {event.faqs && event.faqs.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-xl font-bold text-[#1D3461] tracking-tight font-heading">Frequently Asked Questions</h2>
                  <div className="space-y-3">
                    {event.faqs.map((faq: any, i: number) => (
                      <div key={i} className="p-5 rounded-md bg-white border border-[#E2E8F0] space-y-1.5 shadow-xs">
                        <span className="text-sm font-bold text-[#1D3461] flex items-center gap-2 font-heading">
                          <HelpCircle className="h-4 w-4 text-[#437BC1] shrink-0" />
                          {faq.question}
                        </span>
                        <p className="text-xs text-slate-600 leading-relaxed pl-6">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Coordinators Contact */}
              {event.coordinators && (
                <div className="p-5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="text-slate-500 block font-semibold uppercase tracking-wider text-[10px]">
                      Organizing Committee
                    </span>
                    <span className="font-bold text-[#1D3461] text-sm mt-0.5 block font-heading">
                      {event.coordinators}
                    </span>
                  </div>
                  <Link 
                    href="/contact"
                    className="inline-flex items-center justify-center px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-white text-slate-700 hover:bg-slate-50 text-xs transition-colors"
                  >
                    Contact Desk
                  </Link>
                </div>
              )}

            </div>

            {/* Right 4 Columns: Sticky Registration Console */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 space-y-6">
                
                <Card className="border-[#E2E8F0] bg-white shadow-xs overflow-hidden">
                  <CardHeader className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Registration Status
                      </span>
                      {canRegister ? (
                        <Badge variant="teal" className="text-[10px]">Open</Badge>
                      ) : isFull ? (
                        <Badge variant="amber" className="text-[10px]">Full</Badge>
                      ) : (
                        <Badge variant="danger" className="text-[10px]">Closed</Badge>
                      )}
                    </div>
                    <CardTitle className="text-2xl font-black text-[#1D3461] pt-1">
                      {event.registration_fee_inr === 0 ? 'Free Entry' : `₹${event.registration_fee_inr}`}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-6">
                    <div className="space-y-3 text-xs text-slate-600">
                      <div className="flex items-start gap-2.5">
                        <Calendar className="h-4 w-4 text-[#437BC1] shrink-0 mt-0.5" />
                        <div>
                          <span className="block font-bold text-[#1D3461]">Event Date</span>
                          <span>{new Date(event.start_time).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="block font-bold text-[#1D3461]">Registration Deadline</span>
                          <span>{new Date(event.registration_deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <MapPin className="h-4 w-4 text-[#437BC1] shrink-0 mt-0.5" />
                        <div>
                          <span className="block font-bold text-[#1D3461]">Venue</span>
                          <span>{event.venue}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Trophy className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="block font-bold text-[#1D3461]">Prize Pool</span>
                          <span className="font-semibold text-amber-700">₹{event.prize_pool_inr.toLocaleString('en-IN')} Cash & Grants</span>
                        </div>
                      </div>
                    </div>

                    {/* Spots Meter */}
                    <div className="pt-3 border-t border-slate-100 space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-500 font-medium">
                        <span>Participants Enrolled</span>
                        <span className="font-semibold text-[#1D3461]">{event.current_registrations} / {event.max_registrations}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div 
                          className="h-full bg-[#1D3461] rounded-full"
                          style={{ width: `${Math.min(100, (event.current_registrations / event.max_registrations) * 100)}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-[#437BC1] font-semibold block text-right">
                        {Math.max(0, (event.max_registrations || 0) - (event.current_registrations || 0))} spots left
                      </span>
                    </div>

                    {/* Registration Trigger Button */}
                    <div className="pt-3">
                      {canRegister ? (
                        <Button 
                          variant="primary" 
                          size="lg" 
                          onClick={() => setIsRegisterModalOpen(true)}
                          className="w-full justify-center text-sm py-3 shadow-xs"
                        >
                          Register for {event.title}
                        </Button>
                      ) : isFull ? (
                        <Button 
                          variant="secondary" 
                          size="lg" 
                          onClick={() => setIsRegisterModalOpen(true)}
                          className="w-full justify-center text-sm py-3 text-amber-900 bg-amber-50 border-amber-200"
                        >
                          Join Waitlist
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="lg" 
                          disabled 
                          className="w-full justify-center text-sm py-3"
                        >
                          Registrations Closed
                        </Button>
                      )}
                    </div>

                    <p className="text-[11px] text-center text-slate-400 pt-1">
                      Verified HITAM students and external delegates accepted. Instant digital pass issued upon submission.
                    </p>
                  </CardContent>
                </Card>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          DYNAMIC REGISTRATION MODAL
      ========================================================================= */}
      <Modal
        isOpen={isRegisterModalOpen}
        onClose={() => {
          setIsRegisterModalOpen(false);
          setRegistrationSuccess(null);
          setFormError(null);
        }}
        maxWidth="xl"
      >
        {registrationSuccess ? (
          /* Confirmation Success Ticket with Discrete Watermark */
          <div className="text-center py-5 space-y-4 animate-scale-in">
            <div className="inline-flex p-3 rounded-full bg-teal-50 border border-teal-200 text-teal-700">
              <Check className="h-8 w-8" />
            </div>

            <div>
              <h3 className="text-2xl font-bold text-navy-900 font-heading">Registration Confirmed!</h3>
              <p className="mt-1 text-xs text-slate-600">
                Your entry for <strong>{event.title}</strong> has been secured in the EDC registry.
              </p>
            </div>

            {registrationSuccess.team ? (
              <div className="py-2">
                <DigitalEntryPass team={registrationSuccess.team} />
              </div>
            ) : (
            /* Visual Digital Ticket with Discrete Watermark */
            <div className="watermark-container relative p-5 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2.5 font-mono text-xs shadow-subtle overflow-hidden">
              <SensitiveWatermark 
                maskedIdentifier={registrationSuccess.lead.email.replace(/(.{2})(.*)(?=@)/, '$1***')}
                documentId={registrationSuccess.reg_code}
              />
              <div className="flex justify-between items-center border-b border-slate-200 pb-2 relative z-20">
                <span className="text-slate-500 uppercase font-sans font-semibold">Registration ID:</span>
                <span className="text-teal-700 font-bold text-sm">{registrationSuccess.reg_code}</span>
              </div>
              <div className="flex justify-between relative z-20">
                <span className="text-slate-500 font-sans">Applicant:</span>
                <span className="text-navy-900 font-semibold">{registrationSuccess.lead.name}</span>
              </div>
              <div className="flex justify-between relative z-20">
                <span className="text-slate-500 font-sans">College:</span>
                <span className="text-slate-700">{registrationSuccess.lead.college}</span>
              </div>
              {registrationSuccess.team_name && (
                <div className="flex justify-between relative z-20">
                  <span className="text-slate-500 font-sans">Team Name:</span>
                  <span className="text-amber-800 font-bold">{registrationSuccess.team_name}</span>
                </div>
              )}
              <div className="flex justify-between relative z-20">
                <span className="text-slate-500 font-sans">Timestamp:</span>
                <span className="text-slate-500">{new Date(registrationSuccess.timestamp).toLocaleString('en-IN')}</span>
              </div>

              {/* Digital Access Verification Barcode Box */}
              <div className="mt-3 p-2.5 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between relative z-20">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-white rounded-lg border border-slate-200">
                    <QrCode className="h-5 w-5 text-navy-900" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-navy-900 block leading-tight font-sans">Digital Entry Pass</span>
                    <span className="text-[10px] text-slate-500 font-sans">Campus Security & Gate Check-in</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(registrationSuccess.reg_code)}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold flex items-center gap-1 transition-colors font-sans"
                    title="Copy registration code"
                  >
                    {copiedCode === registrationSuccess.reg_code ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-teal-600" />
                        <span className="text-[10px] text-teal-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        <span className="text-[10px]">Copy ID</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintTicket}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold flex items-center gap-1 transition-colors font-sans"
                    title="Print confirmation ticket"
                  >
                    <Printer className="h-3.5 w-3.5 text-slate-500" />
                    <span className="text-[10px]">Print</span>
                  </button>
                </div>
              </div>
            </div>

            )}
            <div className="flex gap-2.5 pt-2">
              <Link 
                href="/dashboard" 
                className="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-md bg-[#1D3461] text-white hover:bg-[#174581] text-xs font-semibold transition-colors"
              >
                Go to Student Dashboard
              </Link>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsRegisterModalOpen(false);
                  setRegistrationSuccess(null);
                }}
                className="text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        ) : (
          /* Registration Form */
          <div>
            <div className="mb-5">
              <Badge variant="teal" className="mb-2">Official Registration</Badge>
              <h3 className="text-2xl font-bold text-navy-900 font-heading">{event.title}</h3>
              <p className="text-xs text-slate-500 mt-1">
                Fill in your candidate details. Confirmation pass is instantly issued upon submission.
              </p>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitRegistration} className="space-y-4">
              
              {/* Participation Format */}
              {event.is_team_event && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Participation Format
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRegType('individual')}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                        regType === 'individual'
                          ? 'bg-navy-900 text-white shadow-subtle'
                          : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                      }`}
                    >
                      Individual Delegate
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegType('team')}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                        regType === 'team'
                          ? 'bg-navy-900 text-white shadow-subtle'
                          : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                      }`}
                    >
                      Team (1 to {event.max_team_size} members)
                    </button>
                  </div>
                </div>
              )}

              {/* Team Name */}
              {regType === 'team' && (
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Team Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Innovators Club, Team Alpha"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-900"
                  />
                </div>
              )}

              {/* Primary Contact (Team Lead / Delegate) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Candidate full name"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Official / College Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="e.g. rollno@hitam.org"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Phone (WhatsApp) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    placeholder="+91 90000 00000"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    College *
                  </label>
                  <input
                    type="text"
                    required
                    value={leadCollege}
                    onChange={(e) => setLeadCollege(e.target.value)}
                    placeholder="HITAM, CBIT, etc."
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Department & Year *
                  </label>
                  <input
                    type="text"
                    required
                    value={leadDepartment}
                    onChange={(e) => setLeadDepartment(e.target.value)}
                    placeholder="CSE - 3rd Year"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-900"
                  />
                </div>
              </div>

              {/* Dynamic Additional Team Members */}
              {regType === 'team' && (
                <div className="pt-2 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-navy-900 uppercase tracking-wider font-heading">
                      Additional Team Members ({members.length} added)
                    </span>
                    {members.length < (event.max_team_size - 1) && (
                      <button
                        type="button"
                        onClick={handleAddMember}
                        className="text-xs text-teal-700 hover:text-teal-900 font-semibold"
                      >
                        + Add Member
                      </button>
                    )}
                  </div>

                  {members.map((member, mIdx) => (
                    <div key={mIdx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 relative">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-600">
                          Member {mIdx + 2}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(mIdx)}
                          className="text-[11px] text-red-600 hover:text-red-800 font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Member Name"
                          value={member.name}
                          onChange={(e) => handleMemberChange(mIdx, 'name', e.target.value)}
                          className="p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                        />
                        <input
                          type="email"
                          placeholder="Member Email"
                          value={member.email}
                          onChange={(e) => handleMemberChange(mIdx, 'email', e.target.value)}
                          className="p-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isSubmitting}
                  className="text-xs px-6"
                >
                  Submit Registration
                </Button>
              </div>

            </form>
          </div>
        )}
      </Modal>

      {/* Lightbox Modal */}
      <EventGalleryLightbox
        isOpen={galleryLightboxOpen}
        items={eventGalleryPhotos}
        initialIndex={galleryLightboxIndex}
        onClose={() => setGalleryLightboxOpen(false)}
      />

    </div>
  );
}
