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
  deleteInquiry,
  getHeroConfig, 
  saveHeroConfig,
  saveHeroConfigAsync,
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
  TalentRole,
  getUsers,
  saveUser,
  deleteUser,
  updateUserRole,
  toggleUserBan,
  AdminUserAccount,
  getPitches,
  savePitch,
  updatePitchStatus,
  graduatePitchToIncubatedStartup,
  StudentPitch,
  getMakerspaceBays,
  updateMakerspaceBay,
  MakerspaceBay,
  getSystemControls,
  saveSystemControls,
  SystemControls,
  getGrants,
  saveGrant,
  deleteGrant,
  OpportunityGrant,
  getAuditLogs,
  AuditLogEntry,
  issueAccreditedPass,
  getVenueHeadcount,
  getEventTeams,
  resetAllRegistriesToInstitutionalBaseline
} from '@/lib/data-store';
import { getSiteContent, saveSiteContentAsync, SiteContent } from '@/lib/site-content';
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
  RefreshCw,
  Cpu,
  Key,
  UserPlus,
  Lock,
  Unlock,
  CheckCircle2,
  ArrowRight,
  Send,
  SlidersHorizontal,
  Flame,
  FileCheck2,
  Ticket,
  QrCode,
  Globe
} from 'lucide-react';
import { InstitutionalSummarySheet } from '@/components/admin/InstitutionalSummarySheet';

export default function AdminConsolePage() {
  const [activeTab, setActiveTab] = React.useState<
    'broadcast' | 'startups' | 'pitches' | 'users' | 'governance' | 'events' | 'bays' | 'grants' | 'talent' | 'participants' | 'system' | 'inquiries' | 'site_content'
  >('broadcast');

  // =========================================================================
  // STATE MANAGEMENT
  // =========================================================================

  // 0. Site Content & Global CMS State
  const [siteContent, setSiteContentState] = React.useState<SiteContent>(getSiteContent());
  const [isSavedContent, setIsSavedContent] = React.useState(false);
  const [isSavingContent, setIsSavingContent] = React.useState(false);
  const [contentSaveError, setContentSaveError] = React.useState<string | null>(null);
  const isContentFormDirty = React.useRef(false);

  // 1. Hero & Broadcast State
  const [heroConfig, setHeroConfigState] = React.useState<HeroConfig>(getHeroConfig());
  const [endorsementsText, setEndorsementsText] = React.useState<string>(
    (getHeroConfig().endorsements || ['NAAC A+ Accredited', 'T-Hub Ecosystem Partner', '24/7 Green Makerspace']).join(', ')
  );
  const [isSavedHero, setIsSavedHero] = React.useState(false);
  const [isSavingHero, setIsSavingHero] = React.useState(false);
  const [heroSaveError, setHeroSaveError] = React.useState<string | null>(null);
  const isHeroFormDirty = React.useRef(false);

  // 2. Startups State
  const [startupsList, setStartupsList] = React.useState<Startup[]>([]);
  const [editingStartup, setEditingStartup] = React.useState<Startup | null>(null);
  const [isStartupModalOpen, setIsStartupModalOpen] = React.useState(false);
  const [startupSearch, setStartupSearch] = React.useState('');

  // 3. Pitches State
  const [pitchesList, setPitchesList] = React.useState<StudentPitch[]>([]);
  const [pitchFilter, setPitchFilter] = React.useState('All');
  const [selectedPitch, setSelectedPitch] = React.useState<StudentPitch | null>(null);
  const [isPitchDetailModalOpen, setIsPitchDetailModalOpen] = React.useState(false);

  // 4. Users & RBAC State
  const [usersList, setUsersList] = React.useState<AdminUserAccount[]>([]);
  const [userSearch, setUserSearch] = React.useState('');
  const [userRoleFilter, setUserRoleFilter] = React.useState('All');
  const [isUserModalOpen, setIsUserModalOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<AdminUserAccount | null>(null);

  // 5. Mentors & Governance State
  const [mentorsList, setMentorsList] = React.useState<MentorMember[]>([]);
  const [editingMentor, setEditingMentor] = React.useState<MentorMember | null>(null);
  const [isMentorModalOpen, setIsMentorModalOpen] = React.useState(false);
  const [mentorCategoryFilter, setMentorCategoryFilter] = React.useState('All');

  // 6. Events State
  const [eventsList, setEventsList] = React.useState<EventItem[]>([]);
  const [editingEvent, setEditingEvent] = React.useState<EventItem | null>(null);
  const [isEventModalOpen, setIsEventModalOpen] = React.useState(false);
  const [selectedEventId, setSelectedEventId] = React.useState<string>('');

  // 7. Makerspace Bays State
  const [baysList, setBaysList] = React.useState<MakerspaceBay[]>([]);

  // 8. Grants State
  const [grantsList, setGrantsList] = React.useState<OpportunityGrant[]>([]);
  const [editingGrant, setEditingGrant] = React.useState<OpportunityGrant | null>(null);
  const [isGrantModalOpen, setIsGrantModalOpen] = React.useState(false);

  // 9. Talent Ledger & Roles State
  const [rolesList, setRolesList] = React.useState<TalentRole[]>([]);
  const [editingRole, setEditingRole] = React.useState<TalentRole | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = React.useState(false);
  const [collabRequests, setCollabRequests] = React.useState<any[]>([]);

  // 10. Registrations & VIP Pass Issuer State
  const [registrations, setRegistrations] = React.useState<any[]>([]);
  const [searchParticipant, setSearchParticipant] = React.useState('');
  const [participantStatusFilter, setParticipantStatusFilter] = React.useState('All');
  const [isVipPassModalOpen, setIsVipPassModalOpen] = React.useState(false);
  const [vipName, setVipName] = React.useState('');
  const [vipEmail, setVipEmail] = React.useState('');
  const [vipCollege, setVipCollege] = React.useState('HITAM');
  const [vipBadge, setVipBadge] = React.useState<'VIP Delegate' | 'Keynote Speaker' | 'Jury Evaluator' | 'Student Builder'>('VIP Delegate');
  const [vipTeam, setVipTeam] = React.useState('');

  // 11. System Controls & Audit Logs State
  const [systemControls, setSystemControlsState] = React.useState<SystemControls>(getSystemControls());
  const [auditLogs, setAuditLogs] = React.useState<AuditLogEntry[]>([]);
  const [isSavedSystem, setIsSavedSystem] = React.useState(false);

  // 12. Inquiries State
  const [inquiries, setInquiries] = React.useState<any[]>([]);
  const [isNaacSheetOpen, setIsNaacSheetOpen] = React.useState(false);

  // =========================================================================
  // SYNCHRONIZATION ON MOUNT
  // =========================================================================
  const reloadAllData = React.useCallback(() => {
    if (!isHeroFormDirty.current) {
      const freshHero = getHeroConfig();
      setHeroConfigState(freshHero);
      setEndorsementsText((freshHero.endorsements || ['NAAC A+ Accredited', 'T-Hub Ecosystem Partner', '24/7 Green Makerspace']).join(', '));
    }
    if (!isContentFormDirty.current) {
      setSiteContentState(getSiteContent());
    }
    setStartupsList(getStartups());
    setPitchesList(getPitches());
    setUsersList(getUsers());
    setMentorsList(getMentors());
    const evts = getEvents();
    setEventsList(evts);
    if (evts.length > 0 && !selectedEventId) {
      setSelectedEventId(evts[0].id);
    }
    setBaysList(getMakerspaceBays());
    setGrantsList(getGrants());
    setRolesList(getRoles());
    setSystemControlsState(getSystemControls());
    setAuditLogs(getAuditLogs());

    // Registrations
    const savedRegs = localStorage.getItem('edc_all_registrations');
    if (savedRegs) {
      try {
        setRegistrations(JSON.parse(savedRegs));
      } catch {}
    }

    // Collab Requests
    const savedCollabs = JSON.parse(localStorage.getItem('edc_collab_requests') || '[]');
    setCollabRequests(savedCollabs);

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
  const handleSaveHeroBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingHero(true);
    setHeroSaveError(null);
    try {
      const res = await saveHeroConfigAsync(heroConfig);
      isHeroFormDirty.current = false;
      if (res.success) {
        setIsSavedHero(true);
        setTimeout(() => setIsSavedHero(false), 4000);
      } else {
        setHeroSaveError('Saved locally, but Supabase Cloud sync encountered an error. Check console.');
      }
    } catch (err: any) {
      isHeroFormDirty.current = false;
      setHeroSaveError('Saved locally.');
    } finally {
      setIsSavingHero(false);
    }
  };

  const handleUpdateStat = (idx: number, field: 'label' | 'value' | 'subtext', val: string) => {
    isHeroFormDirty.current = true;
    const updatedStats = [...heroConfig.stats];
    updatedStats[idx] = { ...updatedStats[idx], [field]: val };
    setHeroConfigState({ ...heroConfig, stats: updatedStats });
  };

  // =========================================================================
  // ACTIONS: SITE CONTENT & GLOBAL CMS
  // =========================================================================
  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingContent(true);
    setContentSaveError(null);
    try {
      const res = await saveSiteContentAsync(siteContent);
      isContentFormDirty.current = false;
      if (res.success) {
        setIsSavedContent(true);
        setTimeout(() => setIsSavedContent(false), 4000);
      } else {
        setContentSaveError('Saved locally, but Supabase Cloud sync encountered an error. Check console.');
      }
    } catch (err: any) {
      isContentFormDirty.current = false;
      setContentSaveError('Saved locally.');
    } finally {
      setIsSavingContent(false);
    }
  };

  const handleUpdateStep = (idx: number, field: string, val: string) => {
    isContentFormDirty.current = true;
    const steps = [...siteContent.homepage.methodology.steps];
    steps[idx] = { ...steps[idx], [field]: val } as any;
    setSiteContentState({
      ...siteContent,
      homepage: {
        ...siteContent.homepage,
        methodology: {
          ...siteContent.homepage.methodology,
          steps,
        },
      },
    });
  };

  const handleUpdatePillar = (idx: number, field: 'num' | 'title' | 'detail', val: string) => {
    isContentFormDirty.current = true;
    const pillars = [...siteContent.aboutPage.pillarsSection.pillars];
    pillars[idx] = { ...pillars[idx], [field]: val };
    setSiteContentState({
      ...siteContent,
      aboutPage: {
        ...siteContent.aboutPage,
        pillarsSection: {
          ...siteContent.aboutPage.pillarsSection,
          pillars,
        },
      },
    });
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
  // ACTIONS: PITCHES & FOUNDRY INTAKE
  // =========================================================================
  const handleGraduatePitch = (pitch: StudentPitch) => {
    if (confirm(`Graduate "${pitch.name}" into an officially incubated venture? This will publish it to the public directory and assign Cohort V.`)) {
      graduatePitchToIncubatedStartup(pitch.id);
      setIsPitchDetailModalOpen(false);
    }
  };

  const handleUpdatePitchStatusAction = (pitchId: string, status: StudentPitch['status']) => {
    updatePitchStatus(pitchId, status);
  };

  const handleAwardSeedGrant = (pitch: StudentPitch) => {
    const amountStr = prompt(`Enter Seed Grant amount in INR for "${pitch.name}":`, '100000');
    if (!amountStr) return;
    const amount = Number(amountStr);
    if (isNaN(amount) || amount <= 0) return;
    updatePitchStatus(pitch.id, 'Approved_Incubation', { grantInr: amount });
    alert(`₹${amount.toLocaleString('en-IN')} Seed Grant allocated to "${pitch.name}"!`);
  };

  // =========================================================================
  // ACTIONS: USERS & RBAC
  // =========================================================================
  const handleOpenUserModal = (u?: AdminUserAccount) => {
    if (u) {
      setEditingUser(u);
    } else {
      setEditingUser({
        id: `user-${Date.now()}`,
        email: '',
        fullName: '',
        role: 'student',
        college: 'HITAM Hyderabad',
        department: 'Computer Science',
        status: 'Active',
        isHitamStudent: true,
        createdAt: new Date().toISOString(),
      });
    }
    setIsUserModalOpen(true);
  };

  const handleSaveUserModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !editingUser.email || !editingUser.fullName) return;
    saveUser(editingUser);
    setIsUserModalOpen(false);
    setEditingUser(null);
  };

  const handleRoleChange = (userId: string, newRole: any) => {
    updateUserRole(userId, newRole);
  };

  const handleToggleBan = (userId: string) => {
    toggleUserBan(userId);
  };

  const handleDeleteUser = (userId: string, email: string) => {
    if (confirm(`Purge user account for "${email}"? This action cannot be undone.`)) {
      deleteUser(userId);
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
  // ACTIONS: MAKERSPACE BAYS
  // =========================================================================
  const handleAssignBayStartup = (bayId: string) => {
    const startupNames = startupsList.map(s => s.name).join('\n');
    const chosenName = prompt(`Enter Startup Name to allocate to ${bayId}:\n\nAvailable Ventures:\n${startupNames}`, startupsList[0]?.name);
    if (!chosenName) return;
    const target = startupsList.find(s => s.name.toLowerCase() === chosenName.toLowerCase());
    updateMakerspaceBay(bayId, {
      status: 'Occupied',
      assignedStartupName: chosenName,
      assignedStartupId: target?.id || 'manual-alloc',
    });
  };

  const handleFreeBay = (bayId: string) => {
    updateMakerspaceBay(bayId, {
      status: 'Available',
      assignedStartupName: undefined,
      assignedStartupId: undefined,
    });
  };

  // =========================================================================
  // ACTIONS: GRANTS & CAPITAL PIPELINES
  // =========================================================================
  const handleOpenGrantModal = (g?: OpportunityGrant) => {
    if (g) {
      setEditingGrant(g);
    } else {
      setEditingGrant({
        id: `grant-${Date.now()}`,
        title: '',
        organization: 'Telangana State Innovation Cell (TSIC)',
        category: 'Grant',
        deadline: '2026-12-31',
        grant_or_prize: '₹2,50,000 Seed Grant',
        location: 'Hyderabad, Telangana',
        link_url: 'https://teamtsic.telangana.gov.in',
        description: '',
        eligibility: 'Student founders enrolled in Telangana universities.',
      });
    }
    setIsGrantModalOpen(true);
  };

  const handleSaveGrantModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGrant || !editingGrant.title || !editingGrant.organization) return;
    saveGrant(editingGrant);
    setIsGrantModalOpen(false);
    setEditingGrant(null);
  };

  const handleDeleteGrant = (id: string, title: string) => {
    if (confirm(`Remove grant "${title}" from the public opportunities catalog?`)) {
      deleteGrant(id);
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
  // ACTIONS: PARTICIPANTS & VIP PASS GENERATOR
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

  const handleIssueVipPass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vipName || !vipEmail) return;
    const pass = issueAccreditedPass({
      leadName: vipName,
      leadEmail: vipEmail,
      college: vipCollege,
      department: 'Invited Delegate',
      eventId: selectedEventId || 'concept-fusion-2026',
      badgeType: vipBadge,
      teamName: vipTeam || undefined,
    });
    if (pass) {
      alert(`Accredited Pass ${pass.reg_code} issued successfully for ${vipName}!`);
      setIsVipPassModalOpen(false);
      setVipName('');
      setVipEmail('');
      setVipTeam('');
    }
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

  // =========================================================================
  // ACTIONS: SYSTEM CONTROLS & FACTORY RESET
  // =========================================================================
  const handleSaveSystemControls = (e: React.FormEvent) => {
    e.preventDefault();
    saveSystemControls(systemControls);
    setIsSavedSystem(true);
    setTimeout(() => setIsSavedSystem(false), 3000);
  };

  const handleFactoryReset = () => {
    if (confirm('CAUTION: Are you sure you want to reset all registries to Institutional Baseline? This will clear local edits and restore official HITAM EDC seed data.')) {
      if (prompt('Type "CONFIRM" to proceed with system reset:') === 'CONFIRM') {
        resetAllRegistriesToInstitutionalBaseline();
        alert('All stores successfully re-seeded to institutional baseline.');
        window.location.reload();
      }
    }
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
          ADMIN TOP BANNER (EMERGENCY / MAINTENANCE PREVIEW)
      ========================================================================= */}
      {systemControls.emergencyAlertActive && (
        <div className="w-full bg-rose-600 text-white text-xs px-4 py-2 font-mono flex items-center justify-between border-b border-rose-700">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <AlertTriangle className="h-4 w-4 shrink-0 text-white animate-pulse" />
            <span className="font-bold uppercase tracking-wider">{systemControls.emergencyAlertTitle}:</span>
            <span className="truncate">{systemControls.emergencyAlertMessage}</span>
          </div>
        </div>
      )}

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
                  {systemControls.registrationFreeze && (
                    <span className="text-[10px] font-mono font-bold bg-rose-600/30 text-rose-300 border border-rose-500/50 px-2 py-0.5 rounded">
                      REGISTRATIONS FROZEN
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-0.5 font-mono">
                  Executive Administration · Total System Governance & Incubation Oversight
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
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'broadcast'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <BellRing className="h-3.5 w-3.5" />
            1. Hero & Ticker
          </button>

          <button
            onClick={() => setActiveTab('startups')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'startups'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Rocket className="h-3.5 w-3.5" />
            2. Startups ({startupsList.length})
          </button>

          <button
            onClick={() => setActiveTab('pitches')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'pitches'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            3. Pitch Intake ({pitchesList.length})
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'users'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Key className="h-3.5 w-3.5" />
            4. Users & RBAC ({usersList.length})
          </button>

          <button
            onClick={() => setActiveTab('governance')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'governance'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            5. Governance ({mentorsList.length})
          </button>

          <button
            onClick={() => setActiveTab('events')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'events'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            6. Events ({eventsList.length})
          </button>

          <button
            onClick={() => setActiveTab('bays')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'bays'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            7. Lab Bays (6)
          </button>

          <button
            onClick={() => setActiveTab('grants')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'grants'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            8. Grants ({grantsList.length})
          </button>

          <button
            onClick={() => setActiveTab('talent')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'talent'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            9. Talent Ledger ({rolesList.length})
          </button>

          <button
            onClick={() => setActiveTab('participants')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'participants'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Ticket className="h-3.5 w-3.5" />
            10. Attendees & Passes ({registrations.length})
          </button>

          <button
            onClick={() => setActiveTab('system')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'system'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            11. System & Kill Switches
          </button>

          <button
            onClick={() => setActiveTab('inquiries')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'inquiries'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            12. Inquiries ({inquiries.length})
          </button>

          <button
            onClick={() => setActiveTab('site_content')}
            className={`py-3 px-2 text-xs font-bold font-mono transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'site_content'
                ? 'border-[#174581] text-[#174581]'
                : 'border-transparent text-slate-500 hover:text-[#174581]'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            13. Global Site Content & Page Copy
          </button>

        </div>
      </section>

      {/* =========================================================================
          MAIN WORKSPACE CONTAINER
      ========================================================================= */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* =====================================================================
              LIVE TELEMETRY STRIP & ACCREDITATION ACTION BAR (EDITORIAL GRID)
          ===================================================================== */}
          <div className="mb-8 space-y-4">
            {/* Top Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-500">Registrations</span>
                  <Ticket className="h-3.5 w-3.5 text-[#437BC1]" />
                </div>
                <div className="text-2xl font-bold font-mono text-[#1D3461] mt-1">
                  {registrations.length}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5 font-medium">
                  Conclave Applicants
                </div>
              </div>

              <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-500">Gate Verified</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">
                  {registrations.filter(r => r.attended).length}
                </div>
                <div className="text-[10px] text-emerald-700 font-mono mt-0.5 font-bold">
                  Live Gate Headcount
                </div>
              </div>

              <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-500">Venture Startups</span>
                  <Rocket className="h-3.5 w-3.5 text-[#437BC1]" />
                </div>
                <div className="text-2xl font-bold font-mono text-[#1D3461] mt-1">
                  {startupsList.length}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5 font-medium">
                  Catalyst Incubatees
                </div>
              </div>

              <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-500">Pending Pitches</span>
                  <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                </div>
                <div className="text-2xl font-bold font-mono text-[#174581] mt-1">
                  {pitchesList.filter(p => p.status === 'Under_Review').length}
                </div>
                <div className="text-[10px] text-amber-700 font-medium mt-0.5">
                  Awaiting Evaluation
                </div>
              </div>

              <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded col-span-2 sm:col-span-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-500">Makerspace Bays</span>
                  <Cpu className="h-3.5 w-3.5 text-[#437BC1]" />
                </div>
                <div className="text-2xl font-bold font-mono text-[#1D3461] mt-1">
                  {baysList.filter(b => b.status === 'Occupied').length}/6
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5 font-medium">
                  Active Prototyping
                </div>
              </div>
            </div>

            {/* Accreditation & Conclave Ops Action Bar */}
            <div className="p-4 bg-white border border-[#E2E8F0] rounded flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#174581]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1D3461] font-mono">
                    Conclave Operations & Accreditation Console
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  NAAC Criterion 3.2 Audit Exporter · MIC Rating Engine · Mobile Gate Verification
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link href="/admin/checkin">
                  <Button
                    variant="primary"
                    size="sm"
                    className="text-xs gap-1.5 bg-[#1D3461] hover:bg-[#174581]"
                  >
                    <QrCode className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <span>Launch Gate Scanner (/admin/checkin)</span>
                  </Button>
                </Link>

                <Button
                  onClick={handleExportCSV}
                  variant="outline"
                  size="sm"
                  className="text-xs gap-1.5 border-[#E2E8F0] hover:bg-slate-50 text-slate-700"
                >
                  <Download className="h-3.5 w-3.5 text-slate-600" />
                  <span>Export NAAC A+ (CSV)</span>
                </Button>

                <Button
                  onClick={() => setIsNaacSheetOpen(true)}
                  variant="outline"
                  size="sm"
                  className="text-xs gap-1.5 border-[#437BC1]/30 bg-[#437BC1]/5 text-[#174581] hover:bg-[#437BC1]/10"
                >
                  <FileCheck2 className="h-3.5 w-3.5 text-[#437BC1]" />
                  <span>Print Institutional Summary Sheet</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Institutional Compliance Sheet Modal */}
          <InstitutionalSummarySheet
            isOpen={isNaacSheetOpen}
            onClose={() => setIsNaacSheetOpen(false)}
            metrics={{
              totalRegistrations: registrations.length,
              checkedInCount: registrations.filter(r => r.attended).length,
              activeStartups: startupsList.length,
              pendingPitches: pitchesList.filter(p => p.status === 'Under_Review').length,
              approvedPitches: pitchesList.filter(p => p.status === 'Approved_Incubation').length,
              allocatedBays: baysList.filter(b => b.status === 'Occupied').length,
              openRoles: rolesList.length,
            }}
          />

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
                  <span>Hero headline, announcement ticker, and metrics broadcasted live to the entire website and saved to Supabase Cloud!</span>
                </div>
              )}

              {heroSaveError && (
                <div className="p-3.5 rounded-md bg-amber-50 border border-amber-300 text-xs text-amber-800 flex items-center gap-2 font-mono">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span>{heroSaveError}</span>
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
                        onClick={() => {
                          isHeroFormDirty.current = true;
                          setHeroConfigState({ ...heroConfig, tickerActive: !heroConfig.tickerActive });
                        }}
                        className={`px-3 py-1 rounded text-xs font-mono font-bold transition-colors ${
                          heroConfig.tickerActive ? 'bg-[#174581] text-white' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {heroConfig.tickerActive ? 'ACTIVE' : 'HIDDEN'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          isHeroFormDirty.current = true;
                          setHeroConfigState({ ...heroConfig, tickerUrgent: !heroConfig.tickerUrgent });
                        }}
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
                      onChange={(e) => {
                        isHeroFormDirty.current = true;
                        setHeroConfigState({ ...heroConfig, tickerText: e.target.value });
                      }}
                      className="w-full p-2.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#437BC1] focus:bg-white"
                    />
                  </div>
                </Card>

                {/* 2. Editorial Hero Headlines */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading">
                      2. Homepage Hero Editorial Copy (Left-Side Details)
                    </h3>
                    <p className="text-xs text-slate-500">The primary display title, eyebrow badge, subheadline, CTA buttons, and accreditation tags on the left side</p>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Institutional Eyebrow Badge
                    </label>
                    <input
                      type="text"
                      value={heroConfig.eyebrow ?? ''}
                      onChange={(e) => {
                        isHeroFormDirty.current = true;
                        setHeroConfigState({ ...heroConfig, eyebrow: e.target.value });
                      }}
                      placeholder="e.g. HYDERABAD INSTITUTE OF TECHNOLOGY AND MANAGEMENT · EDC AUTONOMOUS"
                      className="w-full p-2.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs text-slate-900 font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-[#437BC1] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Primary Headline *
                    </label>
                    <input
                      type="text"
                      required
                      value={heroConfig.headline ?? ''}
                      onChange={(e) => {
                        isHeroFormDirty.current = true;
                        setHeroConfigState({ ...heroConfig, headline: e.target.value });
                      }}
                      placeholder="e.g. Student Foundry & Venture Incubation"
                      className="w-full p-2.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#437BC1] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Subheadline / Institutional Mission Statement *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={heroConfig.subheadline ?? ''}
                      onChange={(e) => {
                        isHeroFormDirty.current = true;
                        setHeroConfigState({ ...heroConfig, subheadline: e.target.value });
                      }}
                      placeholder="Catalyzing engineering student IP into venture-backed technology companies through multidisciplinary makerspaces, non-dilutive seed grants, and tier-one VC syndicates."
                      className="w-full p-2.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#437BC1] focus:bg-white leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Primary CTA Button Label
                      </label>
                      <input
                        type="text"
                        value={heroConfig.primaryCtaText ?? ''}
                        onChange={(e) => {
                          isHeroFormDirty.current = true;
                          setHeroConfigState({ ...heroConfig, primaryCtaText: e.target.value });
                        }}
                        placeholder="e.g. Pitch Your Idea"
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Secondary CTA Button Label
                      </label>
                      <input
                        type="text"
                        value={heroConfig.secondaryCtaText ?? ''}
                        onChange={(e) => {
                          isHeroFormDirty.current = true;
                          setHeroConfigState({ ...heroConfig, secondaryCtaText: e.target.value });
                        }}
                        placeholder="e.g. Explore Flagship Conclave"
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Accreditation & Trust Marks (Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={endorsementsText}
                      onChange={(e) => {
                        isHeroFormDirty.current = true;
                        setEndorsementsText(e.target.value);
                        const splitVals = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                        setHeroConfigState({ ...heroConfig, endorsements: splitVals });
                      }}
                      placeholder="NAAC A+ Accredited, T-Hub Ecosystem Partner, 24/7 Green Makerspace"
                      className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                    />
                  </div>
                </Card>

                {/* 3. Flagship Conclave Hero Quota Card */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading">
                      3. Flagship Conclave Snapshot (Right-Side Hero Card)
                    </h3>
                    <p className="text-xs text-slate-500">Controls the card title, description, live registration progress bar and numbers on the hero card</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Conclave Card Title
                      </label>
                      <input
                        type="text"
                        value={heroConfig.conclaveTitle ?? ''}
                        onChange={(e) => {
                          isHeroFormDirty.current = true;
                          setHeroConfigState({ ...heroConfig, conclaveTitle: e.target.value });
                        }}
                        placeholder="e.g. Concept Fusion 2026"
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Conclave Dates
                      </label>
                      <input
                        type="text"
                        value={heroConfig.conclaveDates ?? ''}
                        onChange={(e) => {
                          isHeroFormDirty.current = true;
                          setHeroConfigState({ ...heroConfig, conclaveDates: e.target.value });
                        }}
                        placeholder="e.g. March 18–20, 2026"
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Conclave Card Description / Immersion Scope
                    </label>
                    <textarea
                      rows={2}
                      value={heroConfig.conclaveTagline ?? ''}
                      onChange={(e) => {
                        isHeroFormDirty.current = true;
                        setHeroConfigState({ ...heroConfig, conclaveTagline: e.target.value });
                      }}
                      placeholder="e.g. Multidisciplinary innovation sprint bringing hardware prototypes, faculty mentors, and venture capital syndicates under one campus roof."
                      className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Total Capacity (Teams)
                      </label>
                      <input
                        type="number"
                        value={heroConfig.conclaveSpotsTotal}
                        onChange={(e) => {
                          isHeroFormDirty.current = true;
                          setHeroConfigState({ ...heroConfig, conclaveSpotsTotal: Number(e.target.value) });
                        }}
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
                        onChange={(e) => {
                          isHeroFormDirty.current = true;
                          setHeroConfigState({ ...heroConfig, conclaveSpotsRegistered: Number(e.target.value) });
                        }}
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
                        onChange={(e) => {
                          isHeroFormDirty.current = true;
                          setHeroConfigState({ ...heroConfig, conclavePrize: e.target.value });
                        }}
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
                    disabled={isSavingHero}
                    className="text-xs font-bold gap-2 px-8"
                  >
                    {isSavingHero ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Saving to Supabase & Broadcasting...
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4" />
                        Save & Broadcast Changes Globally
                      </>
                    )}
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
              TAB 3: PITCH INTAKE & VENTURE FOUNDRY DESK
          ===================================================================== */}
          {activeTab === 'pitches' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                    Idea Intake & Evaluation
                  </span>
                  <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                    Confidential Student Pitches & Pre-Incubation Pipeline ({pitchesList.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Review raw student proposals submitted via the &quot;Pitch an Idea&quot; portal. 1-click graduate into incubated ventures.
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {['All', 'Under_Review', 'Shortlisted_DemoDay', 'Approved_Incubation'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setPitchFilter(st)}
                      className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-all ${
                        pitchFilter === st
                          ? 'bg-[#174581] text-white'
                          : 'bg-white text-slate-600 border border-[#E2E8F0] hover:bg-slate-50'
                      }`}
                    >
                      {st.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pitchesList
                  .filter(p => pitchFilter === 'All' || p.status === pitchFilter)
                  .map((pitch) => (
                    <Card key={pitch.id} className="p-5 border-[#E2E8F0] flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2 mb-2">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                            pitch.status === 'Approved_Incubation'
                              ? 'bg-emerald-100 text-emerald-800'
                              : pitch.status === 'Shortlisted_DemoDay'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}>
                            {pitch.status.replace(/_/g, ' ')}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">{pitch.sector}</span>
                        </div>

                        <h4 className="text-base font-bold text-[#1D3461] font-heading">{pitch.name}</h4>
                        <p className="text-[11px] font-mono text-[#437BC1] mt-0.5">{pitch.lead_email}</p>
                        
                        <div className="mt-2 text-xs text-slate-600 space-y-1">
                          <p className="line-clamp-2"><strong>Problem:</strong> {pitch.problem}</p>
                          <p className="line-clamp-2"><strong>Solution:</strong> {pitch.solution}</p>
                        </div>

                        {pitch.seed_grant_inr && (
                          <div className="mt-2 text-[11px] font-mono text-emerald-700 font-bold">
                            Grant Allocated: ₹{pitch.seed_grant_inr.toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
                        <div className="grid grid-cols-2 gap-1.5">
                          <Button
                            variant="steel-primary"
                            size="sm"
                            onClick={() => handleGraduatePitch(pitch)}
                            className="text-[11px] font-bold py-1 w-full justify-center"
                          >
                            Graduate to Startup →
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAwardSeedGrant(pitch)}
                            className="text-[11px] py-1 w-full justify-center text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                          >
                            Award Grant
                          </Button>
                        </div>

                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span>{new Date(pitch.created_at).toLocaleDateString()}</span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleUpdatePitchStatusAction(pitch.id, 'Shortlisted_DemoDay')}
                              className="text-amber-700 hover:underline"
                            >
                              Shortlist
                            </button>
                            <span>·</span>
                            <button
                              onClick={() => handleUpdatePitchStatusAction(pitch.id, 'Rejected')}
                              className="text-red-600 hover:underline"
                            >
                              Archive
                            </button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 4: USERS & RBAC MATRIX
          ===================================================================== */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                    Access & Role Permissions
                  </span>
                  <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                    User Accounts & Role-Based Access Control ({usersList.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Grant administrative privileges, promote students to founder or mentor roles, and suspend accounts.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative w-48 sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs text-slate-900"
                    />
                  </div>

                  <Button
                    variant="steel-primary"
                    size="sm"
                    onClick={() => handleOpenUserModal()}
                    className="text-xs font-bold gap-1.5 shrink-0"
                  >
                    <UserPlus className="h-4 w-4" />
                    Create Account
                  </Button>
                </div>
              </div>

              {/* Users Table */}
              <div className="border border-[#E2E8F0] rounded-md bg-white overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] font-mono font-bold text-slate-600 uppercase tracking-wider">
                    <tr>
                      <th className="p-3 pl-4">User / Email</th>
                      <th className="p-3">Department & College</th>
                      <th className="p-3">Current Role</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Created</th>
                      <th className="p-3 pr-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersList
                      .filter(u => !userSearch || u.email.toLowerCase().includes(userSearch.toLowerCase()) || u.fullName.toLowerCase().includes(userSearch.toLowerCase()))
                      .map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 pl-4">
                            <span className="font-bold text-slate-900 block">{u.fullName}</span>
                            <span className="text-[11px] font-mono text-[#437BC1]">{u.email}</span>
                          </td>
                          <td className="p-3">
                            <div className="text-slate-800">{u.department}</div>
                            <div className="text-slate-400 text-[10px]">{u.college}</div>
                          </td>
                          <td className="p-3">
                            <select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="p-1 bg-white border border-[#E2E8F0] rounded text-[11px] font-mono font-bold text-[#174581]"
                            >
                              <option value="student">student</option>
                              <option value="founder">founder</option>
                              <option value="mentor">mentor</option>
                              <option value="judge">judge</option>
                              <option value="campus_ambassador">campus_ambassador</option>
                              <option value="faculty_advisor">faculty_advisor</option>
                              <option value="admin">admin (super)</option>
                            </select>
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              u.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}>
                              {u.status}
                            </span>
                          </td>
                          <td className="p-3 text-[10px] font-mono text-slate-400">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-3 pr-4 text-right space-x-1.5">
                            <button
                              onClick={() => handleToggleBan(u.id)}
                              className={`p-1.5 rounded border text-xs font-mono font-bold ${
                                u.status === 'Active'
                                  ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              }`}
                              title={u.status === 'Active' ? 'Suspend Account' : 'Reactivate Account'}
                            >
                              {u.status === 'Active' ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u.id, u.email)}
                              className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50"
                              title="Purge Account"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 5: FACULTY, MENTORS & GOVERNANCE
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
              TAB 6: EVENTS & CONCLAVES STUDIO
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
              TAB 7: MAKERSPACE LAB BAYS
          ===================================================================== */}
          {activeTab === 'bays' && (
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                  Physical Prototyping Infrastructure
                </span>
                <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                  HITAM Green Campus Makerspace Bays & Hardware Sandbox
                </h2>
                <p className="text-xs text-slate-500">
                  Manage physical lab occupancy, high-precision equipment allocation, and bench pairing for incubated ventures.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {baysList.map((bay) => (
                  <Card key={bay.id} className="p-5 border-[#E2E8F0] space-y-3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2 mb-2">
                        <span className="text-xs font-mono font-bold text-[#174581]">{bay.bayNumber}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          bay.status === 'Occupied' 
                            ? 'bg-amber-100 text-amber-800' 
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {bay.status}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-[#1D3461] font-heading">{bay.name}</h4>
                      
                      <div className="mt-2 text-xs">
                        <span className="text-slate-500 text-[11px] block">Allocated Venture:</span>
                        <strong className="text-slate-900 font-semibold text-xs">
                          {bay.assignedStartupName || 'None (Open for Booking)'}
                        </strong>
                      </div>

                      <div className="mt-3">
                        <span className="text-[10px] font-mono text-slate-400 block mb-1">Equipment Rig:</span>
                        <div className="flex flex-wrap gap-1">
                          {bay.equipment.map((eq, i) => (
                            <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-50 border border-slate-200 text-slate-600">
                              {eq}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                      {bay.status === 'Occupied' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleFreeBay(bay.id)}
                          className="text-xs py-1 text-slate-600 hover:bg-slate-100 w-full"
                        >
                          Clear Allocation
                        </Button>
                      ) : (
                        <Button
                          variant="steel-primary"
                          size="sm"
                          onClick={() => handleAssignBayStartup(bay.id)}
                          className="text-xs py-1 w-full"
                        >
                          Allocate Venture →
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 8: GRANTS & CAPITAL PIPELINES
          ===================================================================== */}
          {activeTab === 'grants' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                    Capital Pipelines
                  </span>
                  <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                    Institutional Grants & State Accelerators ({grantsList.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Publish non-dilutive government grants, fellowships, and VC acceleration pipelines displayed on the Opportunities portal.
                  </p>
                </div>

                <Button
                  variant="steel-primary"
                  size="sm"
                  onClick={() => handleOpenGrantModal()}
                  className="text-xs font-bold gap-1.5 shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  Add New Grant
                </Button>
              </div>

              <div className="border border-[#E2E8F0] rounded-md divide-y divide-[#E2E8F0] bg-white shadow-xs">
                {grantsList.map((g) => (
                  <div key={g.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC]">
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#1D3461] font-heading">{g.title}</span>
                        <Badge variant="teal" className="text-[10px]">{g.category}</Badge>
                      </div>
                      <p className="text-xs text-slate-500 font-mono">
                        {g.organization} · Deadline: {g.deadline}
                      </p>
                      <p className="text-xs text-slate-600">{g.description}</p>
                      <span className="text-[11px] font-mono text-emerald-700 font-bold block pt-1">
                        Funding: {g.grant_or_prize}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenGrantModal(g)}
                        className="text-xs gap-1"
                      >
                        <Edit className="h-3.5 w-3.5 text-[#437BC1]" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteGrant(g.id, g.title)}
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
              TAB 9: TALENT LEDGER & CO-FOUNDER ROLES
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

              {/* Incoming Collab Requests */}
              <div className="pt-6 border-t border-[#E2E8F0]">
                <h3 className="text-base font-bold text-[#1D3461] font-heading mb-2">
                  Student Talent Applications Received ({collabRequests.length})
                </h3>
                {collabRequests.length === 0 ? (
                  <p className="text-xs text-slate-400 font-mono">No incoming student role applications recorded yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {collabRequests.map((c, i) => (
                      <Card key={i} className="p-4 border-[#E2E8F0] space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <strong className="text-slate-900">{c.applicantName}</strong>
                          <span className="font-mono text-slate-400 text-[10px]">{new Date(c.submittedAt || Date.now()).toLocaleDateString()}</span>
                        </div>
                        <p className="text-[11px] font-mono text-[#437BC1]">Applied: {c.roleTitle} @ {c.startupName}</p>
                        <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100">&ldquo;{c.note || 'No note provided'}&rdquo;</p>
                        <a href={`mailto:${c.applicantEmail}`} className="text-[11px] font-mono text-[#174581] hover:underline block pt-1">
                          Email Applicant: {c.applicantEmail}
                        </a>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 10: PARTICIPANTS & VIP PASS GENERATOR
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
                    Review submissions, approve delegates, record attendance, issue VIP passes, and export authorized CSVs.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsVipPassModalOpen(true)}
                    className="text-xs font-bold gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    Issue VIP / Speaker Pass
                  </Button>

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
                              {reg.badge_type && (
                                <span className="block text-[9px] font-mono text-amber-700 font-normal">[{reg.badge_type}]</span>
                              )}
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
              TAB 11: SYSTEM CONTROLS, KILL SWITCHES & AUDIT TRAIL
          ===================================================================== */}
          {activeTab === 'system' && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                  Supreme Governance
                </span>
                <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                  Platform Architecture, Master Kill Switches & Audit Trail
                </h2>
                <p className="text-xs text-slate-500">
                  Global security overrides, registration freezes, emergency broadcast banner, and cryptographic action logging.
                </p>
              </div>

              {isSavedSystem && (
                <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 flex items-center gap-2 font-mono">
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Platform control state saved and broadcasted!</span>
                </div>
              )}

              {/* Master Kill Switches Form */}
              <form onSubmit={handleSaveSystemControls} className="space-y-4">
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <h3 className="text-sm font-bold text-[#1D3461] font-heading border-b border-[#E2E8F0] pb-2">
                    Master Platform Switches
                  </h3>

                  <div className="space-y-3">
                    {/* Switch 1: Registration Freeze */}
                    <div className="flex items-center justify-between p-3 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
                      <div>
                        <strong className="text-xs text-slate-900 block font-heading">Global Registration Freeze</strong>
                        <span className="text-[11px] text-slate-500">Instantly halt all new event delegate registrations platform-wide</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSystemControlsState({ ...systemControls, registrationFreeze: !systemControls.registrationFreeze })}
                        className={`px-3 py-1 rounded text-xs font-mono font-bold ${
                          systemControls.registrationFreeze ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {systemControls.registrationFreeze ? 'FROZEN (LOCKED)' : 'NORMAL (OPEN)'}
                      </button>
                    </div>

                    {/* Switch 2: Pitch Intake Freeze */}
                    <div className="flex items-center justify-between p-3 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
                      <div>
                        <strong className="text-xs text-slate-900 block font-heading">Student Pitch Intake</strong>
                        <span className="text-[11px] text-slate-500">Controls whether students can submit new idea proposals</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSystemControlsState({ ...systemControls, pitchIntakeActive: !systemControls.pitchIntakeActive })}
                        className={`px-3 py-1 rounded text-xs font-mono font-bold ${
                          systemControls.pitchIntakeActive ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {systemControls.pitchIntakeActive ? 'ACCEPTING' : 'CLOSED'}
                      </button>
                    </div>

                    {/* Switch 3: Maintenance Mode */}
                    <div className="flex items-center justify-between p-3 rounded bg-[#F8FAFC] border border-[#E2E8F0]">
                      <div>
                        <strong className="text-xs text-slate-900 block font-heading">Maintenance Alert Mode</strong>
                        <span className="text-[11px] text-slate-500">Flags public site with scheduled maintenance advisory banner</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSystemControlsState({ ...systemControls, maintenanceMode: !systemControls.maintenanceMode })}
                        className={`px-3 py-1 rounded text-xs font-mono font-bold ${
                          systemControls.maintenanceMode ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {systemControls.maintenanceMode ? 'ACTIVE' : 'OFF'}
                      </button>
                    </div>
                  </div>
                </Card>

                {/* Emergency Red Alert Broadcast */}
                <Card className="p-6 border-[#E2E8F0] space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                    <div>
                      <h3 className="text-sm font-bold text-rose-800 font-heading">
                        Emergency Red Alert Banner
                      </h3>
                      <p className="text-xs text-slate-500">Broadcasts a high-priority red alert at the very top of every public page</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSystemControlsState({ ...systemControls, emergencyAlertActive: !systemControls.emergencyAlertActive })}
                      className={`px-3 py-1 rounded text-xs font-mono font-bold ${
                        systemControls.emergencyAlertActive ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {systemControls.emergencyAlertActive ? 'BROADCASTING' : 'DISABLED'}
                    </button>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Alert Headline</label>
                    <input
                      type="text"
                      value={systemControls.emergencyAlertTitle}
                      onChange={(e) => setSystemControlsState({ ...systemControls, emergencyAlertTitle: e.target.value })}
                      className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-bold text-rose-900"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Alert Message</label>
                    <textarea
                      rows={2}
                      value={systemControls.emergencyAlertMessage}
                      onChange={(e) => setSystemControlsState({ ...systemControls, emergencyAlertMessage: e.target.value })}
                      className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button type="submit" variant="steel-primary" size="sm" className="font-bold">
                      Save Platform Controls
                    </Button>
                  </div>
                </Card>
              </form>

              {/* Cryptographic Audit Trail */}
              <Card className="p-6 border-[#E2E8F0] space-y-3">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading">
                      Cryptographic Administrative Audit Trail ({auditLogs.length} Events)
                    </h3>
                    <p className="text-xs text-slate-500">Real-time immutable log of admin actions, target entities, and timestamps</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
                      const a = document.createElement('a');
                      a.setAttribute('href', dataStr);
                      a.setAttribute('download', `edc-audit-trail-${Date.now()}.json`);
                      a.click();
                    }}
                    className="text-xs gap-1"
                  >
                    <Download className="h-3 w-3" />
                    Download JSON
                  </Button>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#174581]">[{log.action}]</span>
                          <span className="text-slate-800 font-semibold">{log.target}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">{log.details}</p>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Master Factory Reset */}
              <Card className="p-6 border-red-200 bg-red-50/30 space-y-3">
                <div className="border-b border-red-200 pb-2">
                  <h3 className="text-sm font-bold text-red-900 font-heading">
                    Master Factory Reset to Institutional Baseline
                  </h3>
                  <p className="text-xs text-red-700/80">
                    Re-seeds all registries, statistics, events, and venture catalogs to official default records.
                  </p>
                </div>
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleFactoryReset}
                    className="text-xs font-bold text-red-700 border-red-300 hover:bg-red-100 gap-1.5"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-red-700" />
                    Reset All Registries to Baseline
                  </Button>
                </div>
              </Card>

            </div>
          )}

          {/* =====================================================================
              TAB 12: SECRETARIAT & INQUIRIES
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
                        <span className="text-[10px] font-mono text-slate-400">
                          {inq.created_at ? new Date(inq.created_at).toLocaleString() : (inq.timestamp || 'Recent')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 bg-[#F8FAFC] p-3 rounded border border-[#E2E8F0]">
                        {inq.message}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('Delete this inquiry?')) {
                              deleteInquiry(inq.id);
                              reloadAllData();
                            }
                          }}
                          className="text-[11px] text-red-600 hover:text-red-800 font-semibold cursor-pointer inline-flex items-center gap-1"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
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

                    {/* =====================================================================
              TAB 13: GLOBAL SITE CONTENT & PAGE COPY (ZERO HARDCODED CONTENT)
          ===================================================================== */}
          {activeTab === 'site_content' && (
            <div className="space-y-6 max-w-5xl">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#437BC1] font-bold">
                  Institutional Master CMS
                </span>
                <h2 className="text-xl font-bold text-[#1D3461] font-heading">
                  Global Site Content & Page Copy (Zero Hardcoded Text)
                </h2>
                <p className="text-xs text-slate-500">
                  Every section across the entire website is editable here. Changes persist bidirectionally to Supabase Cloud and sync in real time across all open tabs.
                </p>
              </div>

              {isSavedContent && (
                <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 flex items-center gap-2 font-mono">
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>All global site content, copy, and methodology steps successfully saved to Supabase Cloud & broadcasted live!</span>
                </div>
              )}

              {contentSaveError && (
                <div className="p-3.5 rounded-md bg-amber-50 border border-amber-300 text-xs text-amber-800 flex items-center gap-2 font-mono">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span>{contentSaveError}</span>
                </div>
              )}

              <form onSubmit={handleSaveSiteContent} className="space-y-6">

                {/* 1. Brand Identity, Navbar & Footer */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-[#437BC1]" />
                      1. Brand Identity, Navbar & Institutional Footer
                    </h3>
                    <p className="text-xs text-slate-500">Controls the logo text, header subtitle, campus physical address, secretariat phone, email, and accreditation list</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Brand / Site Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={siteContent.brand.siteName ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            brand: { ...siteContent.brand, siteName: e.target.value },
                          });
                        }}
                        placeholder="e.g. EDCHITAM"
                        className="w-full p-2.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-bold text-[#1D3461]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Institution / Header Subtext *
                      </label>
                      <input
                        type="text"
                        required
                        value={siteContent.brand.collegeSubtext ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            brand: { ...siteContent.brand, collegeSubtext: e.target.value },
                          });
                        }}
                        placeholder="e.g. Entrepreneurship Development Cell · Hyderabad"
                        className="w-full p-2.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Brand Tagline & Mission
                    </label>
                    <textarea
                      rows={2}
                      value={siteContent.brand.tagline ?? ''}
                      onChange={(e) => {
                        isContentFormDirty.current = true;
                        setSiteContentState({
                          ...siteContent,
                          brand: { ...siteContent.brand, tagline: e.target.value },
                        });
                      }}
                      className="w-full p-2.5 bg-slate-50 border border-[#E2E8F0] rounded text-xs leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Secretariat Email
                      </label>
                      <input
                        type="email"
                        value={siteContent.brand.contactEmail ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            brand: { ...siteContent.brand, contactEmail: e.target.value },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Contact Phone
                      </label>
                      <input
                        type="text"
                        value={siteContent.brand.contactPhone ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            brand: { ...siteContent.brand, contactPhone: e.target.value },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Operating / Office Hours
                      </label>
                      <input
                        type="text"
                        value={siteContent.brand.officeHours ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            brand: { ...siteContent.brand, officeHours: e.target.value },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Campus Physical Address
                      </label>
                      <input
                        type="text"
                        value={siteContent.brand.campusAddress ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            brand: { ...siteContent.brand, campusAddress: e.target.value },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Copyright String
                      </label>
                      <input
                        type="text"
                        value={siteContent.brand.copyrightText ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            brand: { ...siteContent.brand, copyrightText: e.target.value },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Footer Accreditations (Comma-separated)
                      </label>
                      <input
                        type="text"
                        value={(siteContent.brand.accreditations || []).join(', ')}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            brand: {
                              ...siteContent.brand,
                              accreditations: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Ecosystem Partners (Comma-separated)
                      </label>
                      <input
                        type="text"
                        value={(siteContent.brand.ecosystemPartners || []).join(', ')}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            brand: {
                              ...siteContent.brand,
                              ecosystemPartners: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                  </div>
                </Card>

                {/* 2. Venture Lifecycle Stepper (4 Methodology Stages) */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading flex items-center gap-2">
                      <Layers className="h-4 w-4 text-[#437BC1]" />
                      2. Venture Foundry Lifecycle Stepper (All 4 Incubation Stages)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Controls the 4 interactive methodology phases displayed on the homepage: titles, timelines, narratives, and infrastructure
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Section Eyebrow</label>
                      <input
                        type="text"
                        value={siteContent.homepage.methodology.eyebrow ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            homepage: {
                              ...siteContent.homepage,
                              methodology: { ...siteContent.homepage.methodology, eyebrow: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Section Title</label>
                      <input
                        type="text"
                        value={siteContent.homepage.methodology.title ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            homepage: {
                              ...siteContent.homepage,
                              methodology: { ...siteContent.homepage.methodology, title: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Section Narrative Description</label>
                    <textarea
                      rows={2}
                      value={siteContent.homepage.methodology.description ?? ''}
                      onChange={(e) => {
                        isContentFormDirty.current = true;
                        setSiteContentState({
                          ...siteContent,
                          homepage: {
                            ...siteContent.homepage,
                            methodology: { ...siteContent.homepage.methodology, description: e.target.value },
                          },
                        });
                      }}
                      className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs leading-relaxed"
                    />
                  </div>

                  {/* The 4 Stepper Cards */}
                  <div className="space-y-4 pt-2">
                    {siteContent.homepage.methodology.steps.map((st, sIdx) => (
                      <div key={sIdx} className="p-4 rounded border border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
                        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                          <span className="font-mono font-bold text-xs text-[#174581]">
                            Stage {st.id || `0${sIdx + 1}`}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">Interactive Stepper Tab #{sIdx + 1}</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="text-[11px] font-bold text-slate-700 block mb-1">Step Tab Title</label>
                            <input
                              type="text"
                              value={st.title}
                              onChange={(e) => handleUpdateStep(sIdx, 'title', e.target.value)}
                              className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-bold text-[#1D3461]"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-bold text-slate-700 block mb-1">Timeline Window</label>
                            <input
                              type="text"
                              value={st.timeline}
                              onChange={(e) => handleUpdateStep(sIdx, 'timeline', e.target.value)}
                              className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-bold text-slate-700 block mb-1">CTA Button Text</label>
                            <input
                              type="text"
                              value={st.ctaText}
                              onChange={(e) => handleUpdateStep(sIdx, 'ctaText', e.target.value)}
                              className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">Detailed Headline</label>
                          <input
                            type="text"
                            value={st.headline}
                            onChange={(e) => handleUpdateStep(sIdx, 'headline', e.target.value)}
                            className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-bold text-slate-800"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">Narrative Description</label>
                          <textarea
                            rows={2}
                            value={st.narrative}
                            onChange={(e) => handleUpdateStep(sIdx, 'narrative', e.target.value)}
                            className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs leading-relaxed"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">Campus Infrastructure & Facilities</label>
                          <input
                            type="text"
                            value={st.infrastructure}
                            onChange={(e) => handleUpdateStep(sIdx, 'infrastructure', e.target.value)}
                            className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs text-slate-600"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* 3. Homepage Sections (Portfolio, Talent, Bottom CTA) */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#437BC1]" />
                      3. Homepage Sections (Portfolio, Talent & Bottom Idea Pitch Banner)
                    </h3>
                    <p className="text-xs text-slate-500">Edit titles, subtitles, and button text across the homepage sections</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Portfolio Eyebrow</label>
                      <input
                        type="text"
                        value={siteContent.homepage.portfolioSection.eyebrow ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            homepage: {
                              ...siteContent.homepage,
                              portfolioSection: { ...siteContent.homepage.portfolioSection, eyebrow: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Portfolio Title</label>
                      <input
                        type="text"
                        value={siteContent.homepage.portfolioSection.title ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            homepage: {
                              ...siteContent.homepage,
                              portfolioSection: { ...siteContent.homepage.portfolioSection, title: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Portfolio Link Text</label>
                      <input
                        type="text"
                        value={siteContent.homepage.portfolioSection.linkText ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            homepage: {
                              ...siteContent.homepage,
                              portfolioSection: { ...siteContent.homepage.portfolioSection, linkText: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Talent Ledger Eyebrow</label>
                      <input
                        type="text"
                        value={siteContent.homepage.talentSection.eyebrow ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            homepage: {
                              ...siteContent.homepage,
                              talentSection: { ...siteContent.homepage.talentSection, eyebrow: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Talent Ledger Title</label>
                      <input
                        type="text"
                        value={siteContent.homepage.talentSection.title ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            homepage: {
                              ...siteContent.homepage,
                              talentSection: { ...siteContent.homepage.talentSection, title: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Talent Ledger Description</label>
                    <input
                      type="text"
                      value={siteContent.homepage.talentSection.description ?? ''}
                      onChange={(e) => {
                        isContentFormDirty.current = true;
                        setSiteContentState({
                          ...siteContent,
                          homepage: {
                            ...siteContent.homepage,
                            talentSection: { ...siteContent.homepage.talentSection, description: e.target.value },
                          },
                        });
                      }}
                      className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs"
                    />
                  </div>

                  {/* Bottom Idea Pitch CTA Banner */}
                  <div className="p-4 rounded border border-[#E2E8F0] bg-[#F8FAFC] space-y-3 mt-3">
                    <span className="text-[11px] font-mono font-bold text-[#174581] block uppercase">
                      Bottom Idea Pitch CTA Banner
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Banner Title</label>
                        <input
                          type="text"
                          value={siteContent.homepage.ctaBanner.title ?? ''}
                          onChange={(e) => {
                            isContentFormDirty.current = true;
                            setSiteContentState({
                              ...siteContent,
                              homepage: {
                                ...siteContent.homepage,
                                ctaBanner: { ...siteContent.homepage.ctaBanner, title: e.target.value },
                              },
                            });
                          }}
                          className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Button Text</label>
                        <input
                          type="text"
                          value={siteContent.homepage.ctaBanner.buttonText ?? ''}
                          onChange={(e) => {
                            isContentFormDirty.current = true;
                            setSiteContentState({
                              ...siteContent,
                              homepage: {
                                ...siteContent.homepage,
                                ctaBanner: { ...siteContent.homepage.ctaBanner, buttonText: e.target.value },
                              },
                            });
                          }}
                          className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">Banner Description</label>
                      <textarea
                        rows={2}
                        value={siteContent.homepage.ctaBanner.description ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            homepage: {
                              ...siteContent.homepage,
                              ctaBanner: { ...siteContent.homepage.ctaBanner, description: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs leading-relaxed"
                      />
                    </div>
                  </div>
                </Card>

                {/* 4. About / Incubation Page Copy */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading flex items-center gap-2">
                      <FileCheck2 className="h-4 w-4 text-[#437BC1]" />
                      4. About / Incubation Page Copy & 4 Foundational Pillars
                    </h3>
                    <p className="text-xs text-slate-500">Edit header copy, campus panoramic facility banner, and the 4 foundational pillars</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Header Eyebrow</label>
                      <input
                        type="text"
                        value={siteContent.aboutPage.header.eyebrow ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            aboutPage: {
                              ...siteContent.aboutPage,
                              header: { ...siteContent.aboutPage.header, eyebrow: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Header Title</label>
                      <input
                        type="text"
                        value={siteContent.aboutPage.header.title ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            aboutPage: {
                              ...siteContent.aboutPage,
                              header: { ...siteContent.aboutPage.header, title: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Header Mission Narrative</label>
                    <textarea
                      rows={2}
                      value={siteContent.aboutPage.header.description ?? ''}
                      onChange={(e) => {
                        isContentFormDirty.current = true;
                        setSiteContentState({
                          ...siteContent,
                          aboutPage: {
                            ...siteContent.aboutPage,
                            header: { ...siteContent.aboutPage.header, description: e.target.value },
                          },
                        });
                      }}
                      className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs leading-relaxed"
                    />
                  </div>

                  {/* Panoramic Banner */}
                  <div className="p-4 rounded border border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
                    <span className="text-[11px] font-mono font-bold text-[#174581] block uppercase">
                      Panoramic Campus Banner Card
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Badge Text</label>
                        <input
                          type="text"
                          value={siteContent.aboutPage.panoramicBanner.badge ?? ''}
                          onChange={(e) => {
                            isContentFormDirty.current = true;
                            setSiteContentState({
                              ...siteContent,
                              aboutPage: {
                                ...siteContent.aboutPage,
                                panoramicBanner: { ...siteContent.aboutPage.panoramicBanner, badge: e.target.value },
                              },
                            });
                          }}
                          className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Banner Title</label>
                        <input
                          type="text"
                          value={siteContent.aboutPage.panoramicBanner.title ?? ''}
                          onChange={(e) => {
                            isContentFormDirty.current = true;
                            setSiteContentState({
                              ...siteContent,
                              aboutPage: {
                                ...siteContent.aboutPage,
                                panoramicBanner: { ...siteContent.aboutPage.panoramicBanner, title: e.target.value },
                              },
                            });
                          }}
                          className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-bold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">Banner Badges (Comma-separated)</label>
                      <input
                        type="text"
                        value={(siteContent.aboutPage.panoramicBanner.badges || []).join(', ')}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            aboutPage: {
                              ...siteContent.aboutPage,
                              panoramicBanner: {
                                ...siteContent.aboutPage.panoramicBanner,
                                badges: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                              },
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* 4 Pillars */}
                  <div className="space-y-3 pt-2">
                    <span className="text-xs font-bold text-[#1D3461] block">
                      The 4 Foundational Pillars:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {siteContent.aboutPage.pillarsSection.pillars.map((pil, pIdx) => (
                        <div key={pIdx} className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0] space-y-2">
                          <span className="font-mono text-[10px] font-bold text-[#174581] block">
                            Pillar 0{pIdx + 1}
                          </span>
                          <div>
                            <label className="text-[10px] font-bold text-slate-700 block mb-0.5">Title</label>
                            <input
                              type="text"
                              value={pil.title}
                              onChange={(e) => handleUpdatePillar(pIdx, 'title', e.target.value)}
                              className="w-full p-1 bg-white border border-[#E2E8F0] rounded text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-700 block mb-0.5">Detail & Framework Narrative</label>
                            <textarea
                              rows={3}
                              value={pil.detail}
                              onChange={(e) => handleUpdatePillar(pIdx, 'detail', e.target.value)}
                              className="w-full p-1 bg-white border border-[#E2E8F0] rounded text-[11px] leading-relaxed"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                {/* 5. Contact Page & Secretariat Desk */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading flex items-center gap-2">
                      <Mail className="h-4 w-4 text-[#437BC1]" />
                      5. Contact Page Copy & Secretariat Desk
                    </h3>
                    <p className="text-xs text-slate-500">Edit contact header, secretariat desk information, and physical room location</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Header Badge</label>
                      <input
                        type="text"
                        value={siteContent.contactPage.header.badge ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            contactPage: {
                              ...siteContent.contactPage,
                              header: { ...siteContent.contactPage.header, badge: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Header Title</label>
                      <input
                        type="text"
                        value={siteContent.contactPage.header.title ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            contactPage: {
                              ...siteContent.contactPage,
                              header: { ...siteContent.contactPage.header, title: e.target.value },
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Header Description</label>
                    <input
                      type="text"
                      value={siteContent.contactPage.header.description ?? ''}
                      onChange={(e) => {
                        isContentFormDirty.current = true;
                        setSiteContentState({
                          ...siteContent,
                          contactPage: {
                            ...siteContent.contactPage,
                            header: { ...siteContent.contactPage.header, description: e.target.value },
                          },
                        });
                      }}
                      className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Secretariat Desk Title</label>
                      <input
                        type="text"
                        value={siteContent.contactPage.secretariatTitle ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            contactPage: {
                              ...siteContent.contactPage,
                              secretariatTitle: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Secretariat Desk Subtitle</label>
                      <input
                        type="text"
                        value={siteContent.contactPage.secretariatSubtitle ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            contactPage: {
                              ...siteContent.contactPage,
                              secretariatSubtitle: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Secretariat Desk Email</label>
                      <input
                        type="email"
                        value={siteContent.contactPage.email ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            contactPage: {
                              ...siteContent.contactPage,
                              email: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Secretariat Desk Phone</label>
                      <input
                        type="text"
                        value={siteContent.contactPage.phone ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            contactPage: {
                              ...siteContent.contactPage,
                              phone: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Secretariat Office Hours</label>
                      <input
                        type="text"
                        value={siteContent.contactPage.officeHours ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            contactPage: {
                              ...siteContent.contactPage,
                              officeHours: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                    </div>
                  </div>
                </Card>

                {/* 6. Directory Page Headings */}
                <Card className="p-6 border-[#E2E8F0] space-y-4">
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <h3 className="text-sm font-bold text-[#1D3461] font-heading flex items-center gap-2">
                      <Layers className="h-4 w-4 text-[#437BC1]" />
                      6. Directory Page Headings (Startups, Opportunities, Events & Team)
                    </h3>
                    <p className="text-xs text-slate-500">Edit the display headers for each of the main directories</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Startups Page */}
                    <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0] space-y-2">
                      <span className="font-mono text-[10px] font-bold text-[#174581] block uppercase">
                        Startups Directory Page (/startups)
                      </span>
                      <input
                        type="text"
                        placeholder="Eyebrow"
                        value={siteContent.startupsPage.eyebrow ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            startupsPage: {
                              ...siteContent.startupsPage,
                              eyebrow: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Title"
                        value={siteContent.startupsPage.title ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            startupsPage: {
                              ...siteContent.startupsPage,
                              title: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                      <textarea
                        rows={2}
                        placeholder="Description"
                        value={siteContent.startupsPage.description ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            startupsPage: {
                              ...siteContent.startupsPage,
                              description: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs leading-relaxed"
                      />
                    </div>

                    {/* Opportunities Page */}
                    <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0] space-y-2">
                      <span className="font-mono text-[10px] font-bold text-[#174581] block uppercase">
                        Opportunities Page (/opportunities)
                      </span>
                      <input
                        type="text"
                        placeholder="Eyebrow"
                        value={siteContent.opportunitiesPage.eyebrow ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            opportunitiesPage: {
                              ...siteContent.opportunitiesPage,
                              eyebrow: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Title"
                        value={siteContent.opportunitiesPage.title ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            opportunitiesPage: {
                              ...siteContent.opportunitiesPage,
                              title: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                      <textarea
                        rows={2}
                        placeholder="Description"
                        value={siteContent.opportunitiesPage.description ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            opportunitiesPage: {
                              ...siteContent.opportunitiesPage,
                              description: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs leading-relaxed"
                      />
                    </div>

                    {/* Events Page */}
                    <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0] space-y-2">
                      <span className="font-mono text-[10px] font-bold text-[#174581] block uppercase">
                        Events & Conclave Page (/events)
                      </span>
                      <input
                        type="text"
                        placeholder="Eyebrow"
                        value={siteContent.eventsPage.eyebrow ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            eventsPage: {
                              ...siteContent.eventsPage,
                              eyebrow: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Title"
                        value={siteContent.eventsPage.title ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            eventsPage: {
                              ...siteContent.eventsPage,
                              title: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                      <textarea
                        rows={2}
                        placeholder="Description"
                        value={siteContent.eventsPage.description ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            eventsPage: {
                              ...siteContent.eventsPage,
                              description: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs leading-relaxed"
                      />
                    </div>

                    {/* Team Page */}
                    <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0] space-y-2">
                      <span className="font-mono text-[10px] font-bold text-[#174581] block uppercase">
                        Team & Governance Page (/team)
                      </span>
                      <input
                        type="text"
                        placeholder="Eyebrow"
                        value={siteContent.teamPage.eyebrow ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            teamPage: {
                              ...siteContent.teamPage,
                              eyebrow: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Title"
                        value={siteContent.teamPage.title ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            teamPage: {
                              ...siteContent.teamPage,
                              title: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs font-bold"
                      />
                      <textarea
                        rows={2}
                        placeholder="Description"
                        value={siteContent.teamPage.description ?? ''}
                        onChange={(e) => {
                          isContentFormDirty.current = true;
                          setSiteContentState({
                            ...siteContent,
                            teamPage: {
                              ...siteContent.teamPage,
                              description: e.target.value,
                            },
                          });
                        }}
                        className="w-full p-1.5 bg-white border border-[#E2E8F0] rounded text-xs leading-relaxed"
                      />
                    </div>
                  </div>
                </Card>

                {/* Submit Bar */}
                <div className="flex justify-end pt-2 pb-6">
                  <Button
                    type="submit"
                    variant="steel-primary"
                    size="lg"
                    disabled={isSavingContent}
                    className="text-xs font-bold gap-2 px-8"
                  >
                    {isSavingContent ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Saving to Supabase & Broadcasting...
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4" />
                        Save & Broadcast All Site Content Globally
                      </>
                    )}
                  </Button>
                </div>

              </form>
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
          MODAL: CREATE / EDIT USER ACCOUNT
      ========================================================================= */}
      <Modal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2">
            <span className="text-[10px] font-mono uppercase text-[#437BC1] font-bold">
              Identity Management
            </span>
            <h3 className="text-lg font-bold text-[#1D3461] font-heading">
              {editingUser?.email ? `Edit User: ${editingUser.email}` : 'Create Account'}
            </h3>
          </div>

          {editingUser && (
            <form onSubmit={handleSaveUserModal} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editingUser.fullName}
                  onChange={(e) => setEditingUser({ ...editingUser, fullName: e.target.value })}
                  placeholder="e.g. Rahul Varma"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Official Email *</label>
                <input
                  type="email"
                  required
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  placeholder="student@hitam.org"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Designated Role *</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono font-bold text-[#174581]"
                  >
                    <option value="student">student</option>
                    <option value="founder">founder</option>
                    <option value="mentor">mentor</option>
                    <option value="judge">judge</option>
                    <option value="campus_ambassador">campus_ambassador</option>
                    <option value="faculty_advisor">faculty_advisor</option>
                    <option value="admin">admin (super)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Department</label>
                  <input
                    type="text"
                    value={editingUser.department}
                    onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                    placeholder="Computer Science"
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">College / Institution</label>
                <input
                  type="text"
                  value={editingUser.college}
                  onChange={(e) => setEditingUser({ ...editingUser, college: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsUserModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="steel-primary" size="sm" className="font-bold">
                  Save Account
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
          MODAL: CREATE / EDIT GRANT
      ========================================================================= */}
      <Modal
        isOpen={isGrantModalOpen}
        onClose={() => setIsGrantModalOpen(false)}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2">
            <span className="text-[10px] font-mono uppercase text-[#437BC1] font-bold">
              Capital Pipeline
            </span>
            <h3 className="text-lg font-bold text-[#1D3461] font-heading">
              {editingGrant?.title ? `Edit: ${editingGrant.title}` : 'Add Institutional Grant'}
            </h3>
          </div>

          {editingGrant && (
            <form onSubmit={handleSaveGrantModal} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Grant / Program Title *</label>
                <input
                  type="text"
                  required
                  value={editingGrant.title}
                  onChange={(e) => setEditingGrant({ ...editingGrant, title: e.target.value })}
                  placeholder="e.g. TSIC Rural Innovator Catalyst Grant"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Host Organization *</label>
                <input
                  type="text"
                  required
                  value={editingGrant.organization}
                  onChange={(e) => setEditingGrant({ ...editingGrant, organization: e.target.value })}
                  placeholder="e.g. Telangana State Innovation Cell"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Funding / Prize</label>
                  <input
                    type="text"
                    value={editingGrant.grant_or_prize}
                    onChange={(e) => setEditingGrant({ ...editingGrant, grant_or_prize: e.target.value })}
                    placeholder="e.g. ₹5,00,000 Non-Dilutive Grant"
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Application Deadline</label>
                  <input
                    type="date"
                    value={editingGrant.deadline}
                    onChange={(e) => setEditingGrant({ ...editingGrant, deadline: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Application URL</label>
                <input
                  type="url"
                  value={editingGrant.link_url}
                  onChange={(e) => setEditingGrant({ ...editingGrant, link_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingGrant.description}
                  onChange={(e) => setEditingGrant({ ...editingGrant, description: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsGrantModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="steel-primary" size="sm" className="font-bold">
                  Save Grant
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
                  placeholder="e.g. Student Lead, ECE 2026"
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

      {/* =========================================================================
          MODAL: ISSUE VIP / ACCREDITED PASS
      ========================================================================= */}
      <Modal
        isOpen={isVipPassModalOpen}
        onClose={() => setIsVipPassModalOpen(false)}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2">
            <span className="text-[10px] font-mono uppercase text-[#437BC1] font-bold">
              Manual Accreditation Studio
            </span>
            <h3 className="text-lg font-bold text-[#1D3461] font-heading">
              Issue Official Accredited Pass
            </h3>
          </div>

          <form onSubmit={handleIssueVipPass} className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Delegate / Guest Name *</label>
              <input
                type="text"
                required
                value={vipName}
                onChange={(e) => setVipName(e.target.value)}
                placeholder="e.g. Prof. Rajesh Kumar (VC / Speaker)"
                className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Delegate Email *</label>
              <input
                type="email"
                required
                value={vipEmail}
                onChange={(e) => setVipEmail(e.target.value)}
                placeholder="delegate@domain.com"
                className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Accreditation Badge</label>
                <select
                  value={vipBadge}
                  onChange={(e) => setVipBadge(e.target.value as any)}
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono font-bold text-[#174581]"
                >
                  <option value="VIP Delegate">VIP Delegate</option>
                  <option value="Keynote Speaker">Keynote Speaker</option>
                  <option value="Jury Evaluator">Jury Evaluator</option>
                  <option value="Student Builder">Student Builder</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Institution / Organization</label>
                <input
                  type="text"
                  value={vipCollege}
                  onChange={(e) => setVipCollege(e.target.value)}
                  placeholder="HITAM / T-Hub / IIT-H"
                  className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Team Name (Optional)</label>
              <input
                type="text"
                value={vipTeam}
                onChange={(e) => setVipTeam(e.target.value)}
                placeholder="Leave blank for individual"
                className="w-full p-2 bg-slate-50 border border-[#E2E8F0] rounded font-mono"
              />
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsVipPassModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="steel-primary" size="sm" className="font-bold">
                Generate & Issue Pass
              </Button>
            </div>
          </form>
        </div>
      </Modal>

    </div>
  );
}
