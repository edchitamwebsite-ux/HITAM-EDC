import { EventItem, Startup, OpportunityItem } from '@/types';
import { INSTITUTIONAL_STATS } from '@/lib/data';
import { createClient } from '@/lib/supabase/client';

// ==============================================================================
// 1. DATA MODELS & TYPES
// ==============================================================================

export interface TalentRole {
  id: string;
  title: string;
  startup: string;
  founderLead: string;
  stack: string[];
  commitment: string;
  compensation: string;
}

export interface MentorMember {
  id: string;
  name: string;
  role: string;
  category: 'Faculty Advisory' | 'Student Steering Committee' | 'Executive Council' | 'Industry Mentor';
  department: string;
  affiliation?: string;
  responsibility?: string;
  email?: string;
  image?: string;
  bio?: string;
}

export interface HeroConfig {
  headline: string;
  subheadline: string;
  eyebrow?: string;
  primaryCtaText?: string;
  secondaryCtaText?: string;
  endorsements?: string[];
  conclaveTitle?: string;
  conclaveTagline?: string;
  tickerText: string;
  tickerActive: boolean;
  tickerUrgent: boolean;
  conclaveSpotsTotal: number;
  conclaveSpotsRegistered: number;
  conclavePrize: string;
  conclaveDates: string;
  stats: Array<{ label: string; value: string; subtext: string }>;
}

export interface AdminUserAccount {
  id: string;
  email: string;
  fullName: string;
  role: 'student' | 'founder' | 'mentor' | 'judge' | 'campus_ambassador' | 'faculty_advisor' | 'admin';
  college: string;
  department: string;
  status: 'Active' | 'Suspended' | 'Pending_Verification';
  isHitamStudent: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface StudentPitch {
  id: string;
  name: string;
  tagline: string;
  problem: string;
  solution: string;
  sector: string;
  stage: string;
  lead_email: string;
  funding_requested?: number;
  status: 'Under_Review' | 'Approved_Incubation' | 'Shortlisted_DemoDay' | 'Revisions_Needed' | 'Rejected';
  assigned_mentor?: string;
  allocated_bay?: string;
  seed_grant_inr?: number;
  created_at: string;
}

export interface MakerspaceBay {
  id: string;
  bayNumber: string;
  name: string;
  status: 'Occupied' | 'Available' | 'Maintenance';
  assignedStartupId?: string;
  assignedStartupName?: string;
  equipment: string[];
}

export interface SystemControls {
  maintenanceMode: boolean;
  registrationFreeze: boolean;
  pitchIntakeActive: boolean;
  emergencyAlertActive: boolean;
  emergencyAlertTitle: string;
  emergencyAlertMessage: string;
  allowNewSignups: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  adminEmail: string;
  action: string;
  target: string;
  details: string;
}

export interface OpportunityGrant {
  id: string;
  title: string;
  organization: string;
  category: 'Incubation' | 'Hackathon' | 'Grant' | 'Fellowship';
  deadline: string;
  grant_or_prize: string;
  location: string;
  link_url: string;
  description: string;
  eligibility: string;
}

export interface EventTeamMember {
  id: string;
  name: string;
  email: string;
  rollNo: string;
  department: string;
  yearOfStudy?: number;
}

export interface EventTeam {
  id: string;
  eventId: string;
  eventName: string;
  teamName: string;
  inviteCode: string; // e.g. EDC-CF84
  track: 'AI/ML & Edge Computing' | 'CleanTech & EV Mobility' | 'Smart Cities & IoT' | 'HealthTech & MedDev' | 'Agritech' | 'Open Innovation';
  leadName: string;
  leadEmail: string;
  leadRollNo: string;
  leadPhone?: string;
  members: EventTeamMember[];
  qrToken: string;
  checkedIn: boolean;
  checkedInAt?: string;
  checkedInBy?: string;
  createdAt: string;
}

export interface MakerspaceBooking {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  bayId: string;
  bayName: string;
  date: string;
  timeSlot: string;
  purpose: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
}

export interface BuilderProfile {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  rollNo: string;
  department: string;
  yearOfStudy: number;
  headline: string;
  skills: string[];
  lookingFor: string[];
  bio: string;
  githubUrl?: string;
  linkedinUrl?: string;
  isOpenToCollaborate: boolean;
}

// ==============================================================================
// 2. ZERO-MOCK BASELINES (NO FAKE COMPANIES, EVENTS OR MENTORS)
// ==============================================================================

export const DEFAULT_HERO_CONFIG: HeroConfig = {
  headline: 'Student Foundry & Venture Incubation',
  subheadline: 'Catalyzing engineering student IP into venture-backed technology companies through multidisciplinary makerspaces, non-dilutive seed grants, and tier-one VC syndicates.',
  eyebrow: 'HYDERABAD INSTITUTE OF TECHNOLOGY AND MANAGEMENT · EDC AUTONOMOUS',
  primaryCtaText: 'Pitch Your Idea',
  secondaryCtaText: 'Explore Flagship Conclave',
  endorsements: ['NAAC A+ Accredited', 'T-Hub Ecosystem Partner', '24/7 Green Makerspace'],
  conclaveTitle: 'Concept Fusion 2026',
  conclaveTagline: 'Multidisciplinary innovation sprint bringing hardware prototypes, faculty mentors, and venture capital syndicates under one campus roof.',
  tickerText: 'Concept Fusion 2026: Registrations Open — Limited Venue Capacity',
  tickerActive: true,
  tickerUrgent: false,
  conclaveSpotsTotal: 50,
  conclaveSpotsRegistered: 0,
  conclavePrize: '₹2,50,000 Prize Pool',
  conclaveDates: 'December 11–13, 2026',
  stats: INSTITUTIONAL_STATS,
};

const DEFAULT_MAKERSPACE_BAYS: MakerspaceBay[] = [
  {
    id: 'bay-1',
    bayNumber: 'Bay 01',
    name: 'IoT Telemetry & Edge Sensor Lab',
    status: 'Available',
    equipment: ['ESP32 Dev Kits', 'LoRaWAN Gateway', 'Spectrum Analyzer', 'SMD Rework Station'],
  },
  {
    id: 'bay-2',
    bayNumber: 'Bay 02',
    name: 'Power Electronics & High-Voltage Sandbox',
    status: 'Available',
    equipment: ['Chroma Solar Array Simulator', 'Fluke Thermal Camera', 'Isolated Power Supplies'],
  },
  {
    id: 'bay-3',
    bayNumber: 'Bay 03',
    name: 'Edge AI Inference Rig & Microservices Lab',
    status: 'Available',
    equipment: ['Dual NVIDIA RTX 4090 Workstation', 'Jetson AGX Orin 64GB', '10Gbps Air-Gapped Switch'],
  },
  {
    id: 'bay-4',
    bayNumber: 'Bay 04',
    name: 'Sustainable Polymers & Material Prototyping',
    status: 'Available',
    equipment: ['Hydraulic Stamping Press', 'Tensile Test Gauge', 'High-Temp Drying Oven'],
  },
  {
    id: 'bay-5',
    bayNumber: 'Bay 05',
    name: 'Drone Telemetry & Autonomous Rovers Bench',
    status: 'Available',
    equipment: ['PX4 Flight Telemetry Bench', 'Carbon Fiber CNC Router', 'Battery Balance Loaders'],
  },
  {
    id: 'bay-6',
    bayNumber: 'Bay 06',
    name: 'Precision PCB Milling & High-Speed SMD Assembly',
    status: 'Available',
    equipment: ['LPKF ProtoMat PCB Router', 'Vision Pick-and-Place Machine', 'Reflow Soldering Oven'],
  },
];

const DEFAULT_SYSTEM_CONTROLS: SystemControls = {
  maintenanceMode: false,
  registrationFreeze: false,
  pitchIntakeActive: true,
  emergencyAlertActive: false,
  emergencyAlertTitle: 'Campus Notice',
  emergencyAlertMessage: '',
  allowNewSignups: true,
};

// All other collections start completely empty — 100% genuine user data from Supabase
const DEFAULT_MENTORS: MentorMember[] = [];
const DEFAULT_ROLES: TalentRole[] = [];
const DEFAULT_USERS: AdminUserAccount[] = [];
const DEFAULT_PITCHES: StudentPitch[] = [];
const DEFAULT_EVENT_TEAMS: EventTeam[] = [];
const DEFAULT_BUILDER_PROFILES: BuilderProfile[] = [];
const DEFAULT_MAKERSPACE_BOOKINGS: MakerspaceBooking[] = [];
const DEFAULT_AUDIT_LOGS: AuditLogEntry[] = [];
const DEFAULT_GRANTS: OpportunityGrant[] = [];

// ==============================================================================
// 3. REACTIVE EVENT BUS & SUPABASE CLIENT INITIALIZATION
// ==============================================================================

let cachedSupabase: ReturnType<typeof createClient> | null = null;
export function getSupabase() {
  if (typeof window === 'undefined') return null;
  if (!cachedSupabase) {
    try {
      cachedSupabase = createClient();
    } catch (e) {
      console.warn('Supabase client initialization warning:', e);
    }
  }
  return cachedSupabase;
}

export function notifyStoreUpdate(entity: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('edc_store_updated', { detail: { entity, timestamp: Date.now() } }));
    try {
      localStorage.setItem('edc_store_sync_broadcast', `${entity}_${Date.now()}`);
    } catch {}
  }
}

// Cross-tab synchronization listener
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'edc_store_sync_broadcast' || (e.key && e.key.startsWith('edc_'))) {
      window.dispatchEvent(new CustomEvent('edc_store_updated', { detail: { entity: e.key, fromStorage: true, timestamp: Date.now() } }));
    }
  });
}

export function onStoreUpdate(callback: (entity?: string) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent;
    callback(custom.detail?.entity);
  };
  window.addEventListener('edc_store_updated', handler);
  return () => window.removeEventListener('edc_store_updated', handler);
}

// ==============================================================================
// 4. BI-DIRECTIONAL SUPABASE SYNCHRONIZER
// Pulls live data from Supabase Cloud on load and pushes every change to Supabase
// ==============================================================================

let isSyncing = false;
export async function syncFromSupabase() {
  if (typeof window === 'undefined' || isSyncing) return;
  const supabase = getSupabase();
  if (!supabase) return;

  isSyncing = true;
  try {
    // 1. System Config & Ticker
    const { data: configData } = await supabase.from('system_config').select('*').eq('id', 'primary').maybeSingle();
    if (configData) {
      let statsList = DEFAULT_HERO_CONFIG.stats;
      let extraMeta: any = {};
      if (Array.isArray(configData.stats)) {
        statsList = configData.stats;
      } else if (configData.stats && typeof configData.stats === 'object') {
        statsList = Array.isArray(configData.stats.metrics) ? configData.stats.metrics : DEFAULT_HERO_CONFIG.stats;
        extraMeta = configData.stats;
      }

      const currentLocal = getHeroConfig();
      const mergedConfig: HeroConfig = {
        headline: configData.headline || currentLocal.headline || DEFAULT_HERO_CONFIG.headline,
        subheadline: configData.subheadline || currentLocal.subheadline || DEFAULT_HERO_CONFIG.subheadline,
        eyebrow: configData.eyebrow || extraMeta.eyebrow || currentLocal.eyebrow || DEFAULT_HERO_CONFIG.eyebrow,
        primaryCtaText: configData.primary_cta_text || extraMeta.primaryCtaText || currentLocal.primaryCtaText || DEFAULT_HERO_CONFIG.primaryCtaText,
        secondaryCtaText: configData.secondary_cta_text || extraMeta.secondaryCtaText || currentLocal.secondaryCtaText || DEFAULT_HERO_CONFIG.secondaryCtaText,
        endorsements: (Array.isArray(configData.endorsements) && configData.endorsements.length > 0)
          ? configData.endorsements
          : (Array.isArray(extraMeta.endorsements) && extraMeta.endorsements.length > 0)
            ? extraMeta.endorsements
            : currentLocal.endorsements || DEFAULT_HERO_CONFIG.endorsements,
        conclaveTitle: configData.conclave_title || extraMeta.conclaveTitle || currentLocal.conclaveTitle || DEFAULT_HERO_CONFIG.conclaveTitle,
        conclaveTagline: configData.conclave_tagline || extraMeta.conclaveTagline || currentLocal.conclaveTagline || DEFAULT_HERO_CONFIG.conclaveTagline,
        tickerText: configData.ticker_text || currentLocal.tickerText || DEFAULT_HERO_CONFIG.tickerText,
        tickerActive: configData.ticker_active ?? currentLocal.tickerActive ?? DEFAULT_HERO_CONFIG.tickerActive,
        tickerUrgent: configData.ticker_urgent ?? currentLocal.tickerUrgent ?? DEFAULT_HERO_CONFIG.tickerUrgent,
        conclaveSpotsTotal: configData.conclave_spots_total ?? currentLocal.conclaveSpotsTotal ?? DEFAULT_HERO_CONFIG.conclaveSpotsTotal,
        conclaveSpotsRegistered: configData.conclave_spots_registered ?? currentLocal.conclaveSpotsRegistered ?? DEFAULT_HERO_CONFIG.conclaveSpotsRegistered,
        conclavePrize: configData.conclave_prize || currentLocal.conclavePrize || DEFAULT_HERO_CONFIG.conclavePrize,
        conclaveDates: configData.conclave_dates || currentLocal.conclaveDates || DEFAULT_HERO_CONFIG.conclaveDates,
        stats: (Array.isArray(statsList) && statsList.length > 0) ? statsList : currentLocal.stats || DEFAULT_HERO_CONFIG.stats,
      };
      localStorage.setItem('edc_hero_config', JSON.stringify(mergedConfig));

      const mergedControls: SystemControls = {
        maintenanceMode: configData.maintenance_mode ?? false,
        registrationFreeze: configData.registration_freeze ?? false,
        pitchIntakeActive: configData.pitch_intake_active ?? true,
        emergencyAlertActive: configData.emergency_alert_active ?? false,
        emergencyAlertTitle: configData.emergency_alert_title || 'Campus Notice',
        emergencyAlertMessage: configData.emergency_alert_message || '',
        allowNewSignups: configData.allow_new_signups ?? true,
      };
      localStorage.setItem('edc_system_controls', JSON.stringify(mergedControls));

      if (extraMeta.siteContent && typeof extraMeta.siteContent === 'object') {
        localStorage.setItem('edc_site_content', JSON.stringify(extraMeta.siteContent));
      }
    }

    // 2. Startups
    const { data: startupsData } = await supabase.from('startups').select('*').order('created_at', { ascending: false });
    if (startupsData) {
      localStorage.setItem('edc_startups_registry', JSON.stringify(startupsData));
    }

    // 3. Events
    const { data: eventsData } = await supabase.from('events').select('*').order('start_time', { ascending: true });
    if (eventsData) {
      localStorage.setItem('edc_events_registry', JSON.stringify(eventsData));
    }

    // 4. Student Pitches
    const { data: pitchesData } = await supabase.from('student_pitches').select('*').order('created_at', { ascending: false });
    if (pitchesData) {
      localStorage.setItem('edc_pitches_registry', JSON.stringify(pitchesData));
    }

    // 5. Mentors
    const { data: mentorsData } = await supabase.from('mentors').select('*');
    if (mentorsData) {
      localStorage.setItem('edc_mentors_registry', JSON.stringify(mentorsData));
    }

    // 6. Talent Roles
    const { data: rolesData } = await supabase.from('talent_roles').select('*').order('created_at', { ascending: false });
    if (rolesData) {
      localStorage.setItem('edc_talent_roles_registry', JSON.stringify(rolesData));
    }

    // 7. Event Teams
    const { data: teamsData } = await supabase.from('event_teams').select('*').order('created_at', { ascending: false });
    if (teamsData) {
      const formattedTeams: EventTeam[] = teamsData.map((t: any) => ({
        id: t.id,
        eventId: t.event_id,
        eventName: t.event_name || '',
        teamName: t.team_name,
        inviteCode: t.invite_code,
        track: t.track,
        leadName: t.lead_name,
        leadEmail: t.lead_email,
        leadRollNo: t.lead_roll_no,
        leadPhone: t.lead_phone,
        members: [],
        qrToken: t.qr_token,
        checkedIn: t.checked_in,
        checkedInAt: t.checked_in_at,
        checkedInBy: t.checked_in_by,
        createdAt: t.created_at,
      }));
      localStorage.setItem('edc_event_teams', JSON.stringify(formattedTeams));
    }

    // 8. Makerspace Bays
    const { data: baysData } = await supabase.from('makerspace_bays').select('*').order('bay_number', { ascending: true });
    if (baysData && baysData.length > 0) {
      const formattedBays: MakerspaceBay[] = baysData.map((b: any) => ({
        id: b.id,
        bayNumber: b.bay_number,
        name: b.name,
        status: b.status,
        assignedStartupId: b.assigned_startup_id,
        assignedStartupName: b.assigned_startup_name,
        equipment: b.equipment || [],
      }));
      localStorage.setItem('edc_makerspace_bays', JSON.stringify(formattedBays));
    }

    // 9. Makerspace Bookings
    const { data: bookingsData } = await supabase.from('makerspace_bookings').select('*').order('date', { ascending: false });
    if (bookingsData) {
      const formattedBookings: MakerspaceBooking[] = bookingsData.map((b: any) => ({
        id: b.id,
        userId: b.user_id,
        userName: b.user_name,
        userEmail: b.user_email,
        bayId: b.bay_id,
        bayName: b.bay_name || '',
        date: b.date,
        timeSlot: b.time_slot,
        purpose: b.purpose,
        status: b.status,
        createdAt: b.created_at,
      }));
      localStorage.setItem('edc_makerspace_bookings', JSON.stringify(formattedBookings));
    }

    // 10. Builder Profiles
    const { data: buildersData } = await supabase.from('builder_profiles').select('*').order('created_at', { ascending: false });
    if (buildersData) {
      const formattedBuilders: BuilderProfile[] = buildersData.map((bp: any) => ({
        id: bp.id,
        userId: bp.user_id,
        fullName: bp.full_name,
        email: bp.email,
        rollNo: bp.roll_no || '',
        department: bp.department || '',
        yearOfStudy: bp.year_of_study || 2026,
        headline: bp.headline,
        skills: bp.skills || [],
        lookingFor: bp.looking_for || [],
        bio: bp.bio || '',
        githubUrl: bp.github_url,
        linkedinUrl: bp.linkedin_url,
        isOpenToCollaborate: bp.is_open_to_collaborate ?? true,
      }));
      localStorage.setItem('edc_builder_profiles', JSON.stringify(formattedBuilders));
    }

    // 11. Audit Logs
    const { data: logsData } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(50);
    if (logsData) {
      const formattedLogs: AuditLogEntry[] = logsData.map((l: any) => ({
        id: l.id,
        timestamp: l.created_at,
        adminEmail: l.admin_email,
        action: l.action,
        target: l.target,
        details: l.details,
      }));
      localStorage.setItem('edc_audit_logs', JSON.stringify(formattedLogs));
    }

    // 12. Inquiries
    const { data: inqData } = await supabase.from('inquiries').select('*').order('created_at', { ascending: false });
    if (inqData) {
      localStorage.setItem('edc_inquiries', JSON.stringify(inqData));
    }

    notifyStoreUpdate('supabase_sync_complete');
  } catch (err) {
    console.warn('Supabase sync warning:', err);
  } finally {
    isSyncing = false;
  }
}

// Automatically trigger sync on client mount
if (typeof window !== 'undefined') {
  setTimeout(() => {
    syncFromSupabase();
  }, 100);
}

// ==============================================================================
// 5. DATA ACCESS & SUPABASE WRITE METHODS
// ==============================================================================

// 5.1 HERO & TICKER
export function getHeroConfig(): HeroConfig {
  if (typeof window === 'undefined') return DEFAULT_HERO_CONFIG;
  try {
    const raw = localStorage.getItem('edc_hero_config');
    if (raw) return { ...DEFAULT_HERO_CONFIG, ...JSON.parse(raw) };
  } catch (err) {}
  return DEFAULT_HERO_CONFIG;
}

export async function saveHeroConfigAsync(config: Partial<HeroConfig>): Promise<{ success: boolean; data: HeroConfig; error?: any }> {
  const current = getHeroConfig();
  const updated: HeroConfig = { ...current, ...config };
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_hero_config', JSON.stringify(updated));
    logAdminAction('HERO_CONFIG_SAVE', 'Global Hero & Ticker', 'Updated display headlines and conclave quotas');
    notifyStoreUpdate('hero_config');

    // Persist via Next.js Server API route with admin privileges
    try {
      const res = await fetch('/api/admin/system-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        return { success: true, data: updated };
      }
    } catch (apiErr) {
      console.warn('API /api/admin/system-config failed, trying direct Supabase client fallback:', apiErr);
    }

    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data: currentRecord } = await supabase.from('system_config').select('stats').eq('id', 'primary').maybeSingle();
        const existingStats = (currentRecord && currentRecord.stats && typeof currentRecord.stats === 'object' && !Array.isArray(currentRecord.stats))
          ? currentRecord.stats
          : {};

        const packedStats = {
          ...existingStats,
          metrics: updated.stats,
          eyebrow: updated.eyebrow,
          primaryCtaText: updated.primaryCtaText,
          secondaryCtaText: updated.secondaryCtaText,
          endorsements: updated.endorsements,
          conclaveTitle: updated.conclaveTitle,
          conclaveTagline: updated.conclaveTagline,
        };

        const { error } = await supabase.from('system_config').upsert({
          id: 'primary',
          headline: updated.headline,
          subheadline: updated.subheadline,
          ticker_text: updated.tickerText,
          ticker_active: updated.tickerActive,
          ticker_urgent: updated.tickerUrgent,
          conclave_spots_total: updated.conclaveSpotsTotal,
          conclave_spots_registered: updated.conclaveSpotsRegistered,
          conclave_prize: updated.conclavePrize,
          conclave_dates: updated.conclaveDates,
          eyebrow: updated.eyebrow,
          primary_cta_text: updated.primaryCtaText,
          secondary_cta_text: updated.secondaryCtaText,
          endorsements: updated.endorsements,
          conclave_title: updated.conclaveTitle,
          conclave_tagline: updated.conclaveTagline,
          stats: packedStats,
          updated_at: new Date().toISOString(),
        });
        if (error) {
          console.error('Supabase system_config error:', error);
          return { success: false, data: updated, error };
        }
      } catch (err) {
        console.error('Supabase system_config exception:', err);
        return { success: false, data: updated, error: err };
      }
    }
  }
  return { success: true, data: updated };
}

export function saveHeroConfig(config: Partial<HeroConfig>): HeroConfig {
  const current = getHeroConfig();
  const updated: HeroConfig = { ...current, ...config };
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_hero_config', JSON.stringify(updated));
    logAdminAction('HERO_CONFIG_SAVE', 'Global Hero & Ticker', 'Updated display headlines and conclave quotas');
    notifyStoreUpdate('hero_config');

    // Trigger async persistence in background
    saveHeroConfigAsync(config).catch((err) => {
      console.error('Background saveHeroConfigAsync failed:', err);
    });
  }
  return updated;
}

// 5.2 STARTUPS
export function getStartups(): Startup[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_startups_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {}
  return [];
}

export function saveStartup(startup: Partial<Startup> & { name: string }): Startup[] {
  const list = getStartups();
  let updated: Startup[];
  const id = startup.id || `startup-${Date.now()}`;
  const existingIdx = list.findIndex(s => s.id === id);

  const fullStartup: Startup = {
    id,
    user_id: startup.user_id || 'master-admin',
    name: startup.name,
    tagline: startup.tagline || '',
    description: startup.description || '',
    sector: startup.sector || 'DeepTech',
    stage: startup.stage || 'MVP_Built',
    founded_year: startup.founded_year || new Date().getFullYear(),
    founder_names: Array.isArray(startup.founder_names) ? startup.founder_names : [startup.founder_names || 'Student Founder'],
    co_founders_count: startup.co_founders_count || 1,
    traction_metric: startup.traction_metric || '',
    funding_raised_inr: startup.funding_raised_inr || 0,
    is_incubated: startup.is_incubated ?? true,
    incubation_cohort: startup.incubation_cohort || 'Catalyst Cohort',
    lab_allocated: startup.lab_allocated || '',
    skills_needed: startup.skills_needed || [],
    status: startup.status || 'Published',
    created_at: startup.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullStartup };
  } else {
    updated = [fullStartup, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_startups_registry', JSON.stringify(updated));
    logAdminAction('STARTUP_SAVE', fullStartup.name, `Updated venture parameters (${fullStartup.sector}, ${fullStartup.stage})`);
    notifyStoreUpdate('startups');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('startups').upsert({
        id: fullStartup.id,
        name: fullStartup.name,
        tagline: fullStartup.tagline,
        description: fullStartup.description,
        sector: fullStartup.sector,
        stage: fullStartup.stage,
        founded_year: fullStartup.founded_year,
        founder_names: fullStartup.founder_names,
        co_founders_count: fullStartup.co_founders_count,
        traction_metric: fullStartup.traction_metric,
        funding_raised_inr: fullStartup.funding_raised_inr,
        is_incubated: fullStartup.is_incubated,
        incubation_cohort: fullStartup.incubation_cohort,
        lab_allocated: fullStartup.lab_allocated,
        skills_needed: fullStartup.skills_needed,
        status: fullStartup.status,
        updated_at: new Date().toISOString(),
      }).then(({ error }: any) => {
        if (error) console.error('Supabase startups upsert error:', error);
      });
    }
  }
  return updated;
}

export function deleteStartup(id: string): Startup[] {
  const list = getStartups();
  const deletedItem = list.find(s => s.id === id);
  const updated = list.filter(s => s.id !== id);

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_startups_registry', JSON.stringify(updated));
    if (deletedItem) {
      logAdminAction('STARTUP_DELETE', deletedItem.name, 'Purged venture from incubation catalog');
    }
    notifyStoreUpdate('startups');
    // Direct delete from Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('startups').delete().eq('id', id).then(({ error }: any) => {
        if (error) console.error('Supabase startups delete error:', error);
      });
    }
  }
  return updated;
}

// 5.3 EVENTS
export function getEvents(): EventItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_events_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {}
  return [];
}

export function saveEvent(event: Partial<EventItem> & { title: string }): EventItem[] {
  const list = getEvents();
  let updated: EventItem[];
  const isUUID = (str?: string) => Boolean(str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str));
  const id = (event.id && isUUID(event.id))
    ? event.id 
    : (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      }));
  const slug = event.slug || event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const existingIdx = list.findIndex(e => e.id === id || e.slug === slug);

  const fullEvent: EventItem = {
    ...event,
    id,
    title: event.title,
    slug,
    tagline: event.tagline || '',
    category: event.category || 'Flagship_Conclave',
    description: event.description || '',
    about: event.about || '',
    banner_url: event.banner_url || '',
    poster_url: event.poster_url || '',
    start_time: event.start_time || new Date().toISOString(),
    end_time: event.end_time || new Date(Date.now() + 86400000 * 2).toISOString(),
    venue: event.venue || 'HITAM Green Campus Arena',
    location: event.location || 'Medchal, Hyderabad',
    max_registrations: event.max_registrations || 100,
    current_registrations: event.current_registrations || 0,
    prize_pool_inr: event.prize_pool_inr || 0,
    is_team_event: event.is_team_event ?? true,
    min_team_size: event.min_team_size || 1,
    max_team_size: event.max_team_size || 4,
    registration_fee_inr: event.registration_fee_inr || 0,
    status: event.status || 'Published',
    registration_open: event.registration_open ?? true,
    registration_deadline: event.registration_deadline || new Date(Date.now() + 86400000).toISOString(),
    waitlist_enabled: event.waitlist_enabled ?? true,
    require_approval: event.require_approval ?? false,
    eligibility_criteria: event.eligibility_criteria || 'Open to all engineering students',
    rules: event.rules || 'Standard hackathon code of conduct applies.',
    faqs: event.faqs || [],
    coordinators: event.coordinators || '',
    is_featured: event.is_featured ?? false,
    // Lifecycle & Publication
    publication_status: event.publication_status || 'Published',
    lifecycle_status: event.lifecycle_status || 'Upcoming',
    registration_status: event.registration_status || 'Open',
    is_manual_override: event.is_manual_override ?? false,
    manual_override_status: event.manual_override_status,
    manual_override_reason: event.manual_override_reason,
    manual_override_at: event.manual_override_at,
    manual_override_by: event.manual_override_by,
    // Content sections
    agenda: event.agenda || [],
    speakers: event.speakers || [],
    prizes: event.prizes || [],
    sponsors: event.sponsors || [],
    custom_questions: event.custom_questions || [],
    popup_config: event.popup_config || {},
    sections_order: event.sections_order || ['about','agenda','speakers','prizes','eligibility','rules','faqs','sponsors'],
    // Dynamic placements
    show_on_events_page: event.show_on_events_page ?? true,
    show_on_homepage: event.show_on_homepage ?? false,
    show_in_popup: event.show_in_popup ?? false,
    show_in_footer: event.show_in_footer ?? false,
    hide_from_public: event.hide_from_public ?? false,
    // Gallery & Custom sections
    gallery_images: event.gallery_images || [],
    custom_sections: event.custom_sections || [],
    // Meta & details
    format: event.format || 'In-Person',
    organizer: event.organizer || 'EDC HITAM',
    contact_person: event.contact_person || '',
    contact_email: event.contact_email || '',
    contact_phone: event.contact_phone || '',
    online_meeting_url: event.online_meeting_url || '',
    duration_label: event.duration_label || '',
    timezone: event.timezone || 'IST (UTC+05:30)',
    // Payment preparedness
    is_paid_event: event.is_paid_event ?? false,
    team_fee_inr: event.team_fee_inr || 0,
    payment_status: event.payment_status || 'unpaid',
    payment_order_id: event.payment_order_id || '',
    payment_reference: event.payment_reference || '',
    amount_paid_inr: event.amount_paid_inr || 0,
    created_at: event.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullEvent };
  } else {
    updated = [fullEvent, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_events_registry', JSON.stringify(updated));
    logAdminAction('EVENT_SAVE', fullEvent.title, `Published / modified event ledger item (${fullEvent.status})`);
    notifyStoreUpdate('events');

    // Persist via Next.js Server API route with admin privileges
    try {
      fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fullEvent),
      }).catch((err) => console.warn('Server API save event background error:', err));
    } catch {}

    // Direct write to Supabase with comprehensive schema support
    const supabase = getSupabase();
    if (supabase) {
      const fullRow = {
        id: fullEvent.id,
        title: fullEvent.title,
        slug: fullEvent.slug,
        tagline: fullEvent.tagline,
        category: fullEvent.category,
        description: fullEvent.description,
        about: fullEvent.about,
        banner_url: fullEvent.banner_url,
        poster_url: fullEvent.poster_url,
        start_time: fullEvent.start_time,
        end_time: fullEvent.end_time,
        venue: fullEvent.venue,
        location: fullEvent.location,
        max_registrations: fullEvent.max_registrations,
        current_registrations: fullEvent.current_registrations,
        prize_pool_inr: fullEvent.prize_pool_inr,
        is_team_event: fullEvent.is_team_event,
        min_team_size: fullEvent.min_team_size,
        max_team_size: fullEvent.max_team_size,
        registration_fee_inr: fullEvent.registration_fee_inr,
        status: fullEvent.status,
        registration_open: fullEvent.registration_open,
        registration_deadline: fullEvent.registration_deadline,
        waitlist_enabled: fullEvent.waitlist_enabled,
        require_approval: fullEvent.require_approval,
        is_featured: fullEvent.is_featured,
        publication_status: fullEvent.publication_status,
        lifecycle_status: fullEvent.lifecycle_status,
        registration_status: fullEvent.registration_status,
        is_manual_override: fullEvent.is_manual_override,
        manual_override_status: fullEvent.manual_override_status,
        manual_override_reason: fullEvent.manual_override_reason,
        manual_override_at: fullEvent.manual_override_at,
        manual_override_by: fullEvent.manual_override_by,
        agenda: fullEvent.agenda,
        speakers: fullEvent.speakers,
        prizes: fullEvent.prizes,
        sponsors: fullEvent.sponsors,
        custom_questions: fullEvent.custom_questions,
        popup_config: fullEvent.popup_config,
        sections_order: fullEvent.sections_order,
        show_on_events_page: fullEvent.show_on_events_page,
        show_on_homepage: fullEvent.show_on_homepage,
        show_in_popup: fullEvent.show_in_popup,
        show_in_footer: fullEvent.show_in_footer,
        hide_from_public: fullEvent.hide_from_public,
        gallery_images: fullEvent.gallery_images,
        custom_sections: fullEvent.custom_sections,
        format: fullEvent.format,
        organizer: fullEvent.organizer,
        contact_person: fullEvent.contact_person,
        contact_email: fullEvent.contact_email,
        contact_phone: fullEvent.contact_phone,
        online_meeting_url: fullEvent.online_meeting_url,
        duration_label: fullEvent.duration_label,
        timezone: fullEvent.timezone,
        is_paid_event: fullEvent.is_paid_event,
        team_fee_inr: fullEvent.team_fee_inr,
        payment_status: fullEvent.payment_status,
        payment_order_id: fullEvent.payment_order_id,
        payment_reference: fullEvent.payment_reference,
        amount_paid_inr: fullEvent.amount_paid_inr,
        updated_at: new Date().toISOString(),
      };

      const basicRow = {
        id: fullEvent.id,
        title: fullEvent.title,
        slug: fullEvent.slug,
        tagline: fullEvent.tagline,
        category: fullEvent.category,
        description: fullEvent.description,
        about: fullEvent.about,
        banner_url: fullEvent.banner_url,
        poster_url: fullEvent.poster_url,
        start_time: fullEvent.start_time,
        end_time: fullEvent.end_time,
        venue: fullEvent.venue,
        location: fullEvent.location,
        max_registrations: fullEvent.max_registrations,
        current_registrations: fullEvent.current_registrations,
        prize_pool_inr: fullEvent.prize_pool_inr,
        is_team_event: fullEvent.is_team_event,
        min_team_size: fullEvent.min_team_size,
        max_team_size: fullEvent.max_team_size,
        registration_fee_inr: fullEvent.registration_fee_inr,
        status: fullEvent.status,
        registration_open: fullEvent.registration_open,
        registration_deadline: fullEvent.registration_deadline,
        waitlist_enabled: fullEvent.waitlist_enabled,
        require_approval: fullEvent.require_approval,
        is_featured: fullEvent.is_featured,
        updated_at: new Date().toISOString(),
      };

      supabase.from('events').upsert(fullRow).then(({ error }: any) => {
        if (error) {
          // If columns don't exist yet, retry with baseline schema
          supabase.from('events').upsert(basicRow).then(({ error: retryErr }: any) => {
            if (retryErr) console.error('Supabase fallback events upsert error:', retryErr);
          });
        }
      });
    }
  }
  return updated;
}

export function deleteEvent(id: string): EventItem[] {
  const list = getEvents();
  const deletedItem = list.find(e => e.id === id);
  const updated = list.filter(e => e.id !== id);

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_events_registry', JSON.stringify(updated));
    if (deletedItem) {
      logAdminAction('EVENT_DELETE', deletedItem.title, 'Removed event from official calendar');
    }
    notifyStoreUpdate('events');

    // Persist delete via Next.js Server API route with admin privileges
    try {
      fetch(`/api/admin/events?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }).catch((err) => console.warn('Server API delete event background error:', err));
    } catch {}

    // Direct delete from Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('events').delete().eq('id', id).then(({ error }: any) => {
        if (error) console.error('Supabase events delete error:', error);
      });
    }
  }
  return updated;
}

// 5.4 STUDENT PITCHES
export function getPitches(): StudentPitch[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_pitches_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {}
  return [];
}

export function savePitch(pitch: Partial<StudentPitch> & { name: string }): StudentPitch[] {
  const list = getPitches();
  let updated: StudentPitch[];
  const id = pitch.id || `pitch-${Date.now()}`;
  const existingIdx = list.findIndex(p => p.id === id);

  const fullPitch: StudentPitch = {
    id,
    name: pitch.name,
    tagline: pitch.tagline || '',
    problem: pitch.problem || '',
    solution: pitch.solution || '',
    sector: pitch.sector || 'AgriTech',
    stage: pitch.stage || 'Ideation',
    lead_email: pitch.lead_email || 'student@hitam.org',
    funding_requested: pitch.funding_requested || 0,
    status: pitch.status || 'Under_Review',
    assigned_mentor: pitch.assigned_mentor,
    allocated_bay: pitch.allocated_bay,
    seed_grant_inr: pitch.seed_grant_inr || 0,
    created_at: pitch.created_at || new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullPitch };
  } else {
    updated = [fullPitch, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_pitches_registry', JSON.stringify(updated));
    notifyStoreUpdate('pitches');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('student_pitches').upsert({
        id: fullPitch.id,
        name: fullPitch.name,
        tagline: fullPitch.tagline,
        problem: fullPitch.problem,
        solution: fullPitch.solution,
        sector: fullPitch.sector,
        stage: fullPitch.stage,
        lead_email: fullPitch.lead_email,
        funding_requested: fullPitch.funding_requested,
        status: fullPitch.status,
        assigned_mentor: fullPitch.assigned_mentor,
        allocated_bay: fullPitch.allocated_bay,
        seed_grant_inr: fullPitch.seed_grant_inr,
        updated_at: new Date().toISOString(),
      }).then(({ error }: any) => {
        if (error) console.error('Supabase student_pitches upsert error:', error);
      });
    }
  }
  return updated;
}

export function updatePitchStatus(
  id: string,
  status: StudentPitch['status'],
  notesOrDetails?: string | { grantInr?: number; notes?: string; cohortName?: string }
): StudentPitch[] {
  const list = getPitches();
  const pitch = list.find(p => p.id === id);
  if (!pitch) return list;

  pitch.status = status;
  let detailsText = '';
  if (typeof notesOrDetails === 'string') {
    detailsText = notesOrDetails;
  } else if (notesOrDetails && typeof notesOrDetails === 'object') {
    if (notesOrDetails.grantInr) {
      pitch.seed_grant_inr = notesOrDetails.grantInr;
      detailsText = `Seed Grant ₹${notesOrDetails.grantInr.toLocaleString('en-IN')}`;
    }
    if (notesOrDetails.notes) {
      detailsText += ` ${notesOrDetails.notes}`;
    }
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_pitches_registry', JSON.stringify(list));
    logAdminAction('PITCH_STATUS_UPDATE', pitch.name, `Status shifted to ${status}. ${detailsText}`);
    notifyStoreUpdate('pitches');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('student_pitches').update({
        status,
        seed_grant_inr: pitch.seed_grant_inr || 0,
        updated_at: new Date().toISOString(),
      }).eq('id', id).then(({ error }: any) => {
        if (error) console.error('Supabase updatePitchStatus error:', error);
      });
    }
  }
  return list;
}

export function graduatePitchToIncubatedStartup(pitchId: string, cohortName = 'Catalyst Cohort V'): Startup | null {
  const pitches = getPitches();
  const pitch = pitches.find(p => p.id === pitchId);
  if (!pitch) return null;

  const newStartup: Partial<Startup> & { name: string } = {
    name: pitch.name,
    tagline: pitch.tagline,
    description: `${pitch.problem} \n\nSolution: ${pitch.solution}`,
    sector: pitch.sector as any,
    stage: 'MVP_Built',
    founder_names: [pitch.lead_email.split('@')[0]],
    is_incubated: true,
    incubation_cohort: cohortName,
    lab_allocated: pitch.allocated_bay || 'HITAM Maker Lab Bay',
    status: 'Published',
  };

  saveStartup(newStartup);
  updatePitchStatus(pitchId, 'Approved_Incubation', `Graduated into ${cohortName}`);
  return getStartups().find(s => s.name === pitch.name) || null;
}

// 5.5 MENTORS & GOVERNANCE
export function getMentors(): MentorMember[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_mentors_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {}
  return [];
}

export function saveMentor(mentor: Partial<MentorMember> & { name: string }): MentorMember[] {
  const list = getMentors();
  let updated: MentorMember[];
  const id = mentor.id || `mentor-${Date.now()}`;
  const existingIdx = list.findIndex(m => m.id === id);

  const fullMentor: MentorMember = {
    id,
    name: mentor.name,
    role: mentor.role || 'Venture Mentor',
    category: mentor.category || 'Industry Mentor',
    department: mentor.department || 'General',
    affiliation: mentor.affiliation || '',
    responsibility: mentor.responsibility || '',
    email: mentor.email || '',
    bio: mentor.bio || '',
    image: mentor.image || '',
  };

  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullMentor };
  } else {
    updated = [fullMentor, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_mentors_registry', JSON.stringify(updated));
    logAdminAction('MENTOR_SAVE', fullMentor.name, `Updated governance role (${fullMentor.category})`);
    notifyStoreUpdate('mentors');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('mentors').upsert({
        id: fullMentor.id,
        name: fullMentor.name,
        role: fullMentor.role,
        category: fullMentor.category,
        department: fullMentor.department,
        affiliation: fullMentor.affiliation,
        responsibility: fullMentor.responsibility,
        email: fullMentor.email,
        image: fullMentor.image,
        bio: fullMentor.bio,
      }).then(({ error }: any) => {
        if (error) console.error('Supabase mentors upsert error:', error);
      });
    }
  }
  return updated;
}

export function deleteMentor(id: string): MentorMember[] {
  const list = getMentors();
  const deleted = list.find(m => m.id === id);
  const updated = list.filter(m => m.id !== id);

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_mentors_registry', JSON.stringify(updated));
    if (deleted) {
      logAdminAction('MENTOR_DELETE', deleted.name, 'Removed from governance directory');
    }
    notifyStoreUpdate('mentors');
    // Direct delete from Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('mentors').delete().eq('id', id).then(({ error }: any) => {
        if (error) console.error('Supabase mentors delete error:', error);
      });
    }
  }
  return updated;
}

// 5.6 TALENT ROLES
export function getRoles(): TalentRole[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_talent_roles_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {}
  return [];
}

export function saveRole(role: Partial<TalentRole> & { title: string; startup: string }): TalentRole[] {
  const list = getRoles();
  let updated: TalentRole[];
  const id = role.id || `role-${Date.now()}`;
  const existingIdx = list.findIndex(r => r.id === id);

  const fullRole: TalentRole = {
    id,
    title: role.title,
    startup: role.startup,
    founderLead: role.founderLead || 'Founder Team',
    stack: role.stack || [],
    commitment: role.commitment || 'Part-Time',
    compensation: role.compensation || 'Equity Vesting',
  };

  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullRole };
  } else {
    updated = [fullRole, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_talent_roles_registry', JSON.stringify(updated));
    logAdminAction('ROLE_SAVE', fullRole.title, `Listed for startup ${fullRole.startup}`);
    notifyStoreUpdate('roles');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('talent_roles').upsert({
        id: fullRole.id,
        title: fullRole.title,
        startup: fullRole.startup,
        founder_lead: fullRole.founderLead,
        stack: fullRole.stack,
        commitment: fullRole.commitment,
        compensation: fullRole.compensation,
      }).then(({ error }: any) => {
        if (error) console.error('Supabase talent_roles upsert error:', error);
      });
    }
  }
  return updated;
}

export function deleteRole(id: string): TalentRole[] {
  const list = getRoles();
  const deleted = list.find(r => r.id === id);
  const updated = list.filter(r => r.id !== id);

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_talent_roles_registry', JSON.stringify(updated));
    if (deleted) {
      logAdminAction('ROLE_DELETE', deleted.title, `Archived talent vacancy for ${deleted.startup}`);
    }
    notifyStoreUpdate('roles');
    // Direct delete from Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('talent_roles').delete().eq('id', id).then(({ error }: any) => {
        if (error) console.error('Supabase talent_roles delete error:', error);
      });
    }
  }
  return updated;
}

// 5.7 EVENT TEAMS, DIGITAL PASSES & LIVE GATE-SCANNING
export function getEventTeams(): EventTeam[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_event_teams');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {}
  return [];
}

export function getEventTeamByInviteCode(inviteCode: string): EventTeam | undefined {
  const teams = getEventTeams();
  return teams.find(t => t.inviteCode.trim().toUpperCase() === inviteCode.trim().toUpperCase());
}

export function getEventTeamByQrToken(qrToken: string): EventTeam | undefined {
  const teams = getEventTeams();
  return teams.find(t => t.qrToken === qrToken);
}

export function createEventTeam(params: {
  eventId: string;
  eventName: string;
  teamName: string;
  track: EventTeam['track'];
  leadName: string;
  leadEmail: string;
  leadRollNo: string;
  leadPhone?: string;
  additionalMembers?: Array<{ name: string; email: string; rollNo: string; department: string }>;
}): EventTeam {
  const teams = getEventTeams();
  
  // Generate 6-char mnemonic invite code (e.g., EDC-CF84)
  const randomChars = Math.random().toString(36).substring(2, 6).toUpperCase();
  const inviteCode = `EDC-${randomChars}`;
  const qrToken = `EDC-PASS-${inviteCode}-${Math.floor(10000 + Math.random() * 90000)}`;

  const leadMember: EventTeamMember = {
    id: `mem-${Date.now()}-lead`,
    name: params.leadName,
    email: params.leadEmail,
    rollNo: params.leadRollNo,
    department: 'Engineering',
    yearOfStudy: 2026,
  };

  const otherMembers: EventTeamMember[] = (params.additionalMembers || []).map((m, idx) => ({
    id: `mem-${Date.now()}-${idx}`,
    name: m.name,
    email: m.email,
    rollNo: m.rollNo,
    department: m.department || 'Engineering',
    yearOfStudy: 2026,
  }));

  const newTeam: EventTeam = {
    id: `team-${Date.now()}`,
    eventId: params.eventId,
    eventName: params.eventName,
    teamName: params.teamName,
    inviteCode,
    track: params.track,
    leadName: params.leadName,
    leadEmail: params.leadEmail,
    leadRollNo: params.leadRollNo,
    leadPhone: params.leadPhone,
    members: [leadMember, ...otherMembers],
    qrToken,
    checkedIn: false,
    createdAt: new Date().toISOString(),
  };

  const updated = [newTeam, ...teams];
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_event_teams', JSON.stringify(updated));
    logAdminAction('TEAM_REGISTER', newTeam.teamName, `Created team for ${newTeam.eventName} (Invite: ${inviteCode})`);
    notifyStoreUpdate('event_teams');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('event_teams').insert({
        id: newTeam.id,
        event_id: newTeam.eventId,
        event_name: newTeam.eventName,
        team_name: newTeam.teamName,
        invite_code: newTeam.inviteCode,
        track: newTeam.track,
        lead_name: newTeam.leadName,
        lead_email: newTeam.leadEmail,
        lead_roll_no: newTeam.leadRollNo,
        lead_phone: newTeam.leadPhone || '',
        qr_token: newTeam.qrToken,
        checked_in: false,
        amount_paid_inr: 0.00,
        badge_type: 'DELEGATE',
        status: 'Confirmed',
      }).then(({ error }: any) => {
        if (error) console.error('Supabase event_teams insert error:', error);
      });

      // Insert members
      const allMembers = [leadMember, ...otherMembers];
      for (const m of allMembers) {
        supabase.from('event_members').insert({
          team_id: newTeam.id,
          full_name: m.name,
          email: m.email,
          roll_no: m.rollNo,
          department: m.department || 'Engineering',
          year_of_study: m.yearOfStudy || 2026,
        }).then(({ error }: any) => {
          if (error) console.error('Supabase event_members insert error:', error);
        });
      }
    }
  }

  return newTeam;
}

export function joinEventTeam(inviteCode: string, member: {
  name: string;
  email: string;
  rollNo: string;
  department: string;
  yearOfStudy?: number;
}): { success: boolean; message: string; error?: string; team?: EventTeam } {
  const teams = getEventTeams();
  const team = teams.find(t => t.inviteCode.trim().toUpperCase() === inviteCode.trim().toUpperCase());
  if (!team) {
    const msg = `No active registration found matching code "${inviteCode}". Check spelling or verify with your team lead.`;
    return { success: false, message: msg, error: msg };
  }

  if (team.members.length >= 4) {
    const msg = `Team "${team.teamName}" has reached maximum conclave capacity (4/4 members).`;
    return { success: false, message: msg, error: msg };
  }

  if (team.members.some(m => m.email.toLowerCase() === member.email.toLowerCase() || m.rollNo.toUpperCase() === member.rollNo.toUpperCase())) {
    const msg = `A member with this email or roll number is already joined to team "${team.teamName}".`;
    return { success: false, message: msg, error: msg };
  }

  const newMember: EventTeamMember = {
    id: `mem-${Date.now()}`,
    name: member.name,
    email: member.email,
    rollNo: member.rollNo,
    department: member.department,
    yearOfStudy: member.yearOfStudy || 2026,
  };

  team.members.push(newMember);

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_event_teams', JSON.stringify(teams));
    notifyStoreUpdate('event_teams');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('event_members').insert({
        team_id: team.id,
        full_name: newMember.name,
        email: newMember.email,
        roll_no: newMember.rollNo,
        department: newMember.department,
        year_of_study: newMember.yearOfStudy || 2026,
      }).then(({ error }: any) => {
        if (error) console.error('Supabase joinEventTeam error:', error);
      });
    }
  }

  return { success: true, message: `Successfully joined ${team.teamName}! Your digital pass has been authorized.`, team };
}

export function checkinTeam(qrTokenOrInviteCode: string, coordinatorName = 'Coordinator'): { success: boolean; alreadyCheckedIn?: boolean; message: string; team?: EventTeam } {
  const teams = getEventTeams();
  const token = qrTokenOrInviteCode.trim().toUpperCase();
  const team = teams.find(t => t.qrToken.toUpperCase() === token || t.inviteCode.toUpperCase() === token);

  if (!team) {
    return { success: false, message: 'Invalid or unrecognized entry pass. No team match found in registry.' };
  }

  if (team.checkedIn) {
    return {
      success: false,
      alreadyCheckedIn: true,
      message: `Duplicate check-in blocked! Pass was already scanned on ${new Date(team.checkedInAt!).toLocaleTimeString()} by ${team.checkedInBy || 'Gate Coordinator'}.`,
      team,
    };
  }

  team.checkedIn = true;
  team.checkedInAt = new Date().toISOString();
  team.checkedInBy = coordinatorName;

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_event_teams', JSON.stringify(teams));
    logAdminAction('PASS_CHECK_IN', team.teamName, `Pass verified at gate by ${coordinatorName} (Invite: ${team.inviteCode})`);
    notifyStoreUpdate('event_teams');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('event_teams').update({
        checked_in: true,
        checked_in_at: team.checkedInAt,
        checked_in_by: coordinatorName,
      }).eq('id', team.id).then(({ error }: any) => {
        if (error) console.error('Supabase checkinTeam error:', error);
      });
    }
  }

  return { success: true, message: `Access granted! Verified ${team.teamName} (${team.members.length} delegates).`, team };
}

export const verifyAndCheckInQr = checkinTeam;

export function getVenueHeadcount(): {
  checkedInCount: number;
  totalRegistered: number;
  pendingCount: number;
  totalDelegates: number;
  checkInPercentage: number;
} {
  const teams = getEventTeams();
  let totalRegistered = 0;
  let checkedInCount = 0;
  let totalDelegates = 0;

  for (const team of teams) {
    const memberCount = team.members.length > 0 ? team.members.length : 1;
    totalDelegates += memberCount;
    totalRegistered += 1;
    if (team.checkedIn) {
      checkedInCount += 1;
    }
  }

  const pendingCount = Math.max(0, totalRegistered - checkedInCount);
  const checkInPercentage = totalRegistered > 0 ? Math.round((checkedInCount / totalRegistered) * 100) : 0;
  return { checkedInCount, totalRegistered, pendingCount, totalDelegates, checkInPercentage };
}

// 5.8 MAKERSPACE BAYS & BOOKINGS
export function getMakerspaceBays(): MakerspaceBay[] {
  if (typeof window === 'undefined') return DEFAULT_MAKERSPACE_BAYS;
  try {
    const raw = localStorage.getItem('edc_makerspace_bays');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {}
  return DEFAULT_MAKERSPACE_BAYS;
}

export function updateMakerspaceBay(
  bayOrId: string | (Partial<MakerspaceBay> & { id: string }),
  updates?: Partial<MakerspaceBay>
): MakerspaceBay[] {
  const list = getMakerspaceBays();
  const id = typeof bayOrId === 'string' ? bayOrId : bayOrId.id;
  const bayUpdates = typeof bayOrId === 'string' ? (updates || {}) : bayOrId;

  const idx = list.findIndex(b => b.id === id);
  if (idx < 0) return list;

  list[idx] = { ...list[idx], ...bayUpdates };

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_makerspace_bays', JSON.stringify(list));
    logAdminAction('BAY_UPDATE', list[idx].name, `Status: ${list[idx].status}, Assigned: ${list[idx].assignedStartupName || 'None'}`);
    notifyStoreUpdate('makerspace_bays');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('makerspace_bays').upsert({
        id: list[idx].id,
        bay_number: list[idx].bayNumber,
        name: list[idx].name,
        status: list[idx].status,
        assigned_startup_id: list[idx].assignedStartupId || null,
        assigned_startup_name: list[idx].assignedStartupName || null,
        equipment: list[idx].equipment,
        updated_at: new Date().toISOString(),
      }).then(({ error }: any) => {
        if (error) console.error('Supabase makerspace_bays upsert error:', error);
      });
    }
  }
  return list;
}

export function getMakerspaceBookings(filterEmailOrUserId?: string): MakerspaceBooking[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_makerspace_bookings');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        if (filterEmailOrUserId) {
          const q = filterEmailOrUserId.toLowerCase();
          return parsed.filter((b: any) => b.userEmail?.toLowerCase() === q || b.userId?.toLowerCase() === q);
        }
        return parsed;
      }
    }
  } catch (err) {}
  return [];
}

export function createMakerspaceBooking(booking: {
  userId?: string;
  userName: string;
  userEmail: string;
  bayId: string;
  bayName: string;
  date: string;
  timeSlot: string;
  purpose: string;
}): MakerspaceBooking {
  const bookings = getMakerspaceBookings();
  const newBooking: MakerspaceBooking = {
    id: `mb-${Date.now()}`,
    userId: booking.userId || booking.userEmail,
    userName: booking.userName,
    userEmail: booking.userEmail,
    bayId: booking.bayId,
    bayName: booking.bayName,
    date: booking.date,
    timeSlot: booking.timeSlot,
    purpose: booking.purpose,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  const updated = [newBooking, ...bookings];
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_makerspace_bookings', JSON.stringify(updated));
    notifyStoreUpdate('makerspace_bookings');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('makerspace_bookings').insert({
        id: newBooking.id,
        user_id: newBooking.userId,
        user_name: newBooking.userName,
        user_email: newBooking.userEmail,
        bay_id: newBooking.bayId,
        bay_name: newBooking.bayName,
        date: newBooking.date,
        time_slot: newBooking.timeSlot,
        purpose: newBooking.purpose,
        status: newBooking.status,
      }).then(({ error }: any) => {
        if (error) console.error('Supabase makerspace_bookings insert error:', error);
      });
    }
  }
  return newBooking;
}

export function cancelMakerspaceBooking(id: string): MakerspaceBooking[] {
  const bookings = getMakerspaceBookings();
  const b = bookings.find(item => item.id === id);
  if (b) {
    b.status = 'cancelled';
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_makerspace_bookings', JSON.stringify(bookings));
    notifyStoreUpdate('makerspace_bookings');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('makerspace_bookings').update({ status: 'cancelled' }).eq('id', id).then(({ error }: any) => {
        if (error) console.error('Supabase cancelMakerspaceBooking error:', error);
      });
    }
  }
  return bookings;
}

// 5.9 BUILDER PROFILES & TALENT MATCHMAKING
export function getBuilderProfiles(): BuilderProfile[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_builder_profiles');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {}
  return [];
}

export function saveBuilderProfile(profile: Partial<BuilderProfile> & { fullName: string; email: string }): BuilderProfile[] {
  const list = getBuilderProfiles();
  const userId = profile.userId || profile.email;
  const idx = list.findIndex(bp => bp.userId === userId || bp.email === profile.email);

  const fullProfile: BuilderProfile = {
    id: profile.id || `bp-${Date.now()}`,
    userId,
    fullName: profile.fullName,
    email: profile.email,
    rollNo: profile.rollNo || '',
    department: profile.department || 'CSE',
    yearOfStudy: profile.yearOfStudy || 2026,
    headline: profile.headline || 'Student Builder',
    skills: profile.skills || [],
    lookingFor: profile.lookingFor || [],
    bio: profile.bio || '',
    githubUrl: profile.githubUrl,
    linkedinUrl: profile.linkedinUrl,
    isOpenToCollaborate: profile.isOpenToCollaborate ?? true,
  };

  let updated: BuilderProfile[];
  if (idx >= 0) {
    updated = [...list];
    updated[idx] = { ...updated[idx], ...fullProfile };
  } else {
    updated = [fullProfile, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_builder_profiles', JSON.stringify(updated));
    notifyStoreUpdate('builder_profiles');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('builder_profiles').upsert({
        user_id: fullProfile.userId,
        full_name: fullProfile.fullName,
        email: fullProfile.email,
        roll_no: fullProfile.rollNo,
        department: fullProfile.department,
        year_of_study: fullProfile.yearOfStudy,
        headline: fullProfile.headline,
        skills: fullProfile.skills,
        looking_for: fullProfile.lookingFor,
        bio: fullProfile.bio,
        github_url: fullProfile.githubUrl,
        linkedin_url: fullProfile.linkedinUrl,
        is_open_to_collaborate: fullProfile.isOpenToCollaborate,
        updated_at: new Date().toISOString(),
      }).then(({ error }: any) => {
        if (error) console.error('Supabase builder_profiles upsert error:', error);
      });
    }
  }
  return updated;
}

// 5.10 USERS & ACCESS CONTROL
export function getUsers(): AdminUserAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_users_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {}
  return [];
}

export function saveUser(user: Partial<AdminUserAccount> & { email: string; fullName: string }): AdminUserAccount[] {
  const list = getUsers();
  let updated: AdminUserAccount[];
  const id = user.id || `user-${Date.now()}`;
  const existingIdx = list.findIndex(u => u.id === id || u.email.toLowerCase() === user.email.toLowerCase());

  const fullUser: AdminUserAccount = {
    id,
    email: user.email.toLowerCase(),
    fullName: user.fullName,
    role: user.role || 'student',
    college: user.college || 'HITAM Hyderabad',
    department: user.department || 'Engineering',
    status: user.status || 'Active',
    isHitamStudent: user.isHitamStudent ?? user.email.toLowerCase().endsWith('@hitam.org'),
    createdAt: user.createdAt || new Date().toISOString(),
    lastLogin: 'Just now',
  };

  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullUser };
  } else {
    updated = [fullUser, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_users_registry', JSON.stringify(updated));
    logAdminAction('USER_SAVE', fullUser.fullName, `Role: ${fullUser.role}, Status: ${fullUser.status}`);
    notifyStoreUpdate('users');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('users').upsert({
        email: fullUser.email,
        full_name: fullUser.fullName,
        role: fullUser.role,
        college_name: fullUser.college,
        department: fullUser.department,
        status: fullUser.status,
        is_hitam_student: fullUser.isHitamStudent,
        updated_at: new Date().toISOString(),
      }).then(({ error }: any) => {
        if (error) console.error('Supabase users upsert error:', error);
      });
    }
  }
  return updated;
}

export function deleteUser(id: string): AdminUserAccount[] {
  const list = getUsers();
  const deleted = list.find(u => u.id === id);
  const updated = list.filter(u => u.id !== id);

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_users_registry', JSON.stringify(updated));
    if (deleted) {
      logAdminAction('USER_DELETE', deleted.fullName, `Removed account ${deleted.email}`);
    }
    notifyStoreUpdate('users');
  }
  return updated;
}

export function updateUserRole(id: string, newRole: AdminUserAccount['role']): AdminUserAccount[] {
  const list = getUsers();
  const user = list.find(u => u.id === id);
  if (!user) return list;

  user.role = newRole;
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_users_registry', JSON.stringify(list));
    logAdminAction('USER_ROLE_CHANGE', user.fullName, `Role updated to ${newRole}`);
    notifyStoreUpdate('users');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('users').update({ role: newRole }).eq('email', user.email).then(({ error }: any) => {
        if (error) console.error('Supabase updateUserRole error:', error);
      });
    }
  }
  return list;
}

export function toggleUserBan(id: string): AdminUserAccount[] {
  const list = getUsers();
  const user = list.find(u => u.id === id);
  if (!user) return list;

  user.status = user.status === 'Active' ? 'Suspended' : 'Active';
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_users_registry', JSON.stringify(list));
    logAdminAction('USER_STATUS_TOGGLE', user.fullName, `Status shifted to ${user.status}`);
    notifyStoreUpdate('users');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('users').update({ status: user.status }).eq('email', user.email).then(({ error }: any) => {
        if (error) console.error('Supabase toggleUserBan error:', error);
      });
    }
  }
  return list;
}

// 5.11 SYSTEM CONTROLS
export function getSystemControls(): SystemControls {
  if (typeof window === 'undefined') return DEFAULT_SYSTEM_CONTROLS;
  try {
    const raw = localStorage.getItem('edc_system_controls');
    if (raw) return { ...DEFAULT_SYSTEM_CONTROLS, ...JSON.parse(raw) };
  } catch (err) {}
  return DEFAULT_SYSTEM_CONTROLS;
}

export function saveSystemControls(controls: Partial<SystemControls>): SystemControls {
  const current = getSystemControls();
  const updated = { ...current, ...controls };

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_system_controls', JSON.stringify(updated));
    logAdminAction('SYSTEM_CONTROLS_SAVE', 'Core Platform Guardrails', 'Updated maintenance mode or intake flags');
    notifyStoreUpdate('system_controls');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('system_config').update({
        maintenance_mode: updated.maintenanceMode,
        registration_freeze: updated.registrationFreeze,
        pitch_intake_active: updated.pitchIntakeActive,
        emergency_alert_active: updated.emergencyAlertActive,
        emergency_alert_title: updated.emergencyAlertTitle,
        emergency_alert_message: updated.emergencyAlertMessage,
        allow_new_signups: updated.allowNewSignups,
        updated_at: new Date().toISOString(),
      }).eq('id', 'primary').then(({ error }: any) => {
        if (error) console.error('Supabase saveSystemControls error:', error);
      });
    }
  }
  return updated;
}

// 5.12 AUDIT LOGS
export function getAuditLogs(): AuditLogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_audit_logs');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {}
  return [];
}

export function logAdminAction(action: string, target: string, details: string): AuditLogEntry {
  const logs = getAuditLogs();
  const newEntry: AuditLogEntry = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    adminEmail: 'admin@hitam.org',
    action,
    target,
    details,
  };

  const updated = [newEntry, ...logs].slice(0, 50);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_audit_logs', JSON.stringify(updated));
    notifyStoreUpdate('audit_logs');

    // Direct write to Supabase
    const supabase = getSupabase();
    if (supabase) {
      supabase.from('audit_logs').insert({
        admin_email: newEntry.adminEmail,
        action: newEntry.action,
        target: newEntry.target,
        details: newEntry.details,
      }).then(({ error }: any) => {
        if (error) console.error('Supabase logAdminAction error:', error);
      });
    }
  }
  return newEntry;
}

// 5.13 GRANTS & OPPORTUNITIES
export function getGrants(): OpportunityGrant[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_grants_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {}
  return [];
}

export function saveGrant(grant: Partial<OpportunityGrant> & { title: string; organization: string }): OpportunityGrant[] {
  const list = getGrants();
  let updated: OpportunityGrant[];
  const id = grant.id || `grant-${Date.now()}`;
  const existingIdx = list.findIndex(g => g.id === id);

  const fullGrant: OpportunityGrant = {
    id,
    title: grant.title,
    organization: grant.organization,
    category: grant.category || 'Grant',
    deadline: grant.deadline || '2026-12-31',
    grant_or_prize: grant.grant_or_prize || 'Funding Available',
    location: grant.location || 'Hyderabad',
    link_url: grant.link_url || 'https://hitam.org',
    description: grant.description || '',
    eligibility: grant.eligibility || 'Open to registered student innovators',
  };

  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullGrant };
  } else {
    updated = [fullGrant, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_grants_registry', JSON.stringify(updated));
    logAdminAction('GRANT_SAVE', fullGrant.title, `Configured pipeline from ${fullGrant.organization}`);
    notifyStoreUpdate('grants');
  }
  return updated;
}

export function deleteGrant(id: string): OpportunityGrant[] {
  const list = getGrants();
  const deleted = list.find(g => g.id === id);
  const updated = list.filter(g => g.id !== id);

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_grants_registry', JSON.stringify(updated));
    if (deleted) {
      logAdminAction('GRANT_DELETE', deleted.title, 'Removed opportunity grant');
    }
    notifyStoreUpdate('grants');
  }
  return updated;
}

export function issueAccreditedPass(params: {
  fullName?: string;
  leadName?: string;
  email?: string;
  leadEmail?: string;
  college?: string;
  department?: string;
  track?: string;
  rollNo?: string;
  leadRollNo?: string;
  badgeType: 'VIP Delegate' | 'Keynote Speaker' | 'Jury Evaluator' | 'Student Builder' | string;
  teamName?: string;
  [key: string]: any;
}): any {
  const name = params.fullName || params.leadName || 'VIP Delegate';
  const email = params.email || params.leadEmail || 'delegate@hitam.org';
  const passId = `HITAM-PASS-${Math.floor(100000 + Math.random() * 900000)}`;
  const passObj = {
    id: passId,
    regCode: passId,
    ...params,
    fullName: name,
    email,
    issuedAt: new Date().toISOString(),
    status: 'Confirmed',
    checkedIn: false,
  };

  if (typeof window !== 'undefined') {
    const existing = JSON.parse(localStorage.getItem('edc_all_registrations') || '[]');
    existing.unshift(passObj);
    localStorage.setItem('edc_all_registrations', JSON.stringify(existing));
    logAdminAction('PASS_ISSUE', name, `Generated ${params.badgeType} Pass (${passId})`);
    notifyStoreUpdate('registrations');
  }
  return passObj;
}

// ==============================================================================
// 15. INQUIRIES & CONTACT DESK (SUPABASE BACKED)
// ==============================================================================

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status?: string;
  created_at: string;
}

export function getInquiries(): InquiryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('edc_inquiries');
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

export function saveInquiry(inquiry: { name: string; email: string; subject?: string; message: string; status?: string }): InquiryItem {
  const item: InquiryItem = {
    id: `inq-${Date.now()}`,
    name: inquiry.name.trim(),
    email: inquiry.email.trim(),
    subject: inquiry.subject || 'General Inquiry',
    message: inquiry.message.trim(),
    status: inquiry.status || 'New',
    created_at: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    const list = getInquiries();
    const updated = [item, ...list];
    localStorage.setItem('edc_inquiries', JSON.stringify(updated));
    notifyStoreUpdate('inquiries');
  }

  const supabase = getSupabase();
  if (supabase) {
    supabase.from('inquiries').insert({
      name: item.name,
      email: item.email,
      subject: item.subject,
      message: item.message,
      status: item.status,
    }).then(({ error }) => {
      if (error) console.warn('Supabase saveInquiry warning:', error);
    });
  }

  return item;
}

export function deleteInquiry(id: string): InquiryItem[] {
  const list = getInquiries().filter(i => i.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_inquiries', JSON.stringify(list));
    notifyStoreUpdate('inquiries');
  }

  const supabase = getSupabase();
  if (supabase) {
    supabase.from('inquiries').delete().eq('id', id).then(({ error }) => {
      if (error) console.warn('Supabase deleteInquiry warning:', error);
    });
  }

  return list;
}

export function resetAllRegistriesToInstitutionalBaseline() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('edc_hero_config');
    localStorage.removeItem('edc_startups_registry');
    localStorage.removeItem('edc_events_registry');
    localStorage.removeItem('edc_pitches_registry');
    localStorage.removeItem('edc_mentors_registry');
    localStorage.removeItem('edc_talent_roles_registry');
    localStorage.removeItem('edc_event_teams');
    localStorage.removeItem('edc_makerspace_bays');
    localStorage.removeItem('edc_makerspace_bookings');
    localStorage.removeItem('edc_builder_profiles');
    localStorage.removeItem('edc_users_registry');
    localStorage.removeItem('edc_system_controls');
    localStorage.removeItem('edc_audit_logs');
    localStorage.removeItem('edc_grants_registry');
    localStorage.removeItem('edc_all_registrations');
    localStorage.removeItem('edc_collab_requests');
    localStorage.removeItem('edc_inquiries');

    logAdminAction('REGISTRY_RESET', 'Platform Baseline', 'Purged local cache and re-synchronized directly from Supabase Cloud');
    syncFromSupabase();
  }
}

// Re-export site-content functions
export { getSiteContent, saveSiteContent, saveSiteContentAsync } from '@/lib/site-content';
export type { SiteContent } from '@/lib/site-content';
