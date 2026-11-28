'use client';

import * as React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SensitiveWatermark } from '@/components/security/SensitiveWatermark';
import { EventItem, Startup } from '@/types';
import { 
  getHeroConfig, 
  saveHeroConfig, 
  HeroConfig,
  getStartups, 
  saveStartup, 
  deleteStartup,
  getMentors, 
  saveMentor, 
  deleteMentor, 
  MentorMember,
  getEvents, 
  saveEvent, 
  deleteEvent,
  getRoles, 
  saveRole, 
  deleteRole, 
  TalentRole 
} from '@/lib/data-store';
import { 
  ShieldCheck, 
  Calendar, 
  Users, 
  BellRing, 
  Rocket, 
  Download, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Check, 
  X, 
  Clock, 
  AlertTriangle,
  ExternalLink,
  Mail,
  MessageSquare,
  Sparkles,
  Briefcase,
  Award,
  TrendingUp,
  Sliders,
  Layers,
  Building2,
  RefreshCw
} from 'lucide-react';

export default function AdminConsolePage() {
  const [activeTab, setActiveTab] = React.useState<
    'broadcast' | 'startups' | 'governance' | 'events' | 'talent' | 'participants' | 'inquiries'
  >('broadcast');

  // =========================================================================
  // STATE MANAGEMENT
  // =========================================================================

  // 1. Hero & Broadcast State
  const [heroConfig, setHeroConfigState] = React.useState<HeroConfig>(getHeroConfig());
  const [isSavedHero, setIsSavedHero] = React.useState(false);

  // 2. Startups State
  const [startupsList, setStartupsList] = React.useState<Startup[]>([]);
  const [editingStartup, setEditingStartup] = React.useState<Startup | null>(null);
  const [isStartupModalOpen, setIsStartupModalOpen] = React.useState(false);
  const [startupSearch, setStartupSearch] = React.useState('');

  // 3. Mentors & Governance State
  const [mentorsList, setMentorsList] = React.useState<MentorMember[]>([]);
  const [editingMentor, setEditingMentor] = React.useState<MentorMember | null>(null);
  const [isMentorModalOpen, setIsMentorModalOpen] = React.useState(false);
  const [mentorCategoryFilter, setMentorCategoryFilter] = React.useState('All');

  // 4. Events State
  const [eventsList, setEventsList] = React.useState<EventItem[]>([]);
  const [editingEvent, setEditingEvent] = React.useState<EventItem | null>(null);
  const [isEventModalOpen, setIsEventModalOpen] = React.useState(false);
  const [selectedEventId, setSelectedEventId] = React.useState<string>('');

  // 5. Talent Ledger State
  const [rolesList, setRolesList] = React.useState<TalentRole[]>([]);
  const [editingRole, setEditingRole] = React.useState<TalentRole | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = React.useState(false);

  // 6. Registrations State
  const [registrations, setRegistrations] = React.useState<any[]>([]);
  const [searchParticipant, setSearchParticipant] = React.useState('');
  const [participantStatusFilter, setParticipantStatusFilter] = React.useState('All');

  // 7. Inquiries State
  const [inquiries, setInquiries] = React.useState<any[]>([]);

  // =========================================================================
  // SYNCHRONIZATION ON MOUNT
  // =========================================================================
  const reloadAllData = React.useCallback(() => {
    setHeroConfigState(getHeroConfig());
    setStartupsList(getStartups());
    setMentorsList(getMentors());
    const evts = getEvents();
    setEventsList(evts);
    if (evts.length > 0 && !selectedEventId) {
      setSelectedEventId(evts[0].id);
    }
    setRolesList(getRoles());

    // Registrations
    const savedRegs = localStorage.getItem('edc_all_registrations');
    if (savedRegs) {
      try {
        setRegistrations(JSON.parse(savedRegs));
      } catch {}
    } else {
      const defaultRegs = [
        {
          id: 'reg-01',
          reg_code: 'HITAM-CONC-8912',
          event_id: 'concept-fusion-2026',
          lead: { name: 'Arun Kumar', email: 'arun@hitam.org', phone: '+91 98480 12345', college: 'HITAM', department: 'CSE' },
          team_name: 'CogniTech Titans',
          reg_type: 'team',
          status: 'Confirmed',
          attended: true,
          timestamp: '2026-10-18T10:14:00Z'
        },
        {
          id: 'reg-02',
          reg_code: 'HITAM-CONC-8913',
          event_id: 'concept-fusion-2026',
          lead: { name: 'Divya Srikanth', email: 'divya.s@hitam.org', phone: '+91 98480 54321', college: 'HITAM', department: 'ECE' },
          team_name: 'SolarGrid Pioneers',
          reg_type: 'team',
          status: 'Confirmed',
          attended: false,
          timestamp: '2026-10-19T14:22:00Z'
        },
        {
          id: 'reg-03',
          reg_code: 'HITAM-CONC-8914',
          event_id: 'concept-fusion-2026',
          lead: { name: 'Rahul Varma', email: 'rahul.v@cbit.ac.in', phone: '+91 98480 99887', college: 'CBIT Hyderabad', department: 'IT' },
          team_name: 'CyberHawks',
          reg_type: 'team',
          status: 'Pending',
          attended: false,
          timestamp: '2026-10-20T09:05:00Z'
        },
        {
          id: 'reg-04',
          reg_code: 'HITAM-ESUM-1044',
          event_id: 'hitam-e-summit-2026',
          lead: { name: 'Sahithi Reddy', email: 'sahithi@vce.ac.in', phone: '+91 91234 56789', college: 'VNR VJIET', department: 'CSE' },
          team_name: null,
          reg_type: 'individual',
          status: 'Waitlisted',
          attended: false,
          timestamp: '2026-10-21T18:40:00Z'
        }
      ];
      setRegistrations(defaultRegs);
      localStorage.setItem('edc_all_registrations', JSON.stringify(defaultRegs));
    }

    // Inquiries
    const savedInquiries = JSON.parse(localStorage.getItem('edc_inquiries') || '[]');
    setInquiries(savedInquiries);
  }, [selectedEventId]);

  React.useEffect(() => {
    reloadAllData();
    const handleUpdate = () => reloadAllData();
    window.addEventListener('edc_store_updated', handleUpdate);
    return () => window.removeEventListener('edc_store_updated', handleUpdate);
  }, [reloadAllData]);

  // =========================================================================
  // ACTIONS: HERO & BROADCAST
  // =========================================================================
  const handleSaveHeroBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    saveHeroConfig(heroConfig);
    setIsSavedHero(true);
    setTimeout(() => setIsSavedHero(false), 3000);
  };

  const handleUpdateStat = (idx: number, field: 'label' | 'value' | 'subtext', val: string) => {
    const updatedStats = [...heroConfig.stats];
    updatedStats[idx] = { ...updatedStats[idx], [field]: val };
    setHeroConfigState({ ...heroConfig, stats: updatedStats });
  };

  // =========================================================================
  // ACTIONS: STARTUPS
  // =========================================================================
  const handleOpenStartupModal = (st?: Startup) => {
    if (st) {
      setEditingStartup(st);
    } else {
      setEditingStartup({
        id: `st-${Date.now()}`,
        user_id: 'master-admin',
        name: '',
        tagline: '',
        description: '',
        sector: 'AgriTech',
        stage: 'MVP_Built',
        founded_year: 2026,
        founder_names: ['Student Founder (HITAM 26)'],
        co_founders_count: 1,
        traction_metric: 'Campus Prototype Tested',
        funding_raised_inr: 0,
        is_incubated: true,
        incubation_cohort: 'Catalyst Cohort V',
        lab_allocated: 'Green Campus Makerspace Bay 3',
        skills_needed: ['Firmware', 'Next.js', 'CAD'],
        status: 'Published',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
    setIsStartupModalOpen(true);
  };

  const handleSaveStartupModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStartup || !editingStartup.name) return;
    saveStartup(editingStartup);
    setIsStartupModalOpen(false);
    setEditingStartup(null);
  };

  const handleDeleteStartup = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete startup "${name}"? This will immediately remove it from the public directory.`)) {
      deleteStartup(id);
    }
  };

  // =========================================================================
  // ACTIONS: MENTORS & GOVERNANCE
  // =========================================================================
  const handleOpenMentorModal = (mentor?: MentorMember) => {
    if (mentor) {
      setEditingMentor(mentor);
    } else {
      setEditingMentor({
        id: `mentor-${Date.now()}`,
        name: '',
        role: '',
        category: 'Faculty Advisory',
        department: 'HITAM Hyderabad',
        affiliation: 'Faculty Advisory Board',
        responsibility: '',
        email: '',
      });
    }
    setIsMentorModalOpen(true);
  };

  const handleSaveMentorModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMentor || !editingMentor.name || !editingMentor.role) return;
    saveMentor(editingMentor);
    setIsMentorModalOpen(false);
    setEditingMentor(null);
  };

  const handleDeleteMentor = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from governance & leadership?`)) {
      deleteMentor(id);
    }
  };

  // =========================================================================
  // ACTIONS: EVENTS & CONCLAVES
  // =========================================================================
  const handleOpenEventModal = (evt?: EventItem) => {
    if (evt) {
      setEditingEvent(evt);
    } else {
      const slug = `event-${Date.now()}`;
      setEditingEvent({
        id: slug,
        title: '',
        slug,
        tagline: '',
        category: 'Hackathon',
        description: '',
        about: '',
        banner_url: '/images/events/ConceptFusion-headerbanner.png',
        poster_url: '/images/events/ConceptFusion-Poster.jpeg',
        start_time: '2026-12-01T09:00:00+05:30',
        end_time: '2026-12-02T18:00:00+05:30',
        venue: 'HITAM Green Campus Arena',
        location: 'Medchal, Hyderabad',
        max_registrations: 100,
        current_registrations: 0,
        prize_pool_inr: 100000,
        is_team_event: true,
        min_team_size: 1,
        max_team_size: 4,
        registration_fee_inr: 0,
        status: 'Published',
        registration_open: true,
        registration_deadline: '2026-11-30T23:59:00+05:30',
        waitlist_enabled: true,
        require_approval: false,
        is_featured: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
    setIsEventModalOpen(true);
  };

  const handleSaveEventModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent || !editingEvent.title || !editingEvent.slug) return;
    saveEvent(editingEvent);
    setIsEventModalOpen(false);
    setEditingEvent(null);
  };

  const handleDeleteEvent = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete event "${title}"?`)) {
      deleteEvent(id);
    }
  };

  const handleToggleRegistration = (id: string) => {
    const target = eventsList.find(e => e.id === id);
    if (target) {
      saveEvent({ ...target, registration_open: !target.registration_open });
    }
  };

  // =========================================================================
  // ACTIONS: TALENT LEDGER / OPEN ROLES
  // =========================================================================
  const handleOpenRoleModal = (role?: TalentRole) => {
    if (role) {
      setEditingRole(role);
    } else {
      setEditingRole({
        id: `role-${Date.now()}`,
        title: '',
        startup: startupsList[0]?.name || 'HITAM Venture',
        founderLead: 'Student Founder, 2026',
        stack: ['Next.js', 'C++', 'CAD'],
        commitment: 'Part-Time / Campus Bay',
        compensation: 'Equity Vesting (3–5%)',
      });
    }
    setIsRoleModalOpen(true);
  };

  const handleSaveRoleModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRole || !editingRole.title || !editingRole.startup) return;
    saveRole(editingRole);
    setIsRoleModalOpen(false);
    setEditingRole(null);
  };

  const handleDeleteRole = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete role posting "${title}"?`)) {
      deleteRole(id);
    }
  };

  // =========================================================================
  // ACTIONS: PARTICIPANTS & CSV
  // =========================================================================
  const handleToggleAttendance = (id: string) => {
    const updated = registrations.map(r => r.id === id ? { ...r, attended: !r.attended } : r);
    setRegistrations(updated);
    localStorage.setItem('edc_all_registrations', JSON.stringify(updated));
  };

  const handleUpdateParticipantStatus = (id: string, newStatus: string) => {
    const updated = registrations.map(r => r.id === id ? { ...r, status: newStatus } : r);
    setRegistrations(updated);
    localStorage.setItem('edc_all_registrations', JSON.stringify(updated));
  };

  const sanitizeCsvCell = (val: any): string => {
    if (val === null || val === undefined) return '""';
    let str = String(val).replace(/"/g, '""');
    if (/^[=\+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    return `"${str}"`;
  };

  const handleExportCSV = () => {
    const selectedEvent = eventsList.find(e => e.id === selectedEventId);
    const headers = ['Registration Code', 'Full Name', 'Email', 'Phone', 'College', 'Department', 'Team Name', 'Type', 'Status', 'Attended', 'Registered At'];
    
    const rows = filteredParticipants.map(r => [
      sanitizeCsvCell(r.reg_code),
      sanitizeCsvCell(r.lead?.name || 'N/A'),
      sanitizeCsvCell(r.lead?.email || 'N/A'),
      sanitizeCsvCell(r.lead?.phone || 'N/A'),
      sanitizeCsvCell(r.lead?.college || 'N/A'),
      sanitizeCsvCell(r.lead?.department || 'N/A'),
      sanitizeCsvCell(r.team_name || 'N/A'),
      sanitizeCsvCell(r.reg_type || 'individual'),
      sanitizeCsvCell(r.status || 'Confirmed'),
      sanitizeCsvCell(r.attended ? 'Yes' : 'No'),
      sanitizeCsvCell(new Date(r.timestamp || Date.now()).toISOString())
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${selectedEvent?.slug || 'event'}-participants-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered Participants
  const filteredParticipants = registrations.filter((reg) => {
    const matchesEvent = !selectedEventId || reg.event_id === selectedEventId;
    const matchesStatus = participantStatusFilter === 'All' || reg.status === participantStatusFilter;
    const q = searchParticipant.toLowerCase();
    const matchesSearch = !q || 
      (reg.lead?.name && reg.lead.name.toLowerCase().includes(q)) ||
      (reg.lead?.email && reg.lead.email.toLowerCase().includes(q)) ||
      (reg.reg_code && reg.reg_code.toLowerCase().includes(q)) ||
      (reg.team_name && reg.team_name.toLowerCase().includes(q));
    return matchesEvent && matchesStatus && matchesSearch;
  });

  return (
    <div className="bg-white text-slate-800 min-h-screen pb-24">
      
      {/* =========================================================================
          ADMIN TOP HEADER (DARK #1D3461 CANVAS)
      ========================================================================= */}
      <section className="py-6 border-b border-[#376996]/60 bg-[#1D3461] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-md bg-[#174581] border border-[#376996] text-[#F59E0B]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight font-heading">
                    EDC HITAM Command & Governance Center
                  </h1>
                  <Badge variant="amber" className="text-[10px] font-mono">Master Admin</Badge>
                </div>
                <p className="text-xs text-slate-300 mt-0.5 font-mono">
                  Super Administrator: edc.hitam.website@hitam.org · Total Site Authority Active
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link href="/" target="_blank">
                <Button 
                  variant="outline-dark" 
                  size="sm" 
                  className="text-xs gap-1.5"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View Public Website
                </Button>
              </Link>

              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  document.cookie = 'edc_admin_auth=; path=/; max-age=0;';
                  document.cookie = 'edc_student_auth=; path=/; max-age=0;';
                  localStorage.removeItem('edc_current_user');
                  window.location.href = '/auth/login';
                }}
                className="text-xs border-red-900/60 bg-red-950/40 text-red-300 hover:bg-red-900/60"
              >
                Sign Out
              </Button>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          ADMIN NAVIGATION TABS (STICKY EDITORIAL BAR)
      ========================================================================= */}
      <section className="border-b border-[#E2E8F0] bg-[#F8FAFC] sticky top-16 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 sm:gap-6 overflow-x-auto py-1">
          
          <button
            onClick={() => setActiveTab('broadcast')}
            className={`py-3.5 px-3 text-xs font-bold font-mono transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'broadcast'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <BellRing className="h-4 w-4" />
            1. Hero & Ticker Broadcast
          </button>

          <button
            onClick={() => setActiveTab('startups')}
            className={`py-3.5 px-3 text-xs font-bold font-mono transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'startups'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Rocket className="h-4 w-4" />
            2. Startups ({startupsList.length})
          </button>

          <button
            onClick={() => setActiveTab('governance')}
            className={`py-3.5 px-3 text-xs font-bold font-mono transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'governance'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Users className="h-4 w-4" />
            3. Mentors & Governance ({mentorsList.length})
          </button>

          <button
            onClick={() => setActiveTab('events')}
            className={`py-3.5 px-3 text-xs font-bold font-mono transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'events'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Calendar className="h-4 w-4" />
            4. Events & Conclaves ({eventsList.length})
          </button>

          <button
            onClick={() => setActiveTab('talent')}
            className={`py-3.5 px-3 text-xs font-bold font-mono transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'talent'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            5. Talent Ledger ({rolesList.length})
          </button>

          <button
            onClick={() => setActiveTab('participants')}
            className={`py-3.5 px-3 text-xs font-bold font-mono transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'participants'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Download className="h-4 w-4" />
            6. Attendees & CSV ({registrations.length})
          </button>

          <button
            onClick={() => setActiveTab('inquiries')}
            className={`py-3.5 px-3 text-xs font-bold font-mono transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'inquiries'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            7. Inquiries ({inquiries.length})
          </button>

        </div>
      </section>

      {/* =========================================================================
          MAIN WORKSPACE CONTAINER
      ========================================================================= */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* =====================================================================
              TAB 1: HERO, TICKER & METRICS BROADCAST
          ===================================================================== */}
          {activeTab === 'broadcast' && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                  Global Site Configuration
                </span>
                <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                  Hero Headline, Live Announcement Ticker & Monospace Metrics
                </h2>
                <p className="text-xs text-slate-500">
                  Direct master control over the homepage display banner, hero headline, the 5 official metrics, and top announcement ticker.
                </p>
              </div>

              {isSavedHero && (
                <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 flex items-center gap-2 font-mono">
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Hero headline, announcement ticker, and metrics broadcasted live to the entire website!</span>
                </div>
              )}

              <form onSubmit={handleSaveHeroBroadcast} className="space-y-6">
                
                {/* 1. Live Innovation Ticker */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-[#1D3461] font-heading">
                        1. EDC Live Ticker (Top Announcement Banner)
                      </h3>
                      <p className="text-xs text-slate-500">Appears at the very top of all pages across the website</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setHeroConfigState({ ...heroConfig, tickerActive: !heroConfig.tickerActive })}
                        className={`px-3 py-1 rounded text-xs font-mono font-bold transition-colors ${
                          heroConfig.tickerActive ? 'bg-[#174581] text-white' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {heroConfig.tickerActive ? 'ACTIVE' : 'HIDDEN'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setHeroConfigState({ ...heroConfig, tickerUrgent: !heroConfig.tickerUrgent })}
                        className={`px-3 py-1 rounded text-xs font-mono font-bold transition-colors ${
                          heroConfig.tickerUrgent ? 'bg-rose-700 text-white' : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {heroConfig.tickerUrgent ? 'URGENT MODE (RED)' : 'NORMAL'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Ticker Announcement Text
                    </label>
                    <input
                      type="text"
                      required
                      value={heroConfig.tickerText}
                      onChange={(e) => setHeroConfigState({ ...heroConfig, tickerText: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#437BC1] focus:bg-white"
                    />
                  </div>
                </Card>

                {/* 2. Editorial Hero Headlines */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading">
                      2. Homepage Hero Editorial Copy
                    </h3>
                    <p className="text-xs text-slate-500">The primary display title and descriptive institutional copy</p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Primary Headline
                    </label>
                    <input
                      type="text"
                      required
                      value={heroConfig.headline}
                      onChange={(e) => setHeroConfigState({ ...heroConfig, headline: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#437BC1] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Subheadline / Institutional Mission Statement
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={heroConfig.subheadline}
                      onChange={(e) => setHeroConfigState({ ...heroConfig, subheadline: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#437BC1] focus:bg-white leading-relaxed"
                    />
                  </div>
                </Card>

                {/* 3. Flagship Conclave Hero Quota Card */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading">
                      3. Flagship Conclave Snapshot (Hero Card Metrics)
                    </h3>
                    <p className="text-xs text-slate-500">Controls the live registration progress bar and numbers on the hero</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Total Capacity (Teams)
                      </label>
                      <input
                        type="number"
                        value={heroConfig.conclaveSpotsTotal}
                        onChange={(e) => setHeroConfigState({ ...heroConfig, conclaveSpotsTotal: Number(e.target.value) })}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Registered Teams
                      </label>
                      <input
                        type="number"
                        value={heroConfig.conclaveSpotsRegistered}
                        onChange={(e) => setHeroConfigState({ ...heroConfig, conclaveSpotsRegistered: Number(e.target.value) })}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Prize Pool
                      </label>
                      <input
                        type="text"
                        value={heroConfig.conclavePrize}
                        onChange={(e) => setHeroConfigState({ ...heroConfig, conclavePrize: e.target.value })}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Conclave Dates
                      </label>
                      <input
                        type="text"
                        value={heroConfig.conclaveDates}
                        onChange={(e) => setHeroConfigState({ ...heroConfig, conclaveDates: e.target.value })}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                  </div>
                </Card>

                {/* 4. Five Key Hero Monospace Statistics */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading">
                      4. Five Key Institutional Statistics Strip
                    </h3>
                    <p className="text-xs text-slate-500">Edit the 5 figures displayed directly on the hero and footer</p>
                  </div>

                  <div className="space-y-3">
                    {heroConfig.stats.slice(0, 5).map((st, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
                        <span className="sm:col-span-1 text-xs font-mono font-bold text-slate-400">
                          #{idx + 1}
                        </span>
                        <div className="sm:col-span-3">
                          <input
                            type="text"
                            value={st.value}
                            onChange={(e) => handleUpdateStat(idx, 'value', e.target.value)}
                            placeholder="e.g. 45+"
                            className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-mono font-bold text-[#1D3461]"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <input
                            type="text"
                            value={st.label}
                            onChange={(e) => handleUpdateStat(idx, 'label', e.target.value)}
                            placeholder="e.g. Startups Incubated"
                            className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-medium text-slate-700"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <input
                            type="text"
                            value={st.subtext}
                            onChange={(e) => handleUpdateStat(idx, 'subtext', e.target.value)}
                            placeholder="Subtext"
                            className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-[11px] text-slate-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    variant="steel-primary"
                    size="lg"
                    className="text-xs font-bold gap-2 px-8"
                  >
                    <Check className="h-4 w-4" />
                    Save & Broadcast Changes Globally
                  </Button>
                </div>

              </form>
            </div>
          )}

          {/* =====================================================================
              TAB 2: STARTUPS & VENTURE REGISTRY
          ===================================================================== */}
          {activeTab === 'startups' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                    Venture Portfolio
                  </span>
                  <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                    Campus Startups & Spinouts Directory ({startupsList.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Add, edit, or delete any startup. Edits instantly update the public showcase grid and startups directory.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="relative w-48 sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Filter startups..."
                      value={startupSearch}
                      onChange={(e) => setStartupSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs text-slate-900"
                    />
                  </div>

                  <Button
                    variant="steel-primary"
                    size="sm"
                    onClick={() => handleOpenStartupModal()}
                    className="text-xs font-bold gap-1.5 shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    Add New Venture
                  </Button>
                </div>
              </div>

              {/* Startups Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {startupsList
                  .filter(s => !startupSearch || s.name.toLowerCase().includes(startupSearch.toLowerCase()))
                  .map((st) => (
                    <Card key={st.id} className="p-5 border-[#E2E8F0] space-y-3 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2 mb-2">
                          <span className="text-[10px] font-mono font-bold text-[#174581] bg-[#174581]/10 px-2 py-0.5 rounded">
                            [{st.incubation_cohort || 'Cohort'} · {st.stage?.replace(/_/g, ' ') || 'Stage'}]
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">
                            {st.sector?.replace(/_/g, ' ')}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[#1D3461] font-heading">
                          {st.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Founders: {Array.isArray(st.founder_names) ? st.founder_names.join(', ') : st.founder_names}
                        </p>
                        <p className="text-xs text-slate-600 line-clamp-2 mt-2 leading-relaxed">
                          {st.tagline || st.description}
                        </p>

                        <div className="mt-3 p-2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-mono text-[#1D3461] font-semibold truncate">
                          {st.traction_metric || 'Campus Venture'}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                        <span className="text-[10px] font-mono text-slate-400">
                          ID: {st.id}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenStartupModal(st)}
                            className="text-xs gap-1 py-1"
                          >
                            <Edit className="h-3.5 w-3.5 text-[#437BC1]" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteStartup(st.id, st.name)}
                            className="text-xs gap-1 py-1 text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-600" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 3: FACULTY, MENTORS & GOVERNANCE
          ===================================================================== */}
          {activeTab === 'governance' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                    Institutional Governance
                  </span>
                  <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                    Mentors, Faculty Advisory & Student Steering Committee
                  </h2>
                  <p className="text-xs text-slate-500">
                    Add, edit, or remove leadership profiles displayed on the official Team & Governance page.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={mentorCategoryFilter}
                    onChange={(e) => setMentorCategoryFilter(e.target.value)}
                    className="p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                  >
                    <option value="All">All Categories</option>
                    <option value="Faculty Advisory">Faculty Advisory</option>
                    <option value="Student Steering Committee">Student Steering Committee</option>
                    <option value="Industry Mentor">Industry Mentor</option>
                  </select>

                  <Button
                    variant="steel-primary"
                    size="sm"
                    onClick={() => handleOpenMentorModal()}
                    className="text-xs font-bold gap-1.5 shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    Add Member
                  </Button>
                </div>
              </div>

              {/* Mentors List */}
              <div className="border border-[#E2E8F0] rounded-md divide-y divide-[#E2E8F0] bg-white shadow-xs">
                {mentorsList
                  .filter(m => mentorCategoryFilter === 'All' || m.category === mentorCategoryFilter)
                  .map((m) => (
                    <div key={m.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC]">
                      <div className="space-y-1 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-[#437BC1] uppercase">
                            {m.role}
                          </span>
                          <Badge variant="teal" className="text-[10px]">{m.category}</Badge>
                        </div>
                        <h4 className="text-base font-bold text-[#1D3461] font-heading">
                          {m.name}
                        </h4>
                        <p className="text-xs text-slate-500 font-mono">
                          {m.department} · {m.affiliation}
                        </p>
                        <p className="text-xs text-slate-600">
                          {m.responsibility || m.bio}
                        </p>
                        {m.email && (
                          <span className="text-[11px] font-mono text-[#174581]">
                            {m.email}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenMentorModal(m)}
                          className="text-xs gap-1"
                        >
                          <Edit className="h-3.5 w-3.5 text-[#437BC1]" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteMentor(m.id, m.name)}
                          className="text-xs gap-1 text-red-600 border-red-200 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-600" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 4: EVENTS & CONCLAVES STUDIO
          ===================================================================== */}
          {activeTab === 'events' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                    Event Operations
                  </span>
                  <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                    Events, Sprints & Conclave Lifecycle Controls ({eventsList.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Create new competitions, toggle registration switches, edit venue/prize parameters, and delete events.
                  </p>
                </div>

                <Button
                  variant="steel-primary"
                  size="sm"
                  onClick={() => handleOpenEventModal()}
                  className="text-xs font-bold gap-1.5 shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  Create New Event
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {eventsList.map((evt) => (
                  <Card key={evt.id} className="p-5 border-[#E2E8F0] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-[#1D3461] font-heading">{evt.title}</h3>
                        <Badge variant="teal" className="text-[10px]">{evt.category}</Badge>
                        {evt.is_featured && <Badge variant="amber" className="text-[10px]">Featured</Badge>}
                      </div>
                      <p className="text-xs text-slate-500">{evt.tagline}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-slate-600 pt-1 font-mono">
                        <span>Venue: <strong className="text-slate-800">{evt.venue}</strong></span>
                        <span>Capacity: <strong className="text-slate-800">{evt.current_registrations} / {evt.max_registrations}</strong></span>
                        <span>Prize Pool: <strong className="text-teal-700">₹{evt.prize_pool_inr.toLocaleString('en-IN')}</strong></span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                      {/* Registration Toggle */}
                      <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded border border-[#E2E8F0] text-xs font-mono">
                        <span className="text-slate-600 font-medium">Status:</span>
                        <button
                          onClick={() => handleToggleRegistration(evt.id)}
                          className={`px-2.5 py-0.5 rounded font-bold text-[10px] transition-colors ${
                            evt.registration_open 
                              ? 'bg-emerald-600 text-white' 
                              : 'bg-red-100 text-red-700 border border-red-200'
                          }`}
                        >
                          {evt.registration_open ? 'OPEN' : 'CLOSED'}
                        </button>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenEventModal(evt)}
                        className="text-xs gap-1"
                      >
                        <Edit className="h-3.5 w-3.5 text-[#437BC1]" />
                        Edit
                      </Button>

                      <Link href={`/events/${evt.slug}`} target="_blank">
                        <Button variant="outline" size="sm" className="text-xs gap-1">
                          <ExternalLink className="h-3.5 w-3.5" />
                          Live
                        </Button>
                      </Link>

                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => {
                          setSelectedEventId(evt.id);
                          setActiveTab('participants');
                        }}
                        className="text-xs"
                      >
                        Roster
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteEvent(evt.id, evt.title)}
                        className="text-xs gap-1 text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-600" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 5: TALENT LEDGER & CO-FOUNDER ROLES
          ===================================================================== */}
          {activeTab === 'talent' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                    Campus Talent Matching
                  </span>
                  <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                    Open Engineering & Co-Founder Roles ({rolesList.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Post and manage open roles across incubated startups. Updates appear instantly in the talent ledger.
                  </p>
                </div>

                <Button
                  variant="steel-primary"
                  size="sm"
                  onClick={() => handleOpenRoleModal()}
                  className="text-xs font-bold gap-1.5 shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  Post New Role
                </Button>
              </div>

              <div className="border border-[#E2E8F0] rounded-md divide-y divide-[#E2E8F0] bg-white shadow-xs">
                {rolesList.map((r) => (
                  <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC]">
                    <div className="space-y-1 max-w-xl">
                      <h4 className="text-sm font-bold text-[#1D3461] font-heading">
                        {r.title}
                      </h4>
                      <div className="text-[11px] font-mono text-slate-500">
                        <span className="font-semibold text-[#174581]">{r.startup}</span> · {r.founderLead}
                      </div>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {(r.stack || []).map((s, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#F8FAFC] border border-[#E2E8F0] text-slate-600">
                            {s}
                          </span>
                        ))}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 pt-1">
                        Commitment: <strong className="text-slate-700">{r.commitment}</strong> · Compensation: <strong className="text-[#5A83B5]">{r.compensation}</strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenRoleModal(r)}
                        className="text-xs gap-1"
                      >
                        <Edit className="h-3.5 w-3.5 text-[#437BC1]" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteRole(r.id, r.title)}
                        className="text-xs gap-1 text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-600" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 6: PARTICIPANTS & ATTENDANCE ROSTER
          ===================================================================== */}
          {activeTab === 'participants' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                    Accredited Rosters
                  </span>
                  <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                    Participant Rosters & Attendance Registry
                  </h2>
                  <p className="text-xs text-slate-500">
                    Review submissions, approve delegates, record attendance, and export authorized CSVs.
                  </p>
                </div>

                <Button 
                  variant="steel-primary" 
                  size="sm" 
                  onClick={handleExportCSV} 
                  className="text-xs gap-1.5 shadow-xs"
                >
                  <Download className="h-4 w-4" />
                  Export Authorized CSV
                </Button>
              </div>

              {/* Event Selector & Filters */}
              <div className="p-4 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col md:flex-row items-center justify-between gap-4">
                
                {/* Select Event */}
                <div className="flex items-center gap-2 w-full md:w-auto">
                  <span className="text-xs font-semibold text-slate-700 shrink-0">Event:</span>
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="p-2 bg-white border border-[#E2E8F0] rounded text-xs font-mono text-slate-900"
                  >
                    {eventsList.map((e) => (
                      <option key={e.id} value={e.id}>{e.title}</option>
                    ))}
                  </select>
                </div>

                {/* Status Filter */}
                <div className="flex items-center gap-1.5">
                  {['All', 'Confirmed', 'Pending', 'Waitlisted'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setParticipantStatusFilter(st)}
                      className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-all ${
                        participantStatusFilter === st
                          ? 'bg-[#174581] text-white'
                          : 'bg-white text-slate-600 border border-[#E2E8F0]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                {/* Search */}
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search applicant or code..."
                    value={searchParticipant}
                    onChange={(e) => setSearchParticipant(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#E2E8F0] rounded text-xs text-slate-900 placeholder-slate-400"
                  />
                </div>

              </div>

              {/* Table with Anti-Screenshot Watermarking */}
              <div className="relative rounded-md border border-[#E2E8F0] bg-white overflow-hidden shadow-xs">
                <SensitiveWatermark 
                  identifier="EDC-HITAM-ADMIN-SECURE"
                  subText="CONFIDENTIAL ATTENDANCE ROSTER"
                  density="low"
                />

                <div className="relative z-10 overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] font-mono font-bold text-slate-600 uppercase tracking-wider">
                      <tr>
                        <th className="p-3 pl-4">Code</th>
                        <th className="p-3">Candidate / Team</th>
                        <th className="p-3">Contact</th>
                        <th className="p-3">College</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Attendance</th>
                        <th className="p-3 pr-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white/95">
                      {filteredParticipants.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400 font-mono text-xs">
                            No participants found for this event and filter combination.
                          </td>
                        </tr>
                      ) : (
                        filteredParticipants.map((reg) => (
                          <tr key={reg.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 pl-4 font-mono font-bold text-[#1D3461]">
                              {reg.reg_code}
                            </td>
                            <td className="p-3">
                              <span className="font-bold text-slate-900 block">{reg.lead?.name}</span>
                              {reg.team_name && (
                                <span className="text-[11px] text-[#437BC1] font-mono font-medium">Team: {reg.team_name}</span>
                              )}
                            </td>
                            <td className="p-3">
                              <div className="font-mono text-slate-800">{reg.lead?.email}</div>
                              <div className="text-slate-400 text-[10px] font-mono">{reg.lead?.phone}</div>
                            </td>
                            <td className="p-3">
                              <div className="text-slate-800">{reg.lead?.college}</div>
                              <div className="text-slate-400 text-[10px]">{reg.lead?.department}</div>
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                reg.status === 'Confirmed' 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                  : reg.status === 'Waitlisted'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-slate-100 text-slate-700'
                              }`}>
                                {reg.status}
                              </span>
                            </td>
                            <td className="p-3">
                              <button
                                onClick={() => handleToggleAttendance(reg.id)}
                                className={`px-2 py-1 rounded text-[10px] font-mono font-bold transition-all ${
                                  reg.attended
                                    ? 'bg-emerald-700 text-white'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                                }`}
                              >
                                {reg.attended ? 'Checked In' : 'Not Present'}
                              </button>
                            </td>
                            <td className="p-3 pr-4 text-right space-x-1.5">
                              {reg.status !== 'Confirmed' && (
                                <button
                                  onClick={() => handleUpdateParticipantStatus(reg.id, 'Confirmed')}
                                  className="p-1 rounded hover:bg-emerald-50 text-emerald-700 border border-transparent hover:border-emerald-200"
                                  title="Approve & Confirm"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              )}
                              {reg.status !== 'Waitlisted' && (
                                <button
                                  onClick={() => handleUpdateParticipantStatus(reg.id, 'Waitlisted')}
                                  className="p-1 rounded hover:bg-amber-50 text-amber-700 border border-transparent hover:border-amber-200"
                                  title="Move to Waitlist"
                                >
                                  <Clock className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* =====================================================================
              TAB 7: SECRETARIAT & INQUIRIES
          ===================================================================== */}
          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                  Secretariat Communications
                </span>
                <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                  Student & Industry Inquiries ({inquiries.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Direct inquiries received from the public Contact portal desk.
                </p>
              </div>

              {inquiries.length === 0 ? (
                <Card className="p-12 text-center max-w-md mx-auto border-[#E2E8F0]">
                  <Mail className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                  <h3 className="text-sm font-bold text-[#1D3461] font-heading">No Incoming Inquiries</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Student messages submitted from the Contact desk will arrive here.
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {inquiries.map((inq, idx) => (
                    <Card key={idx} className="p-4 border-[#E2E8F0] space-y-2">
                      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                        <span className="font-bold text-xs text-[#1D3461]">{inq.name} &lt;{inq.email}&gt;</span>
                        <span className="text-[10px] font-mono text-slate-400">{inq.timestamp}</span>
                      </div>
                      <p className="text-xs text-slate-700 bg-[#F8FAFC] p-3 rounded border border-[#E2E8F0]">
                        {inq.message}
                      </p>
                      <div className="flex justify-end">
                        <a href={`mailto:${inq.email}?subject=EDC HITAM Response`}>
                          <Button variant="steel-primary" size="sm" className="text-xs gap-1">
                            <Mail className="h-3 w-3" />
                            Reply via Email
                          </Button>
                        </a>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </section>

      {/* =========================================================================
          MODAL: CREATE / EDIT STARTUP
      ========================================================================= */}
      <Modal
        isOpen={isStartupModalOpen}
        onClose={() => setIsStartupModalOpen(false)}
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2">
            <span className="text-[10px] font-mono uppercase text-[#437BC1] font-bold">
              Venture Registry
            </span>
            <h3 className="text-lg font-bold text-[#1D3461] font-heading">
              {editingStartup?.name ? `Edit: ${editingStartup.name}` : 'Register New Campus Venture'}
            </h3>
          </div>

          {editingStartup && (
            <form onSubmit={handleSaveStartupModal} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Venture Name *</label>
                  <input
                    type="text"
                    required
                    value={editingStartup.name}
                    onChange={(e) => setEditingStartup({ ...editingStartup, name: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sector *</label>
                  <select
                    value={editingStartup.sector}
                    onChange={(e) => setEditingStartup({ ...editingStartup, sector: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                  >
                    <option value="AgriTech">AgriTech</option>
                    <option value="CleanTech_Hardware">CleanTech Hardware</option>
                    <option value="AI_SaaS">AI & SaaS</option>
                    <option value="Consumer_D2C">Consumer D2C</option>
                    <option value="DeepTech">DeepTech</option>
                    <option value="HealthTech">HealthTech</option>
                    <option value="EdTech">EdTech</option>
                    <option value="FinTech">FinTech</option>
                    <option value="BioTech_Robotics">BioTech & Robotics</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Stage</label>
                  <select
                    value={editingStartup.stage}
                    onChange={(e) => setEditingStartup({ ...editingStartup, stage: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                  >
                    <option value="Ideation">Ideation</option>
                    <option value="Problem_Validated">Problem Validated</option>
                    <option value="MVP_Built">MVP Built</option>
                    <option value="Pre_Seed">Pre-Seed</option>
                    <option value="Early_Traction">Early Traction</option>
                    <option value="Seed_Funded">Seed Funded</option>
                    <option value="Series_A_Plus">Series A+</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Incubation Cohort</label>
                  <input
                    type="text"
                    value={editingStartup.incubation_cohort || ''}
                    onChange={(e) => setEditingStartup({ ...editingStartup, incubation_cohort: e.target.value })}
                    placeholder="e.g. Catalyst Cohort IV"
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Founders (Names & Batch)</label>
                <input
                  type="text"
                  value={Array.isArray(editingStartup.founder_names) ? editingStartup.founder_names.join(', ') : editingStartup.founder_names}
                  onChange={(e) => setEditingStartup({ ...editingStartup, founder_names: e.target.value.split(',').map(s => s.trim()) })}
                  placeholder="Sai Kiran Reddy (ECE 2026), Manoj Varma (CSE 2026)"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tagline / One-Liner</label>
                <input
                  type="text"
                  value={editingStartup.tagline || ''}
                  onChange={(e) => setEditingStartup({ ...editingStartup, tagline: e.target.value })}
                  placeholder="Autonomous IoT soil nutrient telemetry..."
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Traction Metric</label>
                <input
                  type="text"
                  value={editingStartup.traction_metric || ''}
                  onChange={(e) => setEditingStartup({ ...editingStartup, traction_metric: e.target.value })}
                  placeholder="e.g. ₹18.4L ARR • 14 Pilot Villages in Medchal"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  value={editingStartup.description || ''}
                  onChange={(e) => setEditingStartup({ ...editingStartup, description: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded leading-relaxed"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsStartupModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="steel-primary" size="sm" className="font-bold">
                  Save Venture
                </Button>
              </div>
            </form>
          )}
        </div>
      </Modal>

      {/* =========================================================================
          MODAL: CREATE / EDIT MENTOR
      ========================================================================= */}
      <Modal
        isOpen={isMentorModalOpen}
        onClose={() => setIsMentorModalOpen(false)}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2">
            <span className="text-[10px] font-mono uppercase text-[#437BC1] font-bold">
              Governance Profile
            </span>
            <h3 className="text-lg font-bold text-[#1D3461] font-heading">
              {editingMentor?.name ? `Edit: ${editingMentor.name}` : 'Add Governance Member'}
            </h3>
          </div>

          {editingMentor && (
            <form onSubmit={handleSaveMentorModal} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editingMentor.name}
                  onChange={(e) => setEditingMentor({ ...editingMentor, name: e.target.value })}
                  placeholder="e.g. Dr. J. Shiva Kumar"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Role / Designation *</label>
                <input
                  type="text"
                  required
                  value={editingMentor.role}
                  onChange={(e) => setEditingMentor({ ...editingMentor, role: e.target.value })}
                  placeholder="e.g. Dean — Innovation, Incubation & Entrepreneurship"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={editingMentor.category}
                    onChange={(e) => setEditingMentor({ ...editingMentor, category: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                  >
                    <option value="Faculty Advisory">Faculty Advisory</option>
                    <option value="Student Steering Committee">Student Steering Committee</option>
                    <option value="Industry Mentor">Industry Mentor</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Department / Branch</label>
                  <input
                    type="text"
                    value={editingMentor.department}
                    onChange={(e) => setEditingMentor({ ...editingMentor, department: e.target.value })}
                    placeholder="e.g. Department of ECE"
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Official Email</label>
                <input
                  type="email"
                  value={editingMentor.email || ''}
                  onChange={(e) => setEditingMentor({ ...editingMentor, email: e.target.value })}
                  placeholder="mentor@hitam.org"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Focus / Key Responsibility</label>
                <textarea
                  rows={2}
                  value={editingMentor.responsibility || ''}
                  onChange={(e) => setEditingMentor({ ...editingMentor, responsibility: e.target.value })}
                  placeholder="Overall institutional incubation strategy..."
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded leading-relaxed"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsMentorModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="steel-primary" size="sm" className="font-bold">
                  Save Member
                </Button>
              </div>
            </form>
          )}
        </div>
      </Modal>

      {/* =========================================================================
          MODAL: CREATE / EDIT EVENT
      ========================================================================= */}
      <Modal
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2">
            <span className="text-[10px] font-mono uppercase text-[#437BC1] font-bold">
              Conclave Studio
            </span>
            <h3 className="text-lg font-bold text-[#1D3461] font-heading">
              {editingEvent?.title ? `Edit: ${editingEvent.title}` : 'Create New Event'}
            </h3>
          </div>

          {editingEvent && (
            <form onSubmit={handleSaveEventModal} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.title}
                    onChange={(e) => setEditingEvent({ 
                      ...editingEvent, 
                      title: e.target.value,
                      slug: editingEvent.slug || e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                    })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.slug}
                    onChange={(e) => setEditingEvent({ ...editingEvent, slug: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tagline</label>
                <input
                  type="text"
                  value={editingEvent.tagline || ''}
                  onChange={(e) => setEditingEvent({ ...editingEvent, tagline: e.target.value })}
                  placeholder="Brief one-line summary"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={editingEvent.category}
                    onChange={(e) => setEditingEvent({ ...editingEvent, category: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                  >
                    <option value="Flagship_Conclave">Flagship Conclave</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Pitch_Showdown">Pitch Showdown</option>
                    <option value="Workshop_Bootcamp">Workshop & Bootcamp</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Max Capacity</label>
                  <input
                    type="number"
                    value={editingEvent.max_registrations}
                    onChange={(e) => setEditingEvent({ ...editingEvent, max_registrations: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Prize Pool (INR)</label>
                  <input
                    type="number"
                    value={editingEvent.prize_pool_inr}
                    onChange={(e) => setEditingEvent({ ...editingEvent, prize_pool_inr: Number(e.target.value) })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Venue</label>
                <input
                  type="text"
                  value={editingEvent.venue}
                  onChange={(e) => setEditingEvent({ ...editingEvent, venue: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description / Rules</label>
                <textarea
                  rows={3}
                  value={editingEvent.description}
                  onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded leading-relaxed"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsEventModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="steel-primary" size="sm" className="font-bold">
                  Save Event
                </Button>
              </div>
            </form>
          )}
        </div>
      </Modal>

      {/* =========================================================================
          MODAL: CREATE / EDIT TALENT ROLE
      ========================================================================= */}
      <Modal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2">
            <span className="text-[10px] font-mono uppercase text-[#437BC1] font-bold">
              Talent Ledger Posting
            </span>
            <h3 className="text-lg font-bold text-[#1D3461] font-heading">
              {editingRole?.title ? `Edit Role: ${editingRole.title}` : 'Post New Venture Role'}
            </h3>
          </div>

          {editingRole && (
            <form onSubmit={handleSaveRoleModal} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Role Title *</label>
                <input
                  type="text"
                  required
                  value={editingRole.title}
                  onChange={(e) => setEditingRole({ ...editingRole, title: e.target.value })}
                  placeholder="e.g. Lead Embedded IoT Firmware Engineer"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Startup *</label>
                <input
                  type="text"
                  required
                  value={editingRole.startup}
                  onChange={(e) => setEditingRole({ ...editingRole, startup: e.target.value })}
                  placeholder="e.g. AgroSense AI"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Founder Lead</label>
                <input
                  type="text"
                  value={editingRole.founderLead}
                  onChange={(e) => setEditingRole({ ...editingRole, founderLead: e.target.value })}
                  placeholder="e.g. Vikram Reddy, ECE 2026"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Technical Stack (Comma-separated)</label>
                <input
                  type="text"
                  value={(editingRole.stack || []).join(', ')}
                  onChange={(e) => setEditingRole({ ...editingRole, stack: e.target.value.split(',').map(s => s.trim()) })}
                  placeholder="ESP32, FreeRTOS, LoRaWAN, C++"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Commitment</label>
                  <input
                    type="text"
                    value={editingRole.commitment}
                    onChange={(e) => setEditingRole({ ...editingRole, commitment: e.target.value })}
                    placeholder="e.g. Part-Time / Campus Bay"
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Compensation / Equity</label>
                  <input
                    type="text"
                    value={editingRole.compensation}
                    onChange={(e) => setEditingRole({ ...editingRole, compensation: e.target.value })}
                    placeholder="e.g. Equity Vesting (3–5%)"
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsRoleModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="steel-primary" size="sm" className="font-bold">
                  Save Role
                </Button>
              </div>
            </form>
          )}
        </div>
      </Modal>

    </div>
  );
}
