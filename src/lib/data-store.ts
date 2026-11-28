import { EventItem, Startup, OpportunityItem } from '@/types';
import { FEATURED_EVENTS, INCUBATED_STARTUPS, TEAM_MEMBERS, INSTITUTIONAL_STATS, OPPORTUNITIES_LIST } from '@/lib/data';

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

// -------------------------------------------------------------
// DEFAULTS & SEEDS
// -------------------------------------------------------------
const DEFAULT_HERO_CONFIG: HeroConfig = {
  headline: 'Autonomous Student Foundry & Venture Incubation',
  subheadline: 'Catalyzing engineering student IP into venture-backed technology companies through multidisciplinary makerspaces, non-dilutive seed grants, and tier-one VC syndicates.',
  tickerText: 'Concept Fusion 2026: 74/100 Teams Registered — Final 26 Seats Available',
  tickerActive: true,
  tickerUrgent: false,
  conclaveSpotsTotal: 100,
  conclaveSpotsRegistered: 74,
  conclavePrize: '₹2,50,000 Prize Pool',
  conclaveDates: 'March 18–20, 2026',
  stats: INSTITUTIONAL_STATS,
};

const DEFAULT_MENTORS: MentorMember[] = [
  {
    id: 'm-shiva-kumar',
    name: 'Dr. J. Shiva Kumar',
    role: 'Dean — Innovation, Incubation & Entrepreneurship',
    category: 'Faculty Advisory',
    department: 'Innovation & Institutional Growth',
    affiliation: 'Professor & Dean, HITAM',
    responsibility: 'Overall institutional incubation strategy, university patent funding allocation, and T-Hub liaison.',
    email: 'dean.innovation@hitam.org',
  },
  {
    id: 'm-rajeshwar',
    name: 'Dr. K. Rajeshwar',
    role: 'Chief Faculty Coordinator — EDC HITAM',
    category: 'Faculty Advisory',
    department: 'Department of ECE',
    affiliation: 'Associate Professor, Department of ECE',
    responsibility: 'Makerspace lab governance, hardware seed grant reviews, and NITI Aayog AIC pipeline curation.',
    email: 'edc.coordinator@hitam.org',
  },
  {
    id: 'm-sunitha',
    name: 'Prof. V. Sunitha',
    role: 'Head of Industry Relations & Venture Mentorship',
    category: 'Faculty Advisory',
    department: 'Department of Computer Science',
    affiliation: 'Department of Computer Science',
    responsibility: 'Corporate sponsor alliances, angel syndicate Demo Day invitations, and MSME cluster outreach.',
    email: 'alliances.edc@hitam.org',
  },
  {
    id: 'm-arun-kumar',
    name: 'Arun Kumar',
    role: 'President — Student Steering Committee',
    category: 'Student Steering Committee',
    department: 'CSE · Class of 2026',
    responsibility: 'General operations, conclave track logistics, and student venture intake.',
    email: 'arun.kumar@hitam.org',
  },
  {
    id: 'm-divya-srikanth',
    name: 'Divya Srikanth',
    role: 'Vice President — Prototyping & Hardware Bays',
    category: 'Student Steering Committee',
    department: 'ECE · Class of 2026',
    responsibility: '24/7 Green Makerspace management, PCB miller allocations, and IoT testing rigs.',
    email: 'divya.s@hitam.org',
  },
  {
    id: 'm-sai-kiran',
    name: 'Sai Kiran Reddy',
    role: 'Head — Capital Access & Pitch Days',
    category: 'Student Steering Committee',
    department: 'ECE · Class of 2026',
    responsibility: 'Concept Fusion investor demo decks, pitch clinics, and seed grant compliance.',
    email: 'saikiran.r@hitam.org',
  },
  {
    id: 'm-sneha-patel',
    name: 'Sneha Patel',
    role: 'Lead — Community & Talent Matching',
    category: 'Student Steering Committee',
    department: 'MECH · Class of 2026',
    responsibility: 'Cross-department founder team formation, CAD workshop facilitation, and hackathon sprints.',
    email: 'sneha.p@hitam.org',
  },
];

const DEFAULT_ROLES: TalentRole[] = [
  {
    id: 'role-1',
    title: 'Lead Embedded IoT Firmware Engineer',
    startup: 'AgroSense AI',
    founderLead: 'Vikram Reddy, ECE 2026',
    stack: ['ESP32', 'FreeRTOS', 'LoRaWAN', 'C++'],
    commitment: 'Part-Time / Campus Bay',
    compensation: 'Equity Vesting (3–5%)',
  },
  {
    id: 'role-2',
    title: 'Mechanical Design & Thermal CAD Lead',
    startup: 'CleanWatt Dynamics',
    founderLead: 'Sneha Patel, Mech 2026',
    stack: ['SolidWorks', 'Ansys FEA', 'Sheet Metal BOM'],
    commitment: 'Hardware Fab Lab Hours',
    compensation: 'Founder Grant Pool + Equity',
  },
  {
    id: 'role-3',
    title: 'Full-Stack Next.js & Edge ML Engineer',
    startup: 'MedPulse Diagnostic',
    founderLead: 'Shaik Rehan, CSE 2026',
    stack: ['Next.js App Router', 'TensorFlow Lite', 'Supabase'],
    commitment: 'Hybrid / 10–12 hrs/wk',
    compensation: 'Seed Stipend + Co-Founder Equity',
  },
];

const DEFAULT_USERS: AdminUserAccount[] = [
  {
    id: 'user-admin-01',
    email: 'edc.hitam.website@hitam.org',
    fullName: 'Master Super Administrator',
    role: 'admin',
    college: 'HITAM Hyderabad',
    department: 'Innovation & Incubation Secretariat',
    status: 'Active',
    isHitamStudent: false,
    createdAt: '2026-01-01T00:00:00Z',
    lastLogin: 'Just now',
  },
  {
    id: 'user-faculty-01',
    email: 'dean.innovation@hitam.org',
    fullName: 'Dr. J. Shiva Kumar',
    role: 'faculty_advisor',
    college: 'HITAM Hyderabad',
    department: 'Institutional Growth',
    status: 'Active',
    isHitamStudent: false,
    createdAt: '2026-01-10T00:00:00Z',
    lastLogin: 'Yesterday',
  },
  {
    id: 'user-student-01',
    email: '25E51A67G2@hitam.org',
    fullName: 'Student Innovator (25E51A67G2)',
    role: 'student',
    college: 'HITAM Hyderabad',
    department: 'Computer Science & Engineering',
    status: 'Active',
    isHitamStudent: true,
    createdAt: '2026-09-01T00:00:00Z',
    lastLogin: 'Today',
  },
  {
    id: 'user-founder-01',
    email: 'saikiran.r@hitam.org',
    fullName: 'Sai Kiran Reddy',
    role: 'founder',
    college: 'HITAM Hyderabad',
    department: 'Department of ECE',
    status: 'Active',
    isHitamStudent: true,
    createdAt: '2026-02-15T00:00:00Z',
    lastLogin: '2 hours ago',
  },
  {
    id: 'user-ambassador-01',
    email: 'rahul.v@hitam.org',
    fullName: 'Rahul Varma',
    role: 'campus_ambassador',
    college: 'HITAM Hyderabad',
    department: 'Information Technology',
    status: 'Active',
    isHitamStudent: true,
    createdAt: '2026-08-20T00:00:00Z',
    lastLogin: '3 days ago',
  },
];

const DEFAULT_PITCHES: StudentPitch[] = [
  {
    id: 'pitch-01',
    name: 'Smart Drone Hydro-Telemetry',
    tagline: 'Autonomous crop disease detection using multispectral camera arrays on custom UAVs',
    problem: 'Farmers detect cotton bollworm infestation too late, leading to 45% yield losses in Telangana.',
    solution: 'Lightweight edge camera computing model that flies over acreage and tags infected zones with GPS coordinates.',
    sector: 'AgriTech',
    stage: 'Prototype_Built',
    lead_email: 'vikram.reddy@hitam.org',
    funding_requested: 250000,
    status: 'Shortlisted_DemoDay',
    assigned_mentor: 'Dr. K. Rajeshwar',
    allocated_bay: 'Green Campus Bay 5 (Drone Telemetry)',
    seed_grant_inr: 50000,
    created_at: '2026-10-14T09:30:00Z',
  },
  {
    id: 'pitch-02',
    name: 'BioComposite Acoustic Panels',
    tagline: 'Sound dampening architectural wall panels engineered from agricultural stubble waste',
    problem: 'Paddy straw burning causes extreme air pollution; acoustic foam relies on petrochemical plastics.',
    solution: 'Thermally pressed mycelium-stubble composite with high NRC (Noise Reduction Coefficient) 0.85.',
    sector: 'CleanTech_Hardware',
    stage: 'Ideation',
    lead_email: 'pranavi.k@hitam.org',
    funding_requested: 100000,
    status: 'Under_Review',
    created_at: '2026-11-02T14:15:00Z',
  },
  {
    id: 'pitch-03',
    name: 'PulseFlow Airway Telemetry',
    tagline: 'Non-invasive continuous spirometer for rural asthmatic children',
    problem: 'Rural clinics lack specialist pediatric pulmonologists and expensive hospital spirometers.',
    solution: 'Bluetooth MEMS pressure differential tube sending peak flow graphs directly to primary healthcare centers.',
    sector: 'BioTech_Health',
    stage: 'MVP_Built',
    lead_email: 'keerthana.m@hitam.org',
    funding_requested: 150000,
    status: 'Approved_Incubation',
    assigned_mentor: 'Prof. V. Sunitha',
    allocated_bay: 'Green Campus Bay 1 (Sensors)',
    seed_grant_inr: 100000,
    created_at: '2026-10-25T11:00:00Z',
  },
];

const DEFAULT_MAKERSPACE_BAYS: MakerspaceBay[] = [
  {
    id: 'bay-1',
    bayNumber: 'Bay 01',
    name: 'IoT Telemetry & Edge Sensor Lab',
    status: 'Occupied',
    assignedStartupId: 'st-01',
    assignedStartupName: 'Agronix Intelligence',
    equipment: ['ESP32 Dev Kits', 'LoRaWAN Gateway', 'Spectrum Analyzer', 'SMD Rework Station'],
  },
  {
    id: 'bay-2',
    bayNumber: 'Bay 02',
    name: 'Power Electronics & High-Voltage Sandbox',
    status: 'Occupied',
    assignedStartupId: 'st-02',
    assignedStartupName: 'SolarGrid Pulse',
    equipment: ['Chroma Solar Array Simulator', 'Fluke Thermal Camera', 'Isolated Power Supplies'],
  },
  {
    id: 'bay-3',
    bayNumber: 'Bay 03',
    name: 'Edge AI Inference Rig & Microservices Lab',
    status: 'Occupied',
    assignedStartupId: 'st-03',
    assignedStartupName: 'CogniFlow AI',
    equipment: ['Dual NVIDIA RTX 4090 Workstation', 'Jetson AGX Orin 64GB', '10Gbps Air-Gapped Switch'],
  },
  {
    id: 'bay-4',
    bayNumber: 'Bay 04',
    name: 'Sustainable Polymers & Material Prototyping',
    status: 'Occupied',
    assignedStartupId: 'st-04',
    assignedStartupName: 'Trendy Jutes',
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
  emergencyAlertMessage: 'Concept Fusion 2026 offline workshops are running as scheduled in the Green Campus Arena.',
  allowNewSignups: true,
};

const DEFAULT_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-01',
    timestamp: '2026-11-28T13:12:00Z',
    adminEmail: 'edc.hitam.website@hitam.org',
    action: 'BROADCAST_UPDATE',
    target: 'Hero & Innovation Ticker',
    details: 'Synchronized live headline and published 26 remaining conclave spots.',
  },
  {
    id: 'log-02',
    timestamp: '2026-11-28T11:45:00Z',
    adminEmail: 'edc.hitam.website@hitam.org',
    action: 'VENTURE_REGISTRATION',
    target: 'Agronix Intelligence',
    details: 'Verified Cohort III status and allocated Bay 01 IoT Telemetry Lab.',
  },
  {
    id: 'log-03',
    timestamp: '2026-11-28T10:15:00Z',
    adminEmail: 'edc.hitam.website@hitam.org',
    action: 'PASS_CHECK_IN',
    target: 'HITAM-CONC-8912',
    details: 'Delegate Arun Kumar marked checked in for Concept Fusion 2026.',
  },
];

// Helper to safely dispatch custom events in browser environment
function notifyStoreUpdate(entity: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('edc_store_updated', { detail: { entity, timestamp: Date.now() } }));
  }
}

// -------------------------------------------------------------
// 1. HERO & TICKER BROADCAST CONFIG
// -------------------------------------------------------------
export function getHeroConfig(): HeroConfig {
  if (typeof window === 'undefined') return DEFAULT_HERO_CONFIG;
  try {
    const raw = localStorage.getItem('edc_hero_config');
    if (raw) return { ...DEFAULT_HERO_CONFIG, ...JSON.parse(raw) };
  } catch (err) {}
  return DEFAULT_HERO_CONFIG;
}

export function saveHeroConfig(config: Partial<HeroConfig>): HeroConfig {
  const current = getHeroConfig();
  const updated = { ...current, ...config };
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_hero_config', JSON.stringify(updated));
    logAdminAction('HERO_CONFIG_SAVE', 'Global Hero & Ticker', 'Updated display headlines and conclave quotas');
    notifyStoreUpdate('hero_config');
  }
  return updated;
}

// -------------------------------------------------------------
// 2. STARTUPS REGISTRY
// -------------------------------------------------------------
export function getStartups(): Startup[] {
  if (typeof window === 'undefined') return INCUBATED_STARTUPS;
  try {
    const raw = localStorage.getItem('edc_startups_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {}
  return INCUBATED_STARTUPS;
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
    traction_metric: startup.traction_metric || 'Campus MVP Deployed',
    funding_raised_inr: startup.funding_raised_inr || 0,
    is_incubated: true,
    incubation_cohort: startup.incubation_cohort || 'Catalyst Cohort V',
    lab_allocated: startup.lab_allocated || 'HITAM Maker Lab Bay',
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
  }
  return updated;
}

export function deleteStartup(id: string): Startup[] {
  const list = getStartups();
  const target = list.find(s => s.id === id);
  const updated = list.filter(s => s.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_startups_registry', JSON.stringify(updated));
    logAdminAction('STARTUP_DELETE', target?.name || id, 'Removed venture from institutional catalog');
    notifyStoreUpdate('startups');
  }
  return updated;
}

// -------------------------------------------------------------
// 3. MENTORS & GOVERNANCE REGISTRY
// -------------------------------------------------------------
export function getMentors(): MentorMember[] {
  if (typeof window === 'undefined') return DEFAULT_MENTORS;
  try {
    const raw = localStorage.getItem('edc_mentors_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {}
  return DEFAULT_MENTORS;
}

export function saveMentor(mentor: Partial<MentorMember> & { name: string; role: string }): MentorMember[] {
  const list = getMentors();
  let updated: MentorMember[];
  const id = mentor.id || `mentor-${Date.now()}`;
  const existingIdx = list.findIndex(m => m.id === id);

  const fullMentor: MentorMember = {
    id,
    name: mentor.name,
    role: mentor.role,
    category: mentor.category || 'Faculty Advisory',
    department: mentor.department || 'HITAM',
    affiliation: mentor.affiliation || 'HITAM Hyderabad',
    responsibility: mentor.responsibility || '',
    email: mentor.email || '',
    image: mentor.image || '',
    bio: mentor.bio || '',
  };

  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullMentor };
  } else {
    updated = [...list, fullMentor];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_mentors_registry', JSON.stringify(updated));
    logAdminAction('MENTOR_SAVE', fullMentor.name, `Saved governance member (${fullMentor.role})`);
    notifyStoreUpdate('mentors');
  }
  return updated;
}

export function deleteMentor(id: string): MentorMember[] {
  const list = getMentors();
  const target = list.find(m => m.id !== id);
  const updated = list.filter(m => m.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_mentors_registry', JSON.stringify(updated));
    logAdminAction('MENTOR_DELETE', target?.name || id, 'Removed member from governance board');
    notifyStoreUpdate('mentors');
  }
  return updated;
}

// -------------------------------------------------------------
// 4. EVENTS REGISTRY
// -------------------------------------------------------------
export function getEvents(): EventItem[] {
  if (typeof window === 'undefined') return FEATURED_EVENTS;
  try {
    const raw = localStorage.getItem('edc_events_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {}
  return FEATURED_EVENTS;
}

export function saveEvent(event: Partial<EventItem> & { title: string; slug: string }): EventItem[] {
  const list = getEvents();
  let updated: EventItem[];
  const id = event.id || event.slug;
  const existingIdx = list.findIndex(e => e.id === id || e.slug === event.slug);

  const fullEvent: EventItem = {
    id,
    title: event.title,
    slug: event.slug,
    tagline: event.tagline || '',
    category: event.category || 'Hackathon',
    description: event.description || '',
    about: event.about || event.description || '',
    banner_url: event.banner_url || '/images/events/ConceptFusion-headerbanner.png',
    poster_url: event.poster_url || '/images/events/ConceptFusion-Poster.jpeg',
    start_time: event.start_time || new Date().toISOString(),
    end_time: event.end_time || new Date().toISOString(),
    venue: event.venue || 'HITAM Green Campus',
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
    registration_deadline: event.registration_deadline || new Date().toISOString(),
    waitlist_enabled: event.waitlist_enabled ?? true,
    require_approval: event.require_approval ?? false,
    eligibility_criteria: event.eligibility_criteria || 'Open to all students.',
    rules: event.rules || 'Official EDC rules apply.',
    faqs: event.faqs || [],
    coordinators: event.coordinators || 'EDC HITAM Steering Committee',
    is_featured: event.is_featured ?? false,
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
    logAdminAction('EVENT_SAVE', fullEvent.title, `Updated event state (Registration Open: ${fullEvent.registration_open})`);
    notifyStoreUpdate('events');
  }
  return updated;
}

export function deleteEvent(id: string): EventItem[] {
  const list = getEvents();
  const target = list.find(e => e.id !== id);
  const updated = list.filter(e => e.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_events_registry', JSON.stringify(updated));
    logAdminAction('EVENT_DELETE', target?.title || id, 'Removed event from calendar');
    notifyStoreUpdate('events');
  }
  return updated;
}

// -------------------------------------------------------------
// 5. TALENT LEDGER / OPEN ROLES REGISTRY
// -------------------------------------------------------------
export function getRoles(): TalentRole[] {
  if (typeof window === 'undefined') return DEFAULT_ROLES;
  try {
    const raw = localStorage.getItem('edc_roles_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {}
  return DEFAULT_ROLES;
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
    founderLead: role.founderLead || 'Venture Founder Lead',
    stack: role.stack || ['Engineering', 'Design'],
    commitment: role.commitment || 'Part-Time / Campus Bay',
    compensation: role.compensation || 'Equity / Stipend',
  };

  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullRole };
  } else {
    updated = [fullRole, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_roles_registry', JSON.stringify(updated));
    logAdminAction('ROLE_SAVE', fullRole.title, `Posted open role for ${fullRole.startup}`);
    notifyStoreUpdate('roles');
  }
  return updated;
}

export function deleteRole(id: string): TalentRole[] {
  const list = getRoles();
  const target = list.find(r => r.id === id);
  const updated = list.filter(r => r.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_roles_registry', JSON.stringify(updated));
    logAdminAction('ROLE_DELETE', target?.title || id, 'Removed role posting from talent ledger');
    notifyStoreUpdate('roles');
  }
  return updated;
}

// -------------------------------------------------------------
// 6. USERS & RBAC ACCOUNT REGISTRY
// -------------------------------------------------------------
export function getUsers(): AdminUserAccount[] {
  if (typeof window === 'undefined') return DEFAULT_USERS;
  try {
    const raw = localStorage.getItem('edc_users_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {}
  return DEFAULT_USERS;
}

export function saveUser(user: Partial<AdminUserAccount> & { email: string; fullName: string }): AdminUserAccount[] {
  const list = getUsers();
  const id = user.id || `user-${Date.now()}`;
  const existingIdx = list.findIndex(u => u.id === id || u.email.toLowerCase() === user.email.toLowerCase());

  const fullUser: AdminUserAccount = {
    id,
    email: user.email.toLowerCase().trim(),
    fullName: user.fullName,
    role: user.role || 'student',
    college: user.college || 'HITAM Hyderabad',
    department: user.department || 'Engineering',
    status: user.status || 'Active',
    isHitamStudent: user.isHitamStudent ?? user.email.includes('hitam.org'),
    createdAt: user.createdAt || new Date().toISOString(),
    lastLogin: user.lastLogin || 'Recent',
  };

  let updated: AdminUserAccount[];
  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullUser };
  } else {
    updated = [fullUser, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_users_registry', JSON.stringify(updated));
    logAdminAction('USER_SAVE', fullUser.email, `Updated user credentials & assigned role: ${fullUser.role}`);
    notifyStoreUpdate('users');
  }
  return updated;
}

export function updateUserRole(userId: string, newRole: AdminUserAccount['role']): AdminUserAccount[] {
  const list = getUsers();
  const target = list.find(u => u.id === userId);
  const updated = list.map(u => u.id === userId ? { ...u, role: newRole } : u);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_users_registry', JSON.stringify(updated));
    logAdminAction('ROLE_ESCALATION', target?.email || userId, `Promoted role to: ${newRole}`);
    notifyStoreUpdate('users');
  }
  return updated;
}

export function toggleUserBan(userId: string): AdminUserAccount[] {
  const list = getUsers();
  const target = list.find(u => u.id === userId);
  const newStatus = target?.status === 'Active' ? 'Suspended' : 'Active';
  const updated = list.map(u => u.id === userId ? { ...u, status: newStatus as any } : u);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_users_registry', JSON.stringify(updated));
    logAdminAction('ACCOUNT_STATUS_CHANGE', target?.email || userId, `Set account status to: ${newStatus}`);
    notifyStoreUpdate('users');
  }
  return updated;
}

export function deleteUser(userId: string): AdminUserAccount[] {
  const list = getUsers();
  const target = list.find(u => u.id === userId);
  const updated = list.filter(u => u.id !== userId);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_users_registry', JSON.stringify(updated));
    logAdminAction('USER_DELETE', target?.email || userId, 'Permanently purged account profile');
    notifyStoreUpdate('users');
  }
  return updated;
}

// -------------------------------------------------------------
// 7. STUDENT PITCHES & VENTURE FOUNDRY INTAKE
// -------------------------------------------------------------
export function getPitches(): StudentPitch[] {
  if (typeof window === 'undefined') return DEFAULT_PITCHES;
  try {
    const raw = localStorage.getItem('edc_pitches_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    // Check if user submitted via pitch modal
    const studentLocal = JSON.parse(localStorage.getItem('edc_my_startups') || '[]');
    if (studentLocal.length > 0) {
      const mapped = studentLocal.map((p: any, idx: number) => ({
        id: p.id || `local-pitch-${idx}`,
        name: p.name || 'Submitted Concept',
        tagline: p.tagline || p.problem?.slice(0, 100) || '',
        problem: p.problem || '',
        solution: p.solution || '',
        sector: p.sector || 'DeepTech',
        stage: p.stage || 'Ideation',
        lead_email: p.lead_email || 'student@hitam.org',
        funding_requested: p.funding_requested || 100000,
        status: p.status || 'Under_Review',
        created_at: p.created_at || new Date().toISOString(),
      }));
      const merged = [...mapped, ...DEFAULT_PITCHES];
      localStorage.setItem('edc_pitches_registry', JSON.stringify(merged));
      return merged;
    }
  } catch (err) {}
  return DEFAULT_PITCHES;
}

export function savePitch(pitch: Partial<StudentPitch> & { name: string }): StudentPitch[] {
  const list = getPitches();
  const id = pitch.id || `pitch-${Date.now()}`;
  const existingIdx = list.findIndex(p => p.id === id);

  const fullPitch: StudentPitch = {
    id,
    name: pitch.name,
    tagline: pitch.tagline || '',
    problem: pitch.problem || '',
    solution: pitch.solution || '',
    sector: pitch.sector || 'DeepTech',
    stage: pitch.stage || 'Ideation',
    lead_email: pitch.lead_email || 'student@hitam.org',
    funding_requested: pitch.funding_requested || 100000,
    status: pitch.status || 'Under_Review',
    assigned_mentor: pitch.assigned_mentor,
    allocated_bay: pitch.allocated_bay,
    seed_grant_inr: pitch.seed_grant_inr,
    created_at: pitch.created_at || new Date().toISOString(),
  };

  let updated: StudentPitch[];
  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullPitch };
  } else {
    updated = [fullPitch, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_pitches_registry', JSON.stringify(updated));
    logAdminAction('PITCH_SAVE', fullPitch.name, `Updated student pitch proposal`);
    notifyStoreUpdate('pitches');
  }
  return updated;
}

export function updatePitchStatus(
  pitchId: string, 
  status: StudentPitch['status'], 
  options?: { mentor?: string; bay?: string; grantInr?: number }
): StudentPitch[] {
  const list = getPitches();
  const target = list.find(p => p.id === pitchId);
  const updated = list.map(p => {
    if (p.id === pitchId) {
      return {
        ...p,
        status,
        ...(options?.mentor && { assigned_mentor: options.mentor }),
        ...(options?.bay && { allocated_bay: options.bay }),
        ...(options?.grantInr !== undefined && { seed_grant_inr: options.grantInr }),
      };
    }
    return p;
  });

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_pitches_registry', JSON.stringify(updated));
    logAdminAction('PITCH_STATUS_UPDATE', target?.name || pitchId, `Status moved to: ${status}`);
    notifyStoreUpdate('pitches');
  }
  return updated;
}

export function graduatePitchToIncubatedStartup(pitchId: string): Startup[] {
  const pitches = getPitches();
  const pitch = pitches.find(p => p.id === pitchId);
  if (!pitch) return getStartups();

  // Create Startup
  const newStartup = saveStartup({
    id: `incubated-${pitch.id}`,
    name: pitch.name,
    tagline: pitch.tagline || pitch.problem.slice(0, 100),
    description: `${pitch.problem}\n\nSolution Architecture:\n${pitch.solution}`,
    sector: pitch.sector as any || 'DeepTech',
    stage: 'Early_Traction',
    founder_names: [pitch.lead_email.split('@')[0] + ' (HITAM Founder)'],
    funding_raised_inr: pitch.seed_grant_inr || pitch.funding_requested || 50000,
    incubation_cohort: 'Catalyst Cohort V (Graduated)',
    lab_allocated: pitch.allocated_bay || 'Green Campus Makerspace Bay 5',
    status: 'Published',
  });

  // Mark Pitch as Approved
  updatePitchStatus(pitchId, 'Approved_Incubation');
  logAdminAction('PITCH_GRADUATION', pitch.name, 'Graduated raw pitch into officially incubated venture on public directories');
  return newStartup;
}

// -------------------------------------------------------------
// 8. MAKERSPACE LAB BAYS
// -------------------------------------------------------------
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

export function updateMakerspaceBay(bayId: string, updates: Partial<MakerspaceBay>): MakerspaceBay[] {
  const list = getMakerspaceBays();
  const updated = list.map(b => b.id === bayId ? { ...b, ...updates } : b);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_makerspace_bays', JSON.stringify(updated));
    logAdminAction('BAY_ALLOCATION', bayId, `Updated bay equipment & venture allocation`);
    notifyStoreUpdate('bays');
  }
  return updated;
}

// -------------------------------------------------------------
// 9. SYSTEM CONTROLS & MASTER KILL SWITCHES
// -------------------------------------------------------------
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
    logAdminAction('SYSTEM_CONTROLS', 'Global Architecture', 'Toggled master platform switches');
    notifyStoreUpdate('system_controls');
  }
  return updated;
}

// -------------------------------------------------------------
// 10. GRANTS & CAPITAL PIPELINES (OPPORTUNITIES)
// -------------------------------------------------------------
export function getGrants(): OpportunityGrant[] {
  if (typeof window === 'undefined') return OPPORTUNITIES_LIST as any;
  try {
    const raw = localStorage.getItem('edc_grants_registry');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {}
  return OPPORTUNITIES_LIST as any;
}

export function saveGrant(grant: Partial<OpportunityGrant> & { title: string; organization: string }): OpportunityGrant[] {
  const list = getGrants();
  const id = grant.id || `grant-${Date.now()}`;
  const existingIdx = list.findIndex(g => g.id === id);

  const fullGrant: OpportunityGrant = {
    id,
    title: grant.title,
    organization: grant.organization,
    category: grant.category || 'Grant',
    deadline: grant.deadline || '2026-12-31',
    grant_or_prize: grant.grant_or_prize || '₹1,00,000 Grant',
    location: grant.location || 'Hyderabad, Telangana',
    link_url: grant.link_url || 'https://hitam.org',
    description: grant.description || 'Institutional innovation grant.',
    eligibility: grant.eligibility || 'Open to engineering students.',
  };

  let updated: OpportunityGrant[];
  if (existingIdx >= 0) {
    updated = [...list];
    updated[existingIdx] = { ...updated[existingIdx], ...fullGrant };
  } else {
    updated = [fullGrant, ...list];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_grants_registry', JSON.stringify(updated));
    logAdminAction('GRANT_SAVE', fullGrant.title, `Published capital pipeline grant: ${fullGrant.grant_or_prize}`);
    notifyStoreUpdate('grants');
  }
  return updated;
}

export function deleteGrant(id: string): OpportunityGrant[] {
  const list = getGrants();
  const target = list.find(g => g.id === id);
  const updated = list.filter(g => g.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_grants_registry', JSON.stringify(updated));
    logAdminAction('GRANT_DELETE', target?.title || id, 'Removed grant from opportunities directory');
    notifyStoreUpdate('grants');
  }
  return updated;
}

// -------------------------------------------------------------
// 11. AUDIT LOGS
// -------------------------------------------------------------
export function getAuditLogs(): AuditLogEntry[] {
  if (typeof window === 'undefined') return DEFAULT_AUDIT_LOGS;
  try {
    const raw = localStorage.getItem('edc_audit_logs');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {}
  return DEFAULT_AUDIT_LOGS;
}

export function logAdminAction(action: string, target: string, details: string) {
  if (typeof window === 'undefined') return;
  try {
    const list = getAuditLogs();
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      adminEmail: 'edc.hitam.website@hitam.org',
      action,
      target,
      details,
    };
    const updated = [entry, ...list].slice(0, 100); // keep last 100 events
    localStorage.setItem('edc_audit_logs', JSON.stringify(updated));
    notifyStoreUpdate('audit_logs');
  } catch (err) {}
}

// -------------------------------------------------------------
// 12. MANUAL ACCREDITATION / VIP PASS ISSUER
// -------------------------------------------------------------
export function issueAccreditedPass(params: {
  leadName: string;
  leadEmail: string;
  college: string;
  department: string;
  eventId: string;
  badgeType: 'VIP Delegate' | 'Keynote Speaker' | 'Jury Evaluator' | 'Student Builder';
  teamName?: string;
}) {
  if (typeof window === 'undefined') return null;
  const allRegs = JSON.parse(localStorage.getItem('edc_all_registrations') || '[]');
  const regCode = `HITAM-${params.badgeType.toUpperCase().replace(/\s+/g, '').slice(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`;
  
  const pass = {
    id: `manual-pass-${Date.now()}`,
    reg_code: regCode,
    event_id: params.eventId,
    lead: {
      name: params.leadName,
      email: params.leadEmail,
      phone: '+91 98480 00000',
      college: params.college,
      department: params.department,
    },
    team_name: params.teamName || null,
    reg_type: params.teamName ? 'team' : 'individual',
    status: 'Confirmed',
    attended: true,
    timestamp: new Date().toISOString(),
    badge_type: params.badgeType,
  };

  allRegs.unshift(pass);
  localStorage.setItem('edc_all_registrations', JSON.stringify(allRegs));
  logAdminAction('MANUAL_PASS_ISSUANCE', regCode, `Issued ${params.badgeType} accreditation for ${params.leadName}`);
  notifyStoreUpdate('registrations');
  return pass;
}

// -------------------------------------------------------------
// 13. MASTER FACTORY RESET TO INSTITUTIONAL BASELINE
// -------------------------------------------------------------
export function resetAllRegistriesToInstitutionalBaseline() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('edc_hero_config');
  localStorage.removeItem('edc_startups_registry');
  localStorage.removeItem('edc_mentors_registry');
  localStorage.removeItem('edc_events_registry');
  localStorage.removeItem('edc_roles_registry');
  localStorage.removeItem('edc_users_registry');
  localStorage.removeItem('edc_pitches_registry');
  localStorage.removeItem('edc_makerspace_bays');
  localStorage.removeItem('edc_system_controls');
  localStorage.removeItem('edc_grants_registry');
  logAdminAction('FACTORY_RESET', 'Entire Website System', 'Re-seeded all stores to institutional baseline');
  notifyStoreUpdate('all');
}
