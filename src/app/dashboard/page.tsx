'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SensitiveWatermark } from '@/components/security/SensitiveWatermark';
import { DigitalEntryPass } from '@/components/events/DigitalEntryPass';
import { 
  getMakerspaceBookings, 
  createMakerspaceBooking, 
  cancelMakerspaceBooking, 
  MakerspaceBooking,
  getBuilderProfiles, 
  saveBuilderProfile, 
  BuilderProfile,
  getMakerspaceBays,
  getEventTeams,
  joinEventTeam,
  getPitches,
  StudentPitch,
  EventTeam
} from '@/lib/data-store';
import { 
  UserCircle, 
  Calendar, 
  Sparkles, 
  Rocket, 
  BellRing, 
  QrCode, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Printer,
  Copy,
  Check,
  FileText,
  Users,
  Cpu,
  Layers,
  Award,
  Send,
  X,
  Search,
  Filter,
  CheckCircle
} from 'lucide-react';

export default function StudentDashboardPage() {
  const [activeTab, setActiveTab] = React.useState<'events' | 'teams' | 'startups' | 'makerspace' | 'matchmaking' | 'notifications'>('events');
  
  // Loaded user state
  const [registrations, setRegistrations] = React.useState<any[]>([]);
  const [myTeams, setMyTeams] = React.useState<EventTeam[]>([]);
  const [startups, setStartups] = React.useState<any[]>([]);
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  // Join Team state
  const [joinTeamCodeInput, setJoinTeamCodeInput] = React.useState('');
  const [isJoiningTeam, setIsJoiningTeam] = React.useState(false);
  const [joinTeamFeedback, setJoinTeamFeedback] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  // Makerspace bookings state
  const [bookings, setBookings] = React.useState<MakerspaceBooking[]>([]);
  const [isBookingModalOpen, setIsBookingModalOpen] = React.useState(false);
  const [selectedBayId, setSelectedBayId] = React.useState('bay-1');
  const [bookingDate, setBookingDate] = React.useState('');
  const [bookingSlot, setBookingSlot] = React.useState('14:00 - 17:00');
  const [bookingPurpose, setBookingPurpose] = React.useState('');

  // Builder profiles & Co-Founder state
  const [builders, setBuilders] = React.useState<BuilderProfile[]>([]);
  const [builderSkillFilter, setBuilderSkillFilter] = React.useState('All');
  const [selectedBuilderForApply, setSelectedBuilderForApply] = React.useState<BuilderProfile | null>(null);
  const [applyMessage, setApplyMessage] = React.useState('');
  const [applySuccess, setApplySuccess] = React.useState(false);

  // Edit My Profile Modal State
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = React.useState(false);
  const [myHeadline, setMyHeadline] = React.useState('Student Builder & Hardware Prototyper');
  const [mySkillsInput, setMySkillsInput] = React.useState('');
  const [myLookingForInput, setMyLookingForInput] = React.useState('');
  const [myBio, setMyBio] = React.useState('');

  const [userProfile, setUserProfile] = React.useState({
    fullName: 'Student Innovator',
    role: 'Student Innovator',
    college: 'HITAM Hyderabad',
    department: 'Engineering & Technology',
    email: '',
    rollNo: '',
    initials: 'SI'
  });
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [isMounted, setIsMounted] = React.useState(false);

  const loadData = React.useCallback(() => {
    // 1. Synchronize Profile
    const savedUser = typeof window !== 'undefined' ? localStorage.getItem('edc_current_user') : null;
    let currentEmail = '';
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser);
        const name = u.fullName || u.name || 'Student Innovator';
        currentEmail = u.email || '';
        const parts = name.split(' ').filter(Boolean);
        const initials = parts.length > 1 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : (name.slice(0, 2).toUpperCase() || 'SI');
        setUserProfile({
          fullName: name,
          role: u.role === 'admin' ? 'Super Administrator' : 'Student Innovator',
          college: u.college || 'HITAM Hyderabad',
          department: u.department ? `${u.department} (${u.graduationYear || 2026})` : 'Engineering & Technology',
          email: currentEmail,
          rollNo: u.rollNo || (currentEmail ? currentEmail.split('@')[0].toUpperCase() : ''),
          initials: initials
        });
        setIsLoggedIn(true);
      } catch {}
    } else {
      setIsLoggedIn(false);
    }

    // 2. Load my registrations & event teams
    const allTeams = getEventTeams();
    const myFilteredTeams = currentEmail 
      ? allTeams.filter(t => 
          (t.leadEmail && t.leadEmail.toLowerCase() === currentEmail.toLowerCase()) ||
          (t.members && t.members.some(m => (m.email && m.email.toLowerCase() === currentEmail.toLowerCase()) || (m.rollNo && currentEmail.split('@')[0] && m.rollNo.toUpperCase() === currentEmail.split('@')[0].toUpperCase())))
        )
      : [];
    setMyTeams(myFilteredTeams);

    let savedRegs: any[] = [];
    try {
      if (typeof window !== 'undefined') {
        savedRegs = JSON.parse(localStorage.getItem('edc_my_registrations') || '[]');
      }
    } catch {}
    setRegistrations(savedRegs);

    // 3. Load Startups & Tractions (Clean state from Supabase / pitches, ZERO mock items)
    const allPitches = getPitches();
    const myPitches = currentEmail ? allPitches.filter((p: StudentPitch) => p.lead_email?.toLowerCase() === currentEmail.toLowerCase()) : [];
    let savedStartups: any[] = [];
    try {
      if (typeof window !== 'undefined') {
        savedStartups = JSON.parse(localStorage.getItem('edc_my_startups') || '[]');
      }
    } catch {}
    
    const combinedStartups = [...savedStartups, ...myPitches.map((p: StudentPitch) => ({
      id: p.id,
      name: p.name,
      tagline: p.tagline,
      problem: p.problem,
      solution: p.solution,
      sector: p.sector,
      stage: p.stage,
      status: p.status,
      allocated_bay: p.allocated_bay || 'Pending Allocation',
      seed_grant_inr: p.seed_grant_inr || 0,
      created_at: p.created_at,
    }))];
    
    setStartups(combinedStartups);

    // 4. Load Makerspace Bookings
    setBookings(currentEmail ? getMakerspaceBookings(currentEmail) : []);

    // 5. Load Builder Profiles
    setBuilders(getBuilderProfiles());
  }, []);

  React.useEffect(() => {
    setIsMounted(true);
    setBookingDate((prev) => prev || new Date(Date.now() + 86400000).toISOString().slice(0, 10));
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, [loadData]);

  // Handle Joining an Event Team by Code
  const handleJoinTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinTeamCodeInput.trim().toUpperCase();
    if (!code) return;
    setIsJoiningTeam(true);
    setJoinTeamFeedback(null);
    try {
      const res = await joinEventTeam(code, {
        name: userProfile.fullName || 'Student Innovator',
        email: userProfile.email || 'student@hitam.org',
        rollNo: userProfile.rollNo || '',
        department: userProfile.department?.split(' ')[0] || 'CSE',
      });
      if (res.success) {
        setJoinTeamFeedback({ type: 'success', message: `Successfully joined ${res.team?.teamName || 'the team'}!` });
        setJoinTeamCodeInput('');
        loadData();
      } else {
        setJoinTeamFeedback({ type: 'error', message: res.error || res.message || 'Failed to join team.' });
      }
    } catch (err: any) {
      setJoinTeamFeedback({ type: 'error', message: err.message || 'Error joining team.' });
    } finally {
      setIsJoiningTeam(false);
    }
  };

  // Handle New Bay Booking
  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingPurpose.trim()) return;

    const allBays = getMakerspaceBays();
    const targetBay = allBays.find(b => b.id === selectedBayId) || allBays[0];

    createMakerspaceBooking({
      userName: userProfile.fullName,
      userEmail: userProfile.email,
      bayId: selectedBayId,
      bayName: targetBay?.name || 'Makerspace Bay',
      date: bookingDate,
      timeSlot: bookingSlot,
      purpose: bookingPurpose.trim(),
    });

    setIsBookingModalOpen(false);
    setBookingPurpose('');
    loadData();
  };

  const handleCancelBooking = (bookingId: string) => {
    if (confirm('Cancel this makerspace lab reservation?')) {
      cancelMakerspaceBooking(bookingId);
      loadData();
    }
  };

  // Handle Save My Builder Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const skills = mySkillsInput.split(',').map(s => s.trim()).filter(Boolean);
    const lookingFor = myLookingForInput.split(',').map(s => s.trim()).filter(Boolean);

    saveBuilderProfile({
      fullName: userProfile.fullName,
      email: userProfile.email,
      rollNo: userProfile.rollNo,
      department: userProfile.department,
      headline: myHeadline,
      skills,
      lookingFor,
      bio: myBio,
      isOpenToCollaborate: true,
    });

    setIsEditProfileModalOpen(false);
    loadData();
  };

  // Handle Apply to Builder
  const handleSendCollaboration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBuilderForApply) return;

    let existingCollabs: any[] = [];
    try {
      if (typeof window !== 'undefined') {
        existingCollabs = JSON.parse(localStorage.getItem('edc_collab_requests') || '[]');
      }
    } catch {}
    existingCollabs.unshift({
      id: `collab-${Date.now()}`,
      builder_id: selectedBuilderForApply.id,
      builder_name: selectedBuilderForApply.fullName,
      builder_email: selectedBuilderForApply.email,
      applicant_name: userProfile.fullName,
      applicant_email: userProfile.email,
      applicant_roll: userProfile.rollNo,
      message: applyMessage.trim() || 'Excited to collaborate on technical prototyping at HITAM Makerspace.',
      timestamp: new Date().toISOString(),
    });
    try {
      localStorage.setItem('edc_collab_requests', JSON.stringify(existingCollabs));
    } catch {}

    setApplySuccess(true);
    setTimeout(() => {
      setApplySuccess(false);
      setSelectedBuilderForApply(null);
      setApplyMessage('');
    }, 1800);
  };

  const filteredBuilders = builders.filter(b => {
    if (builderSkillFilter === 'All') return true;
    return (b.skills || []).some((s) => s.toLowerCase().includes(builderSkillFilter.toLowerCase()));
  });

  if (!isMounted) {
    return (
      <div className="edc-aurora-surface bg-[#070D10] text-[#E4ECEF] min-h-screen pb-24 font-sans flex items-center justify-center p-8">
        <div className="flex items-center gap-3 font-mono text-xs text-slate-500">
          <div className="h-4 w-4 border-2 border-slate-300 border-t-[#1D3461] rounded-full animate-spin" />
          <span>Synchronizing student workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div suppressHydrationWarning className="edc-aurora-surface bg-[#070D10] text-[#E4ECEF] min-h-screen pb-24 font-sans">
      
      {/* Dashboard Top Banner (Aurora Deep Teal Canvas) */}
      <section className="py-9 border-b border-white/15 bg-[#102F35] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <Image
                unoptimized
                src="/images/brand/edc-logo-white.png"
                alt="EDC HITAM Official Logo"
                width={116}
                height={54}
                className="h-8 w-auto object-contain shrink-0"
                priority
              />
              <div className="h-5 w-px bg-white/20 hidden sm:block" aria-hidden="true" />
              <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#D5A45D] font-semibold">
                Student &amp; Founder Workspace
              </span>
            </div>
            <span className="text-[11px] font-mono text-[#F5F2E9]/75 hidden sm:inline">
              HITAM Hyderabad · Accredited Innovation Cell
            </span>
          </div>

          {(!isMounted || !isLoggedIn) && (
            <div suppressHydrationWarning className="bg-[#15191A]/65 border border-[#D5A45D]/40 text-[#F5F2E9] px-4 py-3 rounded-2xl mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span>You are currently viewing the guest portal. Sign in with your college account to view personalized conclave tickets and lab bay schedules.</span>
              <Link href="/auth/login" className="font-semibold underline text-[#D5A45D] hover:text-white shrink-0">
                Sign In to College Account →
              </Link>
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            
            <div className="flex items-center gap-4">
              <div suppressHydrationWarning className="h-16 w-16 rounded-2xl bg-[#15191A]/75 border border-[#D5A45D]/45 flex items-center justify-center text-[#F5F2E9] font-bold text-2xl shadow-sm shrink-0">
                {userProfile.initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 suppressHydrationWarning className="text-xl sm:text-2xl font-semibold text-white font-heading tracking-tight">
                    {userProfile.fullName}
                  </h1>
                  <span suppressHydrationWarning className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#65A88A]/20 text-[#65A88A] border border-[#65A88A]/40">
                    {userProfile.role}
                  </span>
                  <span suppressHydrationWarning className="text-[10px] font-mono text-[#F5F2E9]/70 font-semibold">
                    [{userProfile.rollNo}]
                  </span>
                </div>
                <p suppressHydrationWarning className="text-xs text-[#F5F2E9]/75 mt-1 font-mono">
                  {userProfile.college} · {userProfile.department} · {userProfile.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsEditProfileModalOpen(true)}
                className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-full cursor-pointer inline-flex items-center gap-1.5 transition-colors"
              >
                <UserCircle className="h-3.5 w-3.5 text-[#65A88A]" />
                <span>Edit Builder Profile</span>
              </button>

              <button
                type="button"
                onClick={() => setIsBookingModalOpen(true)}
                className="px-4 py-2 text-xs font-semibold text-[#15191A] bg-[#65A88A] hover:bg-[#57967A] rounded-full cursor-pointer inline-flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Cpu className="h-3.5 w-3.5" />
                <span>Book Lab Bay</span>
              </button>

              <Link
                href="/startups/submit"
                className="px-4 py-2 text-xs font-semibold text-[#15191A] bg-white hover:bg-[#F5F2E9] rounded-full cursor-pointer inline-flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D5A45D]" />
                <span>Submit Pitch</span>
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* Tabs Navigation (Clean Editorial Bar) */}
      <section className="border-b border-[#E2E8F0] bg-white sticky top-20 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-5 sm:gap-7 overflow-x-auto">
            <button
              onClick={() => setActiveTab('events')}
              className={`py-3.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'events'
                  ? 'border-[#102F35] text-[#1D3461]'
                  : 'border-transparent text-slate-500 hover:text-[#1D3461]'
              }`}
            >
              <TicketIcon className="h-3.5 w-3.5" />
              <span>Passes</span>
              <span suppressHydrationWarning className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-slate-600">
                {myTeams.length || registrations.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('teams')}
              className={`py-3.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'teams'
                  ? 'border-[#102F35] text-[#1D3461]'
                  : 'border-transparent text-slate-500 hover:text-[#1D3461]'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>My Teams</span>
              <span suppressHydrationWarning className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-slate-600">
                {myTeams.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('startups')}
              className={`py-3.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'startups'
                  ? 'border-[#102F35] text-[#1D3461]'
                  : 'border-transparent text-slate-500 hover:text-[#1D3461]'
              }`}
            >
              <Rocket className="h-3.5 w-3.5" />
              <span>Ventures</span>
              <span suppressHydrationWarning className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-slate-600">
                {startups.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('makerspace')}
              className={`py-3.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'makerspace'
                  ? 'border-[#102F35] text-[#1D3461]'
                  : 'border-transparent text-slate-500 hover:text-[#1D3461]'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Makerspace</span>
              <span suppressHydrationWarning className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-slate-600">
                {bookings.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('matchmaking')}
              className={`py-3.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'matchmaking'
                  ? 'border-[#102F35] text-[#1D3461]'
                  : 'border-transparent text-slate-500 hover:text-[#1D3461]'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Matchmaking</span>
              <span suppressHydrationWarning className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-slate-600">
                {builders.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('notifications')}
              className={`py-3.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'notifications'
                  ? 'border-[#102F35] text-[#1D3461]'
                  : 'border-transparent text-slate-500 hover:text-[#1D3461]'
              }`}
            >
              <BellRing className="h-3.5 w-3.5" />
              <span>Advisories</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* =====================================================================
              TAB 1: CONCLAVE PASSES & GATE PASSES
          ===================================================================== */}
          {activeTab === 'events' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#1D3461] font-heading">
                    Official Conclave Entry Passes & Digital QR
                  </h2>
                  <p className="text-xs text-slate-500">
                    High-contrast credentials required for gate admittance at HITAM Green Campus Concourse.
                  </p>
                </div>
                <Link
                  href="/events/concept-fusion-2026"
                  className="px-3 py-1.5 text-xs font-semibold text-[#1D3461] bg-white border border-[#E2E8F0] rounded hover:bg-slate-50 cursor-pointer inline-block"
                >
                  Browse Flagship Events
                </Link>
              </div>

              {myTeams.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {myTeams.map((team) => (
                    <div key={team.id} className="space-y-3">
                      <DigitalEntryPass team={team} />
                    </div>
                  ))}
                </div>
              ) : registrations.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {registrations.map((reg, idx) => (
                    <div key={idx} className="bg-white border border-[#E2E8F0] rounded-md p-5 shadow-xs space-y-3">
                      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
                        <div>
                          <div className="text-[10px] font-mono uppercase text-[#5A83B5] font-bold">
                            Accredited Entry Ticket
                          </div>
                          <h3 className="text-base font-bold text-[#1D3461]">
                            {reg.event_title || 'Concept Fusion 2026'}
                          </h3>
                        </div>
                        <span className="font-mono text-xs font-bold px-2 py-0.5 bg-slate-100 rounded border border-slate-200">
                          {reg.reg_code}
                        </span>
                      </div>

                      <div className="text-xs space-y-1 text-slate-600">
                        <div>Candidate: <strong className="text-slate-800">{reg.lead_name || userProfile.fullName}</strong></div>
                        <div>College: <strong>HITAM Autonomous</strong></div>
                        <div>Venue: <strong>Green Campus Auditorium & Makerspace</strong></div>
                      </div>

                      <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between">
                        <span className="text-[11px] font-mono text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          CONFIRMED IN REGISTRY
                        </span>
                        <Link 
                          href={`/events/pass/${encodeURIComponent(reg.reg_code)}`}
                          className="text-xs font-bold text-[#437BC1] hover:underline"
                        >
                          View Full Pass →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-[#E2E8F0] rounded-md p-12 text-center max-w-md mx-auto space-y-3">
                  <TicketIcon className="h-10 w-10 text-slate-400 mx-auto" />
                  <h3 className="text-base font-bold text-slate-800 font-heading">No Active Passes</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    You haven&apos;t registered for Concept Fusion 2026 or idea validation camps yet.
                  </p>
                  <Link
                    href="/events/concept-fusion-2026"
                    className="inline-block mt-2 px-4 py-2 text-xs font-bold text-white bg-[#1D3461] hover:bg-[#174581] rounded text-center"
                  >
                    Register Your Team Now
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* =====================================================================
              TAB 2: MY TEAMS & COLLABORATIONS
          ===================================================================== */}
          {activeTab === 'teams' && (
            <div className="space-y-6">
              
              {/* Header with Title & Summary */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E2E8F0]">
                <div>
                  <h2 className="text-lg font-bold text-[#1D3461] font-heading flex items-center gap-2">
                    <Users className="h-5 w-5 text-[#437BC1]" />
                    My Teams & Registered Rosters
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage your event teams, share invite codes with collaborators, and track official registration verification.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href="/events"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1D3461] hover:bg-[#174581] text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Register New Team
                  </Link>
                </div>
              </div>

              {/* Join Existing Team Card */}
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-5">
                <form onSubmit={handleJoinTeamSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="flex-1">
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Have a Team Code? Join Your Teammates
                    </label>
                    <input
                      type="text"
                      value={joinTeamCodeInput}
                      onChange={(e) => setJoinTeamCodeInput(e.target.value.toUpperCase())}
                      placeholder="e.g. EDC-CF84"
                      className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded text-xs font-mono uppercase tracking-wider text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#102F35]"
                    />
                  </div>
                  <div className="sm:self-end">
                    <Button
                      type="submit"
                      variant="steel-primary"
                      size="sm"
                      disabled={isJoiningTeam || !joinTeamCodeInput.trim()}
                      className="w-full sm:w-auto text-xs font-mono h-[38px] px-5"
                    >
                      {isJoiningTeam ? 'Joining...' : 'Join Roster →'}
                    </Button>
                  </div>
                </form>

                {joinTeamFeedback && (
                  <div className={`mt-3 p-3 rounded text-xs flex items-center gap-2 font-mono ${
                    joinTeamFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
                  }`}>
                    {joinTeamFeedback.type === 'success' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                    )}
                    <span>{joinTeamFeedback.message}</span>
                  </div>
                )}
              </div>

              {/* Teams List */}
              {myTeams.length === 0 ? (
                <div className="p-10 border border-dashed border-[#CBD5E1] rounded-lg bg-white text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                    <Users className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-bold text-[#1D3461] font-heading">No Teams Joined Yet</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    You haven&apos;t formed or joined a project team yet. Register for an upcoming conclave to create a team or enter a team code above to join your friends.
                  </p>
                  <div className="pt-2 flex items-center justify-center gap-3">
                    <Link
                      href="/events"
                      className="px-4 py-2 text-xs font-bold text-white bg-[#1D3461] hover:bg-[#174581] rounded text-center transition-colors shadow-xs"
                    >
                      Explore Upcoming Events
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {myTeams.map((team) => {
                    const isUserLead = userProfile.email && team.leadEmail && userProfile.email.toLowerCase() === team.leadEmail.toLowerCase();
                    return (
                      <Card key={team.id} className="border-[#E2E8F0] shadow-xs overflow-hidden">
                        {/* Team Card Header */}
                        <div className="p-5 bg-gradient-to-r from-[#F8FAFC] to-white border-b border-[#E2E8F0] flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <h3 className="text-base font-bold text-[#1D3461] font-heading">
                                {team.teamName}
                              </h3>
                              <Badge variant="outline" className="text-[10px] bg-white font-mono border-[#CBD5E1]">
                                {team.track || 'General Track'}
                              </Badge>
                              {team.checkedIn ? (
                                <Badge className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300">
                                  ✓ Admitted at Gate
                                </Badge>
                              ) : (
                                <Badge className="text-[10px] bg-blue-50 text-[#174581] border border-blue-200">
                                  Confirmed Registration
                                </Badge>
                              )}
                              {isUserLead && (
                                <Badge className="text-[10px] bg-amber-50 text-amber-900 border border-amber-300">
                                  ★ Team Lead
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              Registered for: <strong className="text-slate-700">{team.eventName}</strong> · Created {new Date(team.createdAt).toLocaleDateString()}
                            </p>
                          </div>

                          {/* Invite Code Box */}
                          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded border border-[#E2E8F0] shadow-xs">
                            <span className="text-[10px] uppercase font-mono text-slate-400 font-bold">Invite Code:</span>
                            <code className="text-xs font-mono font-bold text-[#1D3461] tracking-wider">
                              {team.inviteCode}
                            </code>
                            <button
                              type="button"
                              onClick={() => {
                                if (typeof navigator !== 'undefined') {
                                  navigator.clipboard.writeText(team.inviteCode);
                                  setCopiedCode(team.inviteCode);
                                  setTimeout(() => setCopiedCode(null), 2000);
                                }
                              }}
                              className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-800 transition-colors"
                              title="Copy Invite Code"
                            >
                              {copiedCode === team.inviteCode ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Team Roster Table */}
                        <div className="p-5">
                          <h4 className="text-xs font-bold font-mono uppercase text-slate-500 tracking-wider mb-3">
                            Team Roster ({1 + (team.members?.length || 0)} Members)
                          </h4>

                          <div className="border border-[#E2E8F0] rounded overflow-hidden">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] font-mono uppercase text-slate-500">
                                <tr>
                                  <th className="py-2.5 px-4 font-bold">Role</th>
                                  <th className="py-2.5 px-4 font-bold">Member Name</th>
                                  <th className="py-2.5 px-4 font-bold">Email</th>
                                  <th className="py-2.5 px-4 font-bold">Roll / Dept</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#E2E8F0] text-slate-700">
                                {/* Team Lead Row */}
                                <tr className="bg-amber-50/20 font-medium">
                                  <td className="py-2.5 px-4">
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded font-mono">
                                      Team Lead
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-4 font-bold text-[#1D3461]">
                                    {team.leadName}
                                  </td>
                                  <td className="py-2.5 px-4 font-mono text-slate-500">
                                    {team.leadEmail}
                                  </td>
                                  <td className="py-2.5 px-4 font-mono text-slate-500">
                                    {team.leadRollNo || '—'}
                                  </td>
                                </tr>

                                {/* Additional Members */}
                                {(team.members || []).map((m, idx) => (
                                  <tr key={m.id || idx} className="hover:bg-slate-50/50">
                                    <td className="py-2.5 px-4">
                                      <span className="text-[10px] text-slate-500 font-mono">
                                        Member #{idx + 2}
                                      </span>
                                    </td>
                                    <td className="py-2.5 px-4 font-semibold text-slate-800">
                                      {m.name}
                                    </td>
                                    <td className="py-2.5 px-4 font-mono text-slate-500">
                                      {m.email || '—'}
                                    </td>
                                    <td className="py-2.5 px-4 font-mono text-slate-500">
                                      {m.rollNo || m.department || '—'}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* Footer Actions */}
                          <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs">
                            <span className="text-slate-400 text-[11px] font-mono">
                              Share code <strong className="text-slate-700">{team.inviteCode}</strong> with teammates to join. Max 4 builders.
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setActiveTab('events')}
                                className="px-3 py-1.5 border border-[#CBD5E1] rounded text-[#1D3461] hover:bg-[#F8FAFC] font-mono font-medium transition-colors"
                              >
                                View Conclave Pass →
                              </button>
                              <Link
                                href={`/events/${team.eventId || 'concept-fusion-2026'}`}
                                className="px-3 py-1.5 bg-[#1D3461] hover:bg-[#174581] text-white rounded font-mono font-semibold transition-colors shadow-xs"
                              >
                                Event Guide →
                              </Link>
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}

            </div>
          )}

          {/* =====================================================================
              TAB 3: VENTURE TRACTION & MILESTONES TRACKER
          ===================================================================== */}
          {activeTab === 'startups' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#1D3461] font-heading">
                    Venture Milestone & Traction Tracker
                  </h2>
                  <p className="text-xs text-slate-500">
                    Institutional IP progress, Technology Readiness Levels (TRL), and seed disbursement logging.
                  </p>
                </div>
                <Link
                  href="/startups/submit"
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-[#1D3461] hover:bg-[#174581] rounded cursor-pointer inline-flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Venture Pitch</span>
                </Link>
              </div>

              {startups.length > 0 ? (
                startups.map((st, idx) => (
                <div key={st.id || idx} className="bg-white border border-[#E2E8F0] rounded-md p-6 space-y-6 shadow-2xs">
                  {/* Top Venture Strip */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#174581]/10 text-[#174581] border border-[#174581]/20">
                          {st.sector || 'DeepTech & Hardware'}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {st.stage || 'Incubated Venture'}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-[#1D3461] font-heading mt-1">{st.name}</h3>
                      <p className="text-xs text-[#437BC1] font-medium">{st.tagline}</p>
                    </div>

                    <div className="text-left sm:text-right">
                      <div className="text-xs font-mono font-bold text-slate-600">Assigned Facility:</div>
                      <div className="text-xs font-semibold text-[#1D3461] mt-0.5">
                        {st.allocated_bay || 'Green Campus Makerspace Bay 01'}
                      </div>
                    </div>
                  </div>

                  {/* 4-KPI Metric Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-center">
                      <div className="text-[10px] font-mono uppercase text-slate-500 font-bold">Readiness Level</div>
                      <div className="text-base font-bold font-mono text-[#1D3461] mt-0.5">
                        {st.trl_level || 'TRL 5'}
                      </div>
                      <div className="text-[9px] text-slate-400">Campus Field Tested</div>
                    </div>

                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-center">
                      <div className="text-[10px] font-mono uppercase text-slate-500 font-bold">Seed Capital Disbursed</div>
                      <div className="text-base font-bold font-mono text-emerald-600 mt-0.5">
                        ₹{(st.grant_raised_inr ?? st.seed_grant_inr ?? 0).toLocaleString('en-IN')}
                      </div>
                      <div className="text-[9px] text-emerald-700 font-medium">Non-Dilutive Grant</div>
                    </div>

                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-center">
                      <div className="text-[10px] font-mono uppercase text-slate-500 font-bold">Patents / Prior Art</div>
                      <div className="text-base font-bold font-mono text-[#437BC1] mt-0.5">
                        {st.patents_filed ?? 0} Filed
                      </div>
                      <div className="text-[9px] text-slate-400">Indian Patent Office</div>
                    </div>

                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-center">
                      <div className="text-[10px] font-mono uppercase text-slate-500 font-bold">Pilot Deployments</div>
                      <div className="text-base font-bold font-mono text-[#174581] mt-0.5">
                        {st.pilots_deployed ?? 0} Deployed
                      </div>
                      <div className="text-[9px] text-slate-400">HITAM Botanical Farm</div>
                    </div>
                  </div>

                  {/* TRL Progress Stepper (Architectural Horizontal Bar) */}
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-slate-700 uppercase">Technology Readiness Pathway (TRL 1–9)</span>
                      <span className="text-[#437BC1] font-bold">Stage: TRL 5 (System Prototype Validation)</span>
                    </div>

                    <div className="grid grid-cols-9 gap-1 text-center font-mono text-[9px]">
                      {[
                        { lvl: 'TRL 1', title: 'Basic Principles' },
                        { lvl: 'TRL 2', title: 'Tech Concept' },
                        { lvl: 'TRL 3', title: 'PoC Lab' },
                        { lvl: 'TRL 4', title: 'Component Bench' },
                        { lvl: 'TRL 5', title: 'Relevant Env' },
                        { lvl: 'TRL 6', title: 'Demo Model' },
                        { lvl: 'TRL 7', title: 'Field Pilot' },
                        { lvl: 'TRL 8', title: 'Commercial Cert' },
                        { lvl: 'TRL 9', title: 'Scale Production' },
                      ].map((item, stepIdx) => (
                        <div
                          key={item.lvl}
                          className={`p-1.5 rounded border transition-all ${
                            stepIdx < 5
                              ? 'bg-[#1D3461] border-[#1D3461] text-white font-bold'
                              : 'bg-white border-[#E2E8F0] text-slate-400'
                          }`}
                        >
                          <div>{item.lvl}</div>
                          <div className="truncate text-[8px] mt-0.5 hidden sm:block">{item.title}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Problem & Solution Architecture */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                    <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded">
                      <div className="font-bold text-[#1D3461] uppercase font-mono text-[10px] mb-1">Problem Statement</div>
                      <p className="text-slate-600 leading-relaxed">{st.problem}</p>
                    </div>
                    <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded">
                      <div className="font-bold text-[#1D3461] uppercase font-mono text-[10px] mb-1">Solution Architecture</div>
                      <p className="text-slate-600 leading-relaxed">{st.solution || st.tagline}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white border border-[#E2E8F0] rounded-md p-12 text-center max-w-md mx-auto space-y-3">
                <Rocket className="h-10 w-10 text-slate-400 mx-auto" />
                <h3 className="text-base font-bold text-slate-800 font-heading">No Incubated Ventures Yet</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  You haven&apos;t submitted a venture pitch or your pitch is currently under review by the EDC screening committee.
                </p>
                <Link
                  href="/startups/submit"
                  className="inline-block mt-2 px-4 py-2 text-xs font-bold text-white bg-[#1D3461] hover:bg-[#174581] rounded cursor-pointer text-center"
                >
                  Submit Venture Pitch
                </Link>
              </div>
            )}
          </div>
        )}

          {/* =====================================================================
              TAB 3: 24/7 MAKERSPACE LAB & PATENT CLINIC BOOKINGS
          ===================================================================== */}
          {activeTab === 'makerspace' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#1D3461] font-heading">
                    24/7 Green Makerspace & Patent Legal Clinic
                  </h2>
                  <p className="text-xs text-slate-500">
                    Book dedicated fabrication slots, high-speed PCB routers, 3D printers, and IP patent drafting sessions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsBookingModalOpen(true)}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-[#437BC1] hover:bg-[#376996] rounded cursor-pointer inline-flex items-center gap-1 shadow-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Reserve Bay Slot</span>
                </button>
              </div>

              {/* Bay Facilities Overview Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 bg-white border border-[#E2E8F0] rounded-md space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-[#437BC1] font-bold">Bay 01 & 06</div>
                  <h3 className="text-xs font-bold text-[#1D3461]">Rapid Prototyping & PCB Milling</h3>
                  <p className="text-[11px] text-slate-500">
                    FlashForge Guider II 3D printers, LPKF ProtoMat CNC, reflow ovens.
                  </p>
                </div>

                <div className="p-4 bg-white border border-[#E2E8F0] rounded-md space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-emerald-600 font-bold">Bay 02 & 04</div>
                  <h3 className="text-xs font-bold text-[#1D3461]">IoT Rig & AI Compute Cluster</h3>
                  <p className="text-[11px] text-slate-500">
                    LoRaWAN gateways, ESP32 telemetry stations, NVIDIA Jetson Xavier benches.
                  </p>
                </div>

                <div className="p-4 bg-white border border-[#E2E8F0] rounded-md space-y-1.5">
                  <div className="text-[10px] font-mono uppercase text-[#F59E0B] font-bold">Bay 05</div>
                  <h3 className="text-xs font-bold text-[#1D3461]">Patent & Prior Art Legal Clinic</h3>
                  <p className="text-[11px] text-slate-500">
                    Provisional patent drafting, novelty analysis with Dean Innovation.
                  </p>
                </div>
              </div>

              {/* Active Bookings Ledger */}
              <div className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden">
                <div className="p-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#1D3461] uppercase tracking-wider font-mono">
                    My Active Bay Reservations ({bookings.length})
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400">Green Campus Medchal</span>
                </div>

                {bookings.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400 font-mono">
                    No active lab bay reservations. Tap &quot;Reserve Bay Slot&quot; to book prototyping time.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0]">
                    {bookings.map((b) => (
                      <div key={b.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#1D3461]">{b.bayName}</span>
                            <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                              b.status === 'confirmed' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                : 'bg-slate-100 text-slate-500'
                            }`}>
                              {b.status.toUpperCase()}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-3 font-mono">
                            <span>Date: <strong className="text-slate-700">{b.date}</strong></span>
                            <span>Slot: <strong className="text-slate-700">{b.timeSlot}</strong></span>
                          </div>
                          <div className="text-[11px] text-slate-600 mt-1">
                            Purpose: {b.purpose}
                          </div>
                        </div>

                        <div>
                          {b.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => handleCancelBooking(b.id)}
                              className="px-2.5 py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded hover:bg-rose-100 cursor-pointer"
                            >
                              Cancel Booking
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 4: CO-FOUNDER MATCHMAKING & BUILDER DIRECTORY
          ===================================================================== */}
          {activeTab === 'matchmaking' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#1D3461] font-heading">
                    Student Founder & Builder Matchmaking
                  </h2>
                  <p className="text-xs text-slate-500">
                    Connect across CSE, ECE, and Mechanical disciplines to assemble multidisciplinary founding teams.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditProfileModalOpen(true)}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-[#1D3461] hover:bg-[#174581] rounded cursor-pointer inline-flex items-center gap-1.5 shadow-xs self-start sm:self-auto"
                >
                  <UserCircle className="h-3.5 w-3.5" />
                  <span>Update My Portfolio</span>
                </button>
              </div>

              {/* Skill Tag Filters */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold mr-1">Filter Stack:</span>
                {['All', 'Next.js', 'ESP32', 'CAD', 'AI/ML', 'ROS', 'LoRaWAN'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setBuilderSkillFilter(tag)}
                    className={`px-2.5 py-1 rounded text-xs font-mono transition-all cursor-pointer ${
                      builderSkillFilter === tag
                        ? 'bg-[#1D3461] text-white font-bold'
                        : 'bg-white border border-[#E2E8F0] text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Builders Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredBuilders.map((builder) => (
                  <div key={builder.id} className="bg-white border border-[#E2E8F0] rounded-md p-5 flex flex-col justify-between shadow-2xs space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-[#1D3461] font-heading">
                            {builder.fullName}
                          </h3>
                          <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                            {builder.department} · Class of {builder.yearOfStudy || 2026}
                          </p>
                        </div>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-bold">
                          OPEN TO TEAM
                        </span>
                      </div>

                      <p className="text-xs text-slate-700 font-medium line-clamp-2">
                        {builder.headline}
                      </p>

                      {/* Skills Tags */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {builder.skills.map((s, sIdx) => (
                          <span key={sIdx} className="text-[10px] font-mono bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-slate-600">
                            {s}
                          </span>
                        ))}
                      </div>

                      {/* Looking For */}
                      <div className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-[11px] text-slate-600">
                        <span className="font-bold text-[#1D3461] font-mono text-[10px] uppercase block">Seeking Co-Founders in:</span>
                        <span>{builder.lookingFor.join(' · ')}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#E2E8F0]">
                      <button
                        type="button"
                        onClick={() => setSelectedBuilderForApply(builder)}
                        className="w-full py-1.5 text-xs font-bold text-white bg-[#437BC1] hover:bg-[#376996] rounded cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <Send className="h-3 w-3" />
                        <span>Send Collaboration Invite</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 5: CAMPUS ADVISORIES & ANNOUNCEMENTS
          ===================================================================== */}
          {activeTab === 'notifications' && (
            <div className="space-y-4 max-w-3xl">
              <h2 className="text-lg font-bold text-[#1D3461] font-heading mb-2">
                Official Notices & Conclave Announcements
              </h2>
              
              <div className="p-5 rounded-md bg-white border border-[#E2E8F0] shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1D3461] flex items-center gap-1.5">
                    <BellRing className="h-3.5 w-3.5 text-[#437BC1]" />
                    Concept Fusion 2026: Team Registrations Active
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">March 2026 Conclave</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Flagship innovation conclave team builder with 6-character invite codes (e.g. EDC-CF84) is live. Maximum 4 delegates per team with real-time gate pass QR issuance.
                </p>
                <div className="pt-1">
                  <Link href="/events/concept-fusion-2026" className="text-xs font-bold text-[#437BC1] hover:underline">
                    View Conclave Details →
                  </Link>
                </div>
              </div>

              <div className="p-5 rounded-md bg-white border border-[#E2E8F0] shadow-2xs space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1D3461] flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                    Makerspace Hardware Bays Open 24/7 for Catalyst Startups
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Green Campus Medchal</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Registered student ventures can reserve 3D printers, IoT signal analyzers, and patent drafting slots via Tab 3. Coordinate with Dr. K. Rajeshwar (Chief Faculty Coordinator).
                </p>
              </div>
            </div>
          )}

        </div>
      </section>

      {/* =========================================================================
          MODAL 1: RESERVE MAKERSPACE LAB BAY
      ========================================================================= */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D3461]/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-md border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="p-4 bg-[#1D3461] text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-heading">Book Makerspace Prototyping Slot</h3>
                <p className="text-[10px] font-mono text-[#5A83B5]">HITAM Green Campus · Autonomous Fab Lab</p>
              </div>
              <button onClick={() => setIsBookingModalOpen(false)} className="p-1 rounded text-white/80 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Select Laboratory Bay *</label>
                <select
                  value={selectedBayId}
                  onChange={(e) => setSelectedBayId(e.target.value)}
                  className="w-full p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs text-slate-800"
                >
                  <option value="bay-1">Bay 01 — 3D Rapid Prototyping & Enclosures (FlashForge FDM)</option>
                  <option value="bay-2">Bay 02 — Embedded Systems & LoRaWAN Rigs (ESP32, Oscilloscopes)</option>
                  <option value="bay-3">Bay 03 — CleanTech & Battery Pack Testing</option>
                  <option value="bay-4">Bay 04 — AI Edge Compute Cluster (NVIDIA Jetson Xavier)</option>
                  <option value="bay-5">Bay 05 — Patent & Legal Clinic Consultation (Dean Innovation)</option>
                  <option value="bay-6">Bay 06 — Precision PCB Milling & Reflow (LPKF CNC)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Time Slot *</label>
                  <select
                    value={bookingSlot}
                    onChange={(e) => setBookingSlot(e.target.value)}
                    className="w-full p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs text-slate-800"
                  >
                    <option value="10:00 - 13:00">Morning (10:00 - 13:00)</option>
                    <option value="14:00 - 17:00">Afternoon (14:00 - 17:00)</option>
                    <option value="18:00 - 21:00">Evening Shift (18:00 - 21:00)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Prototyping / Research Purpose *</label>
                <textarea
                  required
                  rows={3}
                  value={bookingPurpose}
                  onChange={(e) => setBookingPurpose(e.target.value)}
                  placeholder="e.g. 3D printing aerodynamic shell for drone prototype; soldering LoRaWAN antenna rig."
                  className="w-full p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs text-slate-800"
                />
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsBookingModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 bg-white border border-[#E2E8F0] rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-[#437BC1] hover:bg-[#376996] rounded"
                >
                  Confirm Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: EDIT MY BUILDER PROFILE
      ========================================================================= */}
      {isEditProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D3461]/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-md border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="p-4 bg-[#1D3461] text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-heading">Edit My Student Builder Portfolio</h3>
                <p className="text-[10px] font-mono text-[#5A83B5]">Visible to HITAM founders and co-founder seekers</p>
              </div>
              <button onClick={() => setIsEditProfileModalOpen(false)} className="p-1 rounded text-white/80 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Headline *</label>
                <input
                  type="text"
                  required
                  value={myHeadline}
                  onChange={(e) => setMyHeadline(e.target.value)}
                  className="w-full p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Technical Skills (Comma separated) *</label>
                <input
                  type="text"
                  required
                  value={mySkillsInput}
                  onChange={(e) => setMySkillsInput(e.target.value)}
                  className="w-full p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs text-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Seeking Co-Founders / Collaborators in *</label>
                <input
                  type="text"
                  required
                  value={myLookingForInput}
                  onChange={(e) => setMyLookingForInput(e.target.value)}
                  className="w-full p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Bio / Past Projects</label>
                <textarea
                  rows={3}
                  value={myBio}
                  onChange={(e) => setMyBio(e.target.value)}
                  className="w-full p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs text-slate-800"
                />
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditProfileModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 bg-white border border-[#E2E8F0] rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-[#1D3461] hover:bg-[#174581] rounded"
                >
                  Save Portfolio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: SEND COLLABORATION INVITE
      ========================================================================= */}
      {selectedBuilderForApply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D3461]/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-md border border-[#E2E8F0] shadow-xl overflow-hidden">
            <div className="p-4 bg-[#1D3461] text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-heading">
                  Team Invitation to {selectedBuilderForApply.fullName}
                </h3>
                <p className="text-[10px] font-mono text-[#5A83B5]">{selectedBuilderForApply.department}</p>
              </div>
              <button onClick={() => setSelectedBuilderForApply(null)} className="p-1 rounded text-white/80 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            {applySuccess ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle className="h-10 w-10 text-emerald-600 mx-auto" />
                <h4 className="text-base font-bold text-slate-800">Invitation Dispatched!</h4>
                <p className="text-xs text-slate-500">
                  {selectedBuilderForApply.fullName} will be notified via institutional email.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendCollaboration} className="p-5 space-y-4 text-xs">
                <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-slate-600">
                  <div className="font-semibold text-slate-800 mb-0.5">Your Applicant Credentials:</div>
                  <div className="font-mono text-[11px]">{userProfile.fullName} ({userProfile.rollNo}) · {userProfile.email}</div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Message / Role Proposal *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={applyMessage}
                    onChange={(e) => setApplyMessage(e.target.value)}
                    placeholder="Describe your venture idea, the role you are proposing, and expected prototyping hours at HITAM Makerspace."
                    className="w-full p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs text-slate-800"
                  />
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedBuilderForApply(null)}
                    className="px-3 py-1.5 text-xs text-slate-600 bg-white border border-[#E2E8F0] rounded"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-bold text-white bg-[#437BC1] hover:bg-[#376996] rounded"
                  >
                    Send Invitation
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

function TicketIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2" />
      <path d="M13 17v2" />
      <path d="M13 11v2" />
    </svg>
  );
}
