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
  headline: 'Ideas Start Here. Ventures Grow Here.',
  subheadline: 'EDC HITAM is a student-driven entrepreneurship community that encourages innovation, supports emerging ideas and connects students with opportunities to explore entrepreneurship.',
  eyebrow: 'HYDERABAD INSTITUTE OF TECHNOLOGY AND MANAGEMENT · EDC AUTONOMOUS',
  primaryCtaText: 'Pitch Your Idea',
  secondaryCtaText: 'Explore Flagship Conclave',
  endorsements: ['NAAC A+ Accredited', 'Autonomous Institution', '24/7 Green Makerspace'],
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

export const DEFAULT_SYSTEM_CONTROLS: SystemControls = {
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

const isUUID = (str?: string | null): boolean =>
  Boolean(str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str));

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function postAdminStore(
  entity: string,
  action: string,
  data: any = {},
  id?: string
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const res = await fetch('/api/admin/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity, action, data, id }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) {
      return { success: false, error: json?.error || json?.message || `Server error (${res.status})` };
    }
    return { success: true, data: json.data };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Network error reaching admin API' };
  }
}

export async function syncFromSupabase(force = false) {
  if (typeof window === 'undefined') return;
  if (isSyncing && !force) return;
  const supabase = getSupabase();

  isSyncing = true;
  try {
    // Authoritatively determine verified session state (works with HttpOnly cookies & Google OAuth)
    let isVerifiedAdmin = false;
    let isAuthenticated = false;
    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      if (meRes.ok) {
        const meJson = await meRes.json().catch(() => null);
        if (meJson?.authenticated && meJson?.user) {
          isAuthenticated = true;
          isVerifiedAdmin = meJson.role === 'admin';
          localStorage.setItem('edc_current_user', JSON.stringify(meJson.user));
        } else {
          // Clear stale unverified admin claim if server session no longer exists
          try {
            const rawUser = localStorage.getItem('edc_current_user');
            if (rawUser && JSON.parse(rawUser)?.role === 'admin') {
              localStorage.removeItem('edc_current_user');
            }
          } catch {}
        }
      }
    } catch {}

    let adminSynced = false;
    if (isVerifiedAdmin) {
      try {
        const [eventsRes, storeRes] = await Promise.all([
          fetch('/api/admin/events'),
          fetch('/api/admin/store'),
        ]);
        if (eventsRes.ok) {
          const evJson = await eventsRes.json().catch(() => null);
          if (evJson?.success && Array.isArray(evJson.data)) {
            localStorage.setItem('edc_events_registry', JSON.stringify(evJson.data));
          }
        }
        if (storeRes.ok) {
          const stJson = await storeRes.json().catch(() => null);
          const d = stJson?.data;
          if (d) {
            adminSynced = true;
            if (Array.isArray(d.startups)) localStorage.setItem('edc_startups_registry', JSON.stringify(d.startups));
            if (Array.isArray(d.pitches)) localStorage.setItem('edc_pitches_registry', JSON.stringify(d.pitches));
            if (Array.isArray(d.mentors)) localStorage.setItem('edc_mentors_registry', JSON.stringify(d.mentors));
            if (Array.isArray(d.roles)) {
              localStorage.setItem(
                'edc_talent_roles_registry',
                JSON.stringify(
                  d.roles.map((r: any) => ({
                    id: r.id,
                    title: r.title,
                    startup: r.startup,
                    founderLead: r.founder_lead || r.founderLead || 'Founder Team',
                    stack: r.stack || [],
                    commitment: r.commitment || 'Part-Time',
                    compensation: r.compensation || 'Equity Vesting',
                  }))
                )
              );
            }
            if (Array.isArray(d.users)) {
              localStorage.setItem(
                'edc_users_registry',
                JSON.stringify(
                  d.users.map((u: any) => ({
                    id: u.id,
                    email: u.email,
                    fullName: u.full_name || u.fullName || u.email,
                    role: u.role || 'student',
                    college: u.college_name || 'HITAM Hyderabad',
                    department: u.department || 'Engineering',
                    status: u.status || 'Active',
                    isHitamStudent: u.is_hitam_student ?? false,
                    createdAt: u.created_at,
                  }))
                )
              );
            }
            if (Array.isArray(d.bays) && d.bays.length > 0) {
              localStorage.setItem(
                'edc_makerspace_bays',
                JSON.stringify(
                  d.bays.map((b: any) => ({
                    id: b.id,
                    bayNumber: b.bay_number,
                    name: b.name,
                    status: b.status,
                    assignedStartupId: b.assigned_startup_id,
                    assignedStartupName: b.assigned_startup_name,
                    equipment: b.equipment || [],
                  }))
                )
              );
            }
            if (Array.isArray(d.inquiries)) localStorage.setItem('edc_inquiries', JSON.stringify(d.inquiries));
            if (Array.isArray(d.auditLogs)) {
              localStorage.setItem(
                'edc_audit_logs',
                JSON.stringify(
                  d.auditLogs.map((l: any) => ({
                    id: l.id,
                    timestamp: l.created_at,
                    adminEmail: l.admin_email,
                    action: l.action,
                    target: l.target,
                    details: l.details,
                  }))
                )
              );
            }
            if (Array.isArray(d.grants)) localStorage.setItem('edc_grants_registry', JSON.stringify(d.grants));
            if (d.systemControls) localStorage.setItem('edc_system_controls', JSON.stringify(d.systemControls));
          }
        }
      } catch (adminSyncErr) {
        console.warn('Admin snapshot sync warning:', adminSyncErr);
      }
    }

    if (!supabase) {
      notifyStoreUpdate('supabase_sync_complete');
      return;
    }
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
      if (Array.isArray(extraMeta.grants)) {
        localStorage.setItem('edc_grants_registry', JSON.stringify(extraMeta.grants));
      }
    }

    if (!adminSynced) {
      // 2. Startups
      const { data: startupsData } = await supabase.from('startups').select('*').order('created_at', { ascending: false });
      if (startupsData) {
        localStorage.setItem('edc_startups_registry', JSON.stringify(startupsData));
      }

      // 3. Events (Published only for public)
      const { data: eventsData } = await supabase.from('events').select('*').order('start_time', { ascending: true });
      if (eventsData) {
        localStorage.setItem('edc_events_registry', JSON.stringify(eventsData));
      }

      // 5. Mentors
      const { data: mentorsData } = await supabase.from('mentors').select('*');
      if (mentorsData) {
        localStorage.setItem('edc_mentors_registry', JSON.stringify(mentorsData));
      }

      // 6. Talent Roles
      const { data: rolesData } = await supabase.from('talent_roles').select('*').order('created_at', { ascending: false });
      if (rolesData) {
        localStorage.setItem(
          'edc_talent_roles_registry',
          JSON.stringify(
            rolesData.map((r: any) => ({
              id: r.id,
              title: r.title,
              startup: r.startup,
              founderLead: r.founder_lead || r.founderLead || 'Founder Team',
              stack: r.stack || [],
              commitment: r.commitment || 'Part-Time',
              compensation: r.compensation || 'Equity Vesting',
            }))
          )
        );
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
    }

    // Check if active auth session exists before requesting protected RLS tables
    const { data: sessionData } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }));
    const hasActiveSession = isAuthenticated || Boolean(sessionData?.session);

    // 7. Event Teams — Protected: Role-scoped fetch via server API to protect student PII
    if (typeof window !== 'undefined' && (hasActiveSession || isVerifiedAdmin)) {
      try {
        const teamRes = await fetch('/api/events/teams/my');
        if (teamRes.ok) {
          const teamData = await teamRes.json();
          if (Array.isArray(teamData.teams)) {
            localStorage.setItem('edc_event_teams', JSON.stringify(teamData.teams));
          }
        }
      } catch (teamFetchErr) {
        console.warn('Could not sync authenticated event teams:', teamFetchErr);
      }
    } else if (typeof window !== 'undefined') {
      // Unauthenticated visitors must not retain or load private student contact info
      localStorage.removeItem('edc_event_teams');
    }

    // 4, 9, 10. Student Workspace (Pitches, Makerspace Bookings, Builder Profiles) via authenticated API
    if (hasActiveSession) {
      try {
        const wsRes = await fetch('/api/student/workspace');
        if (wsRes.ok) {
          const ws = await wsRes.json().catch(() => null);
          if (ws?.success) {
            if (!adminSynced && Array.isArray(ws.pitches)) {
              localStorage.setItem('edc_pitches_registry', JSON.stringify(ws.pitches));
            }
            if (Array.isArray(ws.bookings)) {
              const formattedBookings: MakerspaceBooking[] = ws.bookings.map((b: any) => ({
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
            if (Array.isArray(ws.builderProfiles)) {
              const formattedBuilders: BuilderProfile[] = ws.builderProfiles.map((bp: any) => ({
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
          }
        }
      } catch {}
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
      const errJson = await res.json().catch(() => null);
      return { success: false, data: updated, error: errJson?.error || 'Server rejected configuration update' };
    } catch (apiErr: any) {
      console.warn('API /api/admin/system-config connection failed:', apiErr?.message);
      return { success: false, data: updated, error: 'Could not connect to EDC server. Please ensure dev server is running.' };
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
  const id = isUUID(startup.id) ? (startup.id as string) : generateUUID();
  const existingIdx = list.findIndex(s => s.id === id || s.id === startup.id || s.name.toLowerCase() === startup.name.toLowerCase());

  const fullStartup: Startup = {
    id,
    user_id: startup.user_id || 'master-admin',
    name: startup.name,
    tagline: startup.tagline || '',
    description: startup.description || '',
    problem: startup.problem || '',
    solution: startup.solution || '',
    target_audience: startup.target_audience || '',
    sector: startup.sector || 'DeepTech',
    stage: startup.stage || 'MVP_Built',
    founded_year: startup.founded_year || new Date().getFullYear(),
    founder_names: Array.isArray(startup.founder_names) ? startup.founder_names : [startup.founder_names || 'Student Founder'],
    co_founders_count: startup.co_founders_count || 1,
    traction_metric: startup.traction_metric || '',
    funding_raised_inr: startup.funding_raised_inr || 0,
    deck_url: startup.deck_url || '',
    bmc_url: startup.bmc_url || '',
    logo_url: startup.logo_url || '',
    website_url: startup.website_url || '',
    github_url: startup.github_url || '',
    trl_level: startup.trl_level || 1,
    patents_filed: startup.patents_filed || 0,
    pilots_deployed: startup.pilots_deployed || 0,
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

    postAdminStore('startup', 'upsert', fullStartup).then((res) => {
      if (!res.success) console.error('Admin startup save error:', res.error);
    });
  }
  return updated;
}

export async function saveStartupAsync(
  startup: Partial<Startup> & { name: string }
): Promise<{ success: boolean; startups: Startup[]; error?: string }> {
  const list = getStartups();
  const id = isUUID(startup.id) ? (startup.id as string) : generateUUID();
  const existingIdx = list.findIndex(s => s.id === id || s.id === startup.id || s.name.toLowerCase() === startup.name.toLowerCase());

  const fullStartup: Startup = {
    id,
    user_id: startup.user_id || 'master-admin',
    name: startup.name,
    tagline: startup.tagline || '',
    description: startup.description || '',
    problem: startup.problem || '',
    solution: startup.solution || '',
    target_audience: startup.target_audience || '',
    sector: startup.sector || 'DeepTech',
    stage: startup.stage || 'MVP_Built',
    founded_year: startup.founded_year || new Date().getFullYear(),
    founder_names: Array.isArray(startup.founder_names) ? startup.founder_names : [startup.founder_names || 'Student Founder'],
    co_founders_count: startup.co_founders_count || 1,
    traction_metric: startup.traction_metric || '',
    funding_raised_inr: startup.funding_raised_inr || 0,
    deck_url: startup.deck_url || '',
    bmc_url: startup.bmc_url || '',
    logo_url: startup.logo_url || '',
    website_url: startup.website_url || '',
    github_url: startup.github_url || '',
    trl_level: startup.trl_level || 1,
    patents_filed: startup.patents_filed || 0,
    pilots_deployed: startup.pilots_deployed || 0,
    is_incubated: startup.is_incubated ?? true,
    incubation_cohort: startup.incubation_cohort || 'Catalyst Cohort',
    lab_allocated: startup.lab_allocated || '',
    skills_needed: startup.skills_needed || [],
    status: startup.status || 'Published',
    created_at: startup.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const updated = existingIdx >= 0
    ? list.map((s, idx) => (idx === existingIdx ? { ...s, ...fullStartup } : s))
    : [fullStartup, ...list];

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_startups_registry', JSON.stringify(updated));
    logAdminAction('STARTUP_SAVE', fullStartup.name, `Updated venture parameters (${fullStartup.sector}, ${fullStartup.stage})`);
    notifyStoreUpdate('startups');

    const res = await postAdminStore('startup', 'upsert', fullStartup);
    return { success: res.success, startups: updated, error: res.error };
  }
  return { success: true, startups: updated };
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

    postAdminStore('startup', 'delete', { id, name: deletedItem?.name }, id).then((res) => {
      if (!res.success) console.error('Admin startup delete error:', res.error);
    });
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

function buildFullEvent(event: Partial<EventItem> & { title: string }, existingList: EventItem[]): { fullEvent: EventItem; updated: EventItem[] } {
  const id = isUUID(event.id) ? (event.id as string) : generateUUID();
  const slug =
    (event.slug && event.slug.trim()) ||
    event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const existingIdx = existingList.findIndex(e => e.id === id || e.id === event.id || e.slug === slug);

  const fullEvent: EventItem = {
    ...event,
    id: existingIdx >= 0 && isUUID(existingList[existingIdx].id) ? existingList[existingIdx].id : id,
    title: event.title,
    slug,
    tagline: event.tagline || '',
    category: event.category || 'Flagship_Conclave',
    description: event.description || event.about || event.tagline || event.title,
    about: event.about || event.description || '',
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
    publication_status: event.publication_status || 'Published',
    lifecycle_status: event.lifecycle_status || 'Upcoming',
    registration_status: event.registration_status || 'Open',
    is_manual_override: event.is_manual_override ?? false,
    manual_override_status: event.manual_override_status,
    manual_override_reason: event.manual_override_reason,
    manual_override_at: event.manual_override_at,
    manual_override_by: event.manual_override_by,
    agenda: event.agenda || [],
    speakers: event.speakers || [],
    prizes: event.prizes || [],
    sponsors: event.sponsors || [],
    custom_questions: event.custom_questions || [],
    popup_config: event.popup_config || {},
    sections_order: event.sections_order || ['about','agenda','speakers','prizes','eligibility','rules','faqs','sponsors'],
    show_on_events_page: event.show_on_events_page ?? true,
    show_on_homepage: event.show_on_homepage ?? false,
    show_in_popup: event.show_in_popup ?? false,
    show_in_footer: event.show_in_footer ?? false,
    hide_from_public: event.hide_from_public ?? false,
    gallery_images: event.gallery_images || [],
    custom_sections: event.custom_sections || [],
    format: event.format || 'In-Person',
    organizer: event.organizer || 'EDC HITAM',
    contact_person: event.contact_person || '',
    contact_email: event.contact_email || '',
    contact_phone: event.contact_phone || '',
    online_meeting_url: event.online_meeting_url || '',
    duration_label: event.duration_label || '',
    timezone: event.timezone || 'IST (UTC+05:30)',
    is_paid_event: event.is_paid_event ?? false,
    team_fee_inr: event.team_fee_inr || 0,
    payment_status: event.payment_status || 'unpaid',
    payment_order_id: event.payment_order_id || '',
    payment_reference: event.payment_reference || '',
    amount_paid_inr: event.amount_paid_inr || 0,
    created_at: event.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  let updated: EventItem[];
  if (existingIdx >= 0) {
    updated = [...existingList];
    updated[existingIdx] = { ...updated[existingIdx], ...fullEvent };
  } else {
    updated = [fullEvent, ...existingList];
  }

  return { fullEvent, updated };
}

export async function saveEventAsync(
  event: Partial<EventItem> & { title: string }
): Promise<{ success: boolean; data?: EventItem; events: EventItem[]; error?: string }> {
  const list = getEvents();
  const { fullEvent, updated } = buildFullEvent(event, list);

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_events_registry', JSON.stringify(updated));
    logAdminAction('EVENT_SAVE', fullEvent.title, `Published / modified event ledger item (${fullEvent.status})`);
    notifyStoreUpdate('events');

    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fullEvent),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        const errMsg = json?.error || `Failed to save event to Supabase (HTTP ${res.status})`;
        console.error('Server API save event error:', errMsg);
        return { success: false, events: updated, error: errMsg };
      }

      if (json.data) {
        const refreshed = getEvents().map((item) =>
          item.id === fullEvent.id || item.slug === fullEvent.slug ? { ...item, ...json.data } : item
        );
        localStorage.setItem('edc_events_registry', JSON.stringify(refreshed));
        notifyStoreUpdate('events');
        return { success: true, data: json.data, events: refreshed };
      }

      return { success: true, data: fullEvent, events: updated };
    } catch (err: any) {
      const errMsg = err?.message || 'Network error while saving event to Supabase';
      console.error('Server API save event exception:', errMsg);
      return { success: false, events: updated, error: errMsg };
    }
  }

  return { success: true, data: fullEvent, events: updated };
}

export function saveEvent(event: Partial<EventItem> & { title: string }): EventItem[] {
  const list = getEvents();
  const { fullEvent, updated } = buildFullEvent(event, list);

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_events_registry', JSON.stringify(updated));
    logAdminAction('EVENT_SAVE', fullEvent.title, `Published / modified event ledger item (${fullEvent.status})`);
    notifyStoreUpdate('events');

    fetch('/api/admin/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fullEvent),
    })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          console.error('Server API save event error:', json?.error || res.status);
          return;
        }
        if (json.data) {
          const refreshed = getEvents().map((item) =>
            item.id === fullEvent.id || item.slug === fullEvent.slug ? { ...item, ...json.data } : item
          );
          localStorage.setItem('edc_events_registry', JSON.stringify(refreshed));
          notifyStoreUpdate('events');
        }
      })
      .catch((err) => console.warn('Server API save event background error:', err));
  }
  return updated;
}

export async function deleteEventAsync(id: string): Promise<{ success: boolean; events: EventItem[]; error?: string }> {
  const list = getEvents();
  const deletedItem = list.find(e => e.id === id);
  const updated = list.filter(e => e.id !== id);

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_events_registry', JSON.stringify(updated));
    if (deletedItem) {
      logAdminAction('EVENT_DELETE', deletedItem.title, 'Removed event from official calendar');
    }
    notifyStoreUpdate('events');

    try {
      const res = await fetch(`/api/admin/events?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        return { success: false, events: updated, error: json?.error || `Delete failed (${res.status})` };
      }
      return { success: true, events: updated };
    } catch (err: any) {
      return { success: false, events: updated, error: err?.message || 'Network error deleting event' };
    }
  }
  return { success: true, events: updated };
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

    fetch(`/api/admin/events?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch((err) => console.warn('Server API delete event background error:', err));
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
  const id = isUUID(pitch.id) ? (pitch.id as string) : generateUUID();
  const existingIdx = list.findIndex(p => p.id === id || p.id === pitch.id);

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

    postAdminStore(
      'pitch',
      'update_status',
      { id, name: pitch.name, status, seed_grant_inr: pitch.seed_grant_inr || 0 },
      id
    ).then((res) => {
      if (!res.success) console.error('Admin pitch status update error:', res.error);
    });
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

export async function graduatePitchToIncubatedStartupAsync(
  pitchId: string,
  cohortName = 'Catalyst Cohort V'
): Promise<{ success: boolean; startup?: Startup | null; error?: string }> {
  const pitches = getPitches();
  const pitch = pitches.find(p => p.id === pitchId);
  if (!pitch) return { success: false, error: 'Pitch record not found' };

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

  const res = await saveStartupAsync(newStartup);
  if (!res.success) {
    return { success: false, error: res.error || 'Could not graduate startup to Supabase' };
  }
  updatePitchStatus(pitchId, 'Approved_Incubation', `Graduated into ${cohortName}`);
  const created = getStartups().find(s => s.name === pitch.name) || null;
  return { success: true, startup: created };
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

    postAdminStore('mentor', 'upsert', fullMentor).then((res) => {
      if (!res.success) console.error('Admin mentor save error:', res.error);
    });
  }
  return updated;
}

export async function saveMentorAsync(
  mentor: Partial<MentorMember> & { name: string }
): Promise<{ success: boolean; mentors: MentorMember[]; error?: string }> {
  const list = getMentors();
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

  const updated = existingIdx >= 0
    ? list.map((m, idx) => (idx === existingIdx ? { ...m, ...fullMentor } : m))
    : [fullMentor, ...list];

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_mentors_registry', JSON.stringify(updated));
    logAdminAction('MENTOR_SAVE', fullMentor.name, `Updated governance role (${fullMentor.category})`);
    notifyStoreUpdate('mentors');

    const res = await postAdminStore('mentor', 'upsert', fullMentor);
    return { success: res.success, mentors: updated, error: res.error };
  }
  return { success: true, mentors: updated };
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

    postAdminStore('mentor', 'delete', { id, name: deleted?.name }, id).then((res) => {
      if (!res.success) console.error('Admin mentor delete error:', res.error);
    });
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

    postAdminStore('role', 'upsert', fullRole).then((res) => {
      if (!res.success) console.error('Admin role save error:', res.error);
    });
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

    postAdminStore('role', 'delete', { id, title: deleted?.title }, id).then((res) => {
      if (!res.success) console.error('Admin role delete error:', res.error);
    });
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
    id: generateUUID(),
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
  }

  return newTeam;
}

export async function joinEventTeam(inviteCode: string, member: {
  name: string;
  email: string;
  rollNo: string;
  department: string;
  yearOfStudy?: number;
}): Promise<{ success: boolean; message: string; error?: string; team?: EventTeam }> {
  const cleanCode = inviteCode.trim().toUpperCase();

  // Authoritative: Call dedicated server-side join API with authentication & rate-limiting
  try {
    const res = await fetch('/api/events/teams/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        invite_code: cleanCode,
        name: member.name,
        roll_no: member.rollNo,
        department: member.department,
        year_of_study: member.yearOfStudy,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success && data.team) {
      if (typeof window !== 'undefined') {
        const teams = getEventTeams();
        const existingIdx = teams.findIndex(t => t.id === data.team.id);
        const updated = existingIdx >= 0
          ? teams.map((t, idx) => idx === existingIdx ? data.team : t)
          : [data.team, ...teams];
        localStorage.setItem('edc_event_teams', JSON.stringify(updated));
        notifyStoreUpdate('event_teams');
      }
      return { success: true, message: data.message, team: data.team };
    }

    return {
      success: false,
      message: data.error || 'Failed to join team.',
      error: data.error || 'Failed to join team.',
    };
  } catch (netErr: any) {
    console.warn('Network error during /api/events/teams/join:', netErr);
    return {
      success: false,
      message: 'Network error connecting to verification server. Please check your connection.',
      error: 'Network error connecting to verification server.',
    };
  }
}

export async function checkinTeamAsync(
  qrTokenOrInviteCode: string,
  coordinatorName = 'Coordinator'
): Promise<{ success: boolean; alreadyCheckedIn?: boolean; message: string; team?: EventTeam }> {
  const token = qrTokenOrInviteCode.trim().toUpperCase();
  if (!token) {
    return { success: false, message: 'Pass token or invite code is required.' };
  }

  const res = await postAdminStore('team_checkin', 'checkin', { token, coordinatorName });
  if (!res.success && !res.data) {
    // Check if team exists locally as fallback message
    const localRes = checkinTeam(qrTokenOrInviteCode, coordinatorName);
    return localRes;
  }

  // Sync updated teams locally
  await syncFromSupabase(true);
  const teams = getEventTeams();
  const matched = teams.find(t => t.qrToken.toUpperCase() === token || t.inviteCode.toUpperCase() === token);

  return {
    success: res.success,
    message: res.error || `Access granted! Verified ${matched?.teamName || token}.`,
    team: matched,
  };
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

    postAdminStore('team_checkin', 'checkin', { token, coordinatorName }).then((res) => {
      if (!res.success) console.error('Admin team check-in sync error:', res.error);
    });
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

    postAdminStore('bay', 'upsert', list[idx], list[idx].id).then((res) => {
      if (!res.success) console.error('Admin makerspace bay update error:', res.error);
    });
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
    id: generateUUID(),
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

    fetch('/api/student/workspace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'book_bay', data: booking }),
    })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (res.ok && json?.data?.id) {
          const synced = getMakerspaceBookings().map((item) =>
            item.id === newBooking.id ? { ...item, id: json.data.id } : item
          );
          localStorage.setItem('edc_makerspace_bookings', JSON.stringify(synced));
          notifyStoreUpdate('makerspace_bookings');
        }
      })
      .catch((err) => console.warn('Student bay booking sync error:', err));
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

    fetch('/api/student/workspace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cancel_booking', id }),
    }).catch((err) => console.warn('Student cancel booking sync error:', err));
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
    id: isUUID(profile.id) ? (profile.id as string) : generateUUID(),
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

    fetch('/api/student/workspace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_profile', data: fullProfile }),
    }).catch((err) => console.warn('Student builder_profiles sync warning:', err));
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

    postAdminStore('user', 'upsert', fullUser).then((res) => {
      if (!res.success) console.error('Admin user save error:', res.error);
    });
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

    postAdminStore('user', 'delete', { id, email: deleted?.email }, id).then((res) => {
      if (!res.success) console.error('Admin user delete error:', res.error);
    });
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

    postAdminStore('user', 'update_fields', { email: user.email, role: newRole }, id).then((res) => {
      if (!res.success) console.error('Admin user role update error:', res.error);
    });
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

    postAdminStore('user', 'update_fields', { email: user.email, status: user.status }, id).then((res) => {
      if (!res.success) console.error('Admin user status update error:', res.error);
    });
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

export async function saveSystemControlsAsync(
  controls: Partial<SystemControls>
): Promise<{ success: boolean; data: SystemControls; error?: string }> {
  const current = getSystemControls();
  const updated = { ...current, ...controls };

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_system_controls', JSON.stringify(updated));
    logAdminAction('SYSTEM_CONTROLS_SAVE', 'Core Platform Guardrails', 'Updated maintenance mode or intake flags');
    notifyStoreUpdate('system_controls');

    const res = await postAdminStore('system_controls', 'upsert', updated);
    if (!res.success) {
      return { success: false, data: updated, error: res.error };
    }
  }
  return { success: true, data: updated };
}

export function saveSystemControls(controls: Partial<SystemControls>): SystemControls {
  const current = getSystemControls();
  const updated = { ...current, ...controls };

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_system_controls', JSON.stringify(updated));
    logAdminAction('SYSTEM_CONTROLS_SAVE', 'Core Platform Guardrails', 'Updated maintenance mode or intake flags');
    notifyStoreUpdate('system_controls');

    postAdminStore('system_controls', 'upsert', updated).then((res) => {
      if (!res.success) console.error('Admin system_controls save error:', res.error);
    });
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

    // Audit log recorded locally; server routes maintain authoritative persistent audit trail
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

    postAdminStore('grant', 'upsert', fullGrant).then((res) => {
      if (!res.success) console.error('Admin grant save error:', res.error);
    });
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

    postAdminStore('grant', 'delete', { id, title: deleted?.title }, id).then((res) => {
      if (!res.success) console.error('Admin grant delete error:', res.error);
    });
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
  const passId = `EDC-VIP-${Math.floor(1000 + Math.random() * 9000)}`;
  const qrToken = `EDC-PASS-${passId}-${Math.floor(10000 + Math.random() * 90000)}`;
  const passObj = {
    id: generateUUID(),
    reg_code: passId,
    regCode: passId,
    qr_token: qrToken,
    event_id: params.eventId || 'concept-fusion-2026',
    event_name: params.eventName || 'EDC HITAM Event',
    team_name: params.teamName || `${name} (${params.badgeType})`,
    badge_type: params.badgeType,
    reg_type: params.teamName ? 'team' : 'individual',
    lead: {
      name,
      email,
      phone: params.phone || 'N/A',
      college: params.college || 'HITAM',
      department: params.department || 'Invited Delegate',
      roll_no: params.rollNo || params.leadRollNo || email.split('@')[0].toUpperCase(),
    },
    fullName: name,
    email,
    timestamp: new Date().toISOString(),
    issuedAt: new Date().toISOString(),
    status: 'Confirmed',
    attended: false,
    checkedIn: false,
  };

  if (typeof window !== 'undefined') {
    let existing: any[] = [];
    try {
      existing = JSON.parse(localStorage.getItem('edc_all_registrations') || '[]');
    } catch {}
    existing.unshift(passObj);
    localStorage.setItem('edc_all_registrations', JSON.stringify(existing));
    logAdminAction('PASS_ISSUE', name, `Generated ${params.badgeType} Pass (${passId})`);
    notifyStoreUpdate('registrations');

    postAdminStore('vip_pass', 'upsert', passObj).then((res) => {
      if (!res.success) console.error('Admin VIP pass sync error:', res.error);
    });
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

export async function saveInquiryAsync(inquiry: { name: string; email: string; subject?: string; message: string; status?: string }): Promise<{ success: boolean; item: InquiryItem; error?: string }> {
  const item: InquiryItem = {
    id: generateUUID(),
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

  try {
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: item.name,
        email: item.email,
        subject: item.subject,
        message: item.message,
      }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) {
      return { success: false, item, error: json?.error || 'Could not transmit inquiry to database.' };
    }
    return { success: true, item: json.data || item };
  } catch (err: any) {
    return { success: false, item, error: err?.message || 'Network error transmitting inquiry.' };
  }
}

export function saveInquiry(inquiry: { name: string; email: string; subject?: string; message: string; status?: string }): InquiryItem {
  const item: InquiryItem = {
    id: generateUUID(),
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

    fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: item.name,
        email: item.email,
        subject: item.subject,
        message: item.message,
      }),
    }).catch((err) => console.warn('Inquiries API warning:', err));
  }

  return item;
}

export function deleteInquiry(id: string): InquiryItem[] {
  const deleted = getInquiries().find(i => i.id === id);
  const list = getInquiries().filter(i => i.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_inquiries', JSON.stringify(list));
    notifyStoreUpdate('inquiries');

    postAdminStore('inquiry', 'delete', { id, email: deleted?.email }, id).then((res) => {
      if (!res.success) console.error('Admin inquiry delete error:', res.error);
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
