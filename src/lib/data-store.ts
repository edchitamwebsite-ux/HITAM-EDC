import { EventItem, Startup, OpportunityItem } from '@/types';
import { FEATURED_EVENTS, INCUBATED_STARTUPS, TEAM_MEMBERS, INSTITUTIONAL_STATS } from '@/lib/data';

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
    notifyStoreUpdate('startups');
  }
  return updated;
}

export function deleteStartup(id: string): Startup[] {
  const list = getStartups();
  const updated = list.filter(s => s.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_startups_registry', JSON.stringify(updated));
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
    notifyStoreUpdate('mentors');
  }
  return updated;
}

export function deleteMentor(id: string): MentorMember[] {
  const list = getMentors();
  const updated = list.filter(m => m.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_mentors_registry', JSON.stringify(updated));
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
    notifyStoreUpdate('events');
  }
  return updated;
}

export function deleteEvent(id: string): EventItem[] {
  const list = getEvents();
  const updated = list.filter(e => e.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_events_registry', JSON.stringify(updated));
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
    notifyStoreUpdate('roles');
  }
  return updated;
}

export function deleteRole(id: string): TalentRole[] {
  const list = getRoles();
  const updated = list.filter(r => r.id !== id);
  if (typeof window !== 'undefined') {
    localStorage.setItem('edc_roles_registry', JSON.stringify(updated));
    notifyStoreUpdate('roles');
  }
  return updated;
}
