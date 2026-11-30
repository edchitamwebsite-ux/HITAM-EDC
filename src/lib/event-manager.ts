import { 
  EventItem, 
  EventTemplate, 
  EventLifecycleHistoryEntry, 
  EventLifecycleStatus, 
  EventRegState,
  EventCategory,
  EventSpeaker,
  EventAgendaItem,
  EventPrizeItem,
  EventSponsorItem,
  EventCustomQuestion,
  EventPopupConfig,
} from '@/types';
import { getEvents, saveEvent } from './data-store';
import { getSupabase } from './data-store';

const TEMPLATES_STORAGE_KEY = 'edc_event_templates';
const LIFECYCLE_LOGS_STORAGE_KEY = 'edc_event_lifecycle_logs';

// ==============================================================================
// 1. DEFAULT BASELINE TEMPLATES (8 EDITABLE EXAMPLES)
// ==============================================================================
export const INITIAL_EVENT_TEMPLATES: EventTemplate[] = [
  {
    id: 'tmpl-workshop',
    name: 'Hands-on Technical Workshop',
    description: 'Designed for intensive, code-along laboratory sessions with software/hardware prerequisites, milestone checkpoints, and mentor check-ins.',
    category: 'Workshop',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    version: 1,
    default_fields: {
      tagline: 'Practical Laboratory Immersion & Skill Mastery',
      venue: 'HITAM IoT Telemetry & Makerspace Labs',
      event_type: 'individual',
      min_team_size: 1,
      max_team_size: 1,
      max_registrations: 50,
      registration_fee_inr: 0,
      tags: ['Workshop', 'HandsOn', 'Lab', 'SkillBuilding'],
      about: 'A dedicated engineering workshop focused on tangible build outputs. Participants receive direct mentorship, codebase boilerplates, and guided lab exercises.',
      sections_order: ['about', 'agenda', 'speakers', 'rules', 'faqs'],
    },
    registration_settings: {
      reg_type: 'individual',
      require_roll_number: true,
      require_department: true,
      require_github: true,
      allow_waitlist: true,
    },
    custom_questions: [
      {
        id: 'q-workshop-os',
        label: 'Operating System & Hardware Setup',
        type: 'select',
        required: true,
        options: ['Linux (Ubuntu/Debian/Arch)', 'macOS (Apple Silicon/Intel)', 'Windows 11 with WSL2'],
        help_text: 'Ensure your laptop meets the minimum tooling requirements before attending.',
      },
      {
        id: 'q-workshop-exp',
        label: 'Prior Experience with Workshop Tech Stack',
        type: 'select',
        required: true,
        options: ['Beginner (Zero prior experience)', 'Intermediate (Built sample apps)', 'Advanced (Production/Shipped projects)'],
      },
    ],
    agenda: [
      { time: '09:30 AM', title: 'Environment Setup & Tooling Verification', description: 'Package installation, SDK keys, and test compilation.' },
      { time: '10:30 AM', title: 'Core Architectural Deep Dive', speaker: 'Lead Instructor', description: 'Fundamental models, schemas, and live prototype demonstration.' },
      { time: '01:00 PM', title: 'Networking & Lab Break', description: 'Makerspace floor exchange and peer alignment.' },
      { time: '02:00 PM', title: 'Sprint Building & Code Verification', description: 'Hands-on sprint. Build functional solution under mentor supervision.' },
      { time: '04:30 PM', title: 'Peer Showcase & Certificate Distribution', description: 'Demonstrate functional demo to instructors.' },
    ],
    speakers: [
      { id: 'spk-1', name: 'Lead Technical Fellow', role: 'Distinguished Architect', bio: 'Specialist in high-throughput systems and campus enterprise incubations.' },
    ],
    prizes: [],
    rules: [
      'Participants must bring their personal laptops with power adapters.',
      'Active attendance in all laboratory slots is mandatory for skill endorsement certificates.',
      'HITAM Maker Lab code of conduct and safety rules apply at all times.',
    ],
    faqs: [
      { question: 'Do I need prior experience?', answer: 'Basic programming fundamentals are recommended, but beginner-friendly instructions and starter templates will be provided.' },
      { question: 'Will certificates be provided?', answer: 'Yes, verified digital completion credentials are automatically generated upon mentor check-out.' },
    ],
    sponsors: [],
    popup_config: {
      enabled: false,
      banner_title: 'Limited Lab Workstations Available',
      badge_text: 'Workshop Alert',
      cta_label: 'Claim Lab Seat',
      cta_action: 'register',
    },
  },
  {
    id: 'tmpl-hackathon',
    name: 'Hackathon & Innovation Sprint (36-Hour)',
    description: 'Full sprint framework for multi-disciplinary hackathons with team registration, milestone evaluations, hardware lab allocations, and prize pools.',
    category: 'Hackathon',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    version: 1,
    default_fields: {
      tagline: '36-Hour Autonomous Hardware & Software Prototyping Marathon',
      venue: 'HITAM Central Innovation Hall & 24/7 Green Makerspaces',
      event_type: 'team',
      min_team_size: 2,
      max_team_size: 4,
      max_registrations: 80,
      registration_fee_inr: 0,
      tags: ['Hackathon', 'Innovation', 'Prototyping', 'PrizePool', 'VCSprint'],
      about: 'A multi-track sprint connecting engineering hackers, hardware designers, and business architects. Teams build prototypes from scratch, receive mentor reviews, and pitch directly to VC syndicate panels.',
      sections_order: ['about', 'agenda', 'speakers', 'prizes', 'rules', 'sponsors', 'faqs'],
    },
    registration_settings: {
      reg_type: 'team',
      min_team_size: 2,
      max_team_size: 4,
      require_roll_number: true,
      require_department: true,
      require_github: true,
      require_pitch_summary: true,
      allow_waitlist: true,
    },
    custom_questions: [
      {
        id: 'q-hack-track',
        label: 'Selected Innovation Track',
        type: 'select',
        required: true,
        options: ['AI/ML & Edge Computing', 'CleanTech & Energy Systems', 'AgriTech & Hardware Automation', 'Biomedical Devices & Telemetry'],
        help_text: 'Choose the core problem sector your team plans to prototype during the hackathon.',
      },
      {
        id: 'q-hack-hw',
        label: 'Hardware & Sensor Lab Requirements',
        type: 'text',
        required: false,
        help_text: 'List microcontrollers, 3D printing, or oscilloscopes needed from makerspace inventory.',
      },
    ],
    agenda: [
      { time: 'Day 1 · 09:00 AM', title: 'Check-In & Team Badge Issuance', description: 'Physical security check and workstation allotment.' },
      { time: 'Day 1 · 11:00 AM', title: 'Hacking Commences: Architectural Sprint', description: 'Repositories initialised and base schematics locked.' },
      { time: 'Day 1 · 06:00 PM', title: 'Milestone Review 1: Concept Validation', speaker: 'Faculty & Industry Mentors', description: '5-minute mentor table critique on feasibility.' },
      { time: 'Day 2 · 02:00 AM', title: 'Midnight Debugging & Rapid Prototyping', description: 'Late-night hardware fabrication support.' },
      { time: 'Day 2 · 11:00 AM', title: 'Milestone Review 2: Working PoC Demo', speaker: 'Technical Jury', description: 'Functional code or hardware breadboard inspection.' },
      { time: 'Day 2 · 05:00 PM', title: 'Grand Finale Pitches & VC Syndication', speaker: 'Venture Capital Panel', description: 'Top 10 teams present on the main auditorium stage.' },
    ],
    speakers: [
      { id: 'spk-hack-1', name: 'Distinguished Industry Jury (To Be Announced)', role: 'Grand Jury Lead', bio: 'Industry jury panel details will be published ahead of the event.' },
      { id: 'spk-hack-2', name: 'Distinguished Technical Mentor (To Be Announced)', role: 'Technical Evaluator', bio: 'Technical evaluation mentors will be published ahead of the event.' },
    ],
    prizes: [
      { rank: '1st Place · Champion', amount: '₹1,50,000', description: 'Cash prize + Non-dilutive HITAM Catalyst incubation grant + Prototype acceleration credits.' },
      { rank: '2nd Place · Runner-Up', amount: '₹75,000', description: 'Cash prize + Makerspace 6-month priority lab pass + Cloud credits.' },
      { rank: '3rd Place · Innovation Award', amount: '₹25,000', description: 'Cash prize + Prototype fabrication budget.' },
    ],
    rules: [
      'All code, schematics, and design assets must be created during the event.',
      'Teams must consist of 2 to 4 registered undergraduate or postgraduate students.',
      'Plagiarism or submission of pre-built proprietary products leads to instant disqualification.',
      'Hardware prototypes must pass lab safety inspections before public power-on.',
    ],
    faqs: [
      { question: 'Is overnight stay permitted at the venue?', answer: 'Yes, 24/7 access to secured campus innovation wings, resting lounges, and meals is arranged for verified participants.' },
      { question: 'Can cross-college teams participate?', answer: 'Yes, teams can include members from different educational institutions.' },
    ],
    sponsors: [
      { name: 'HITAM Catalyst Incubation Cell', tier: 'Ecosystem Partner' },
      { name: 'Telangana State Innovation Cell', tier: 'Government Patron' },
    ],
    popup_config: {
      enabled: true,
      banner_title: 'Hackathon Registrations Open',
      badge_text: 'Flagship Sprint',
      cta_label: 'Register Team Now',
      cta_action: 'register',
    },
  },
  {
    id: 'tmpl-seminar',
    name: 'Academic & Industry Seminar',
    description: 'Single-session thought leadership or academic symposium with distinguished keynote speaker, panel discussion, and moderated audience Q&A.',
    category: 'Seminar',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    version: 1,
    default_fields: {
      tagline: 'High-Impact Perspectives on Technology & Venture Building',
      venue: 'HITAM Central Auditorium',
      event_type: 'individual',
      min_team_size: 1,
      max_team_size: 1,
      max_registrations: 250,
      registration_fee_inr: 0,
      tags: ['Seminar', 'Keynote', 'Industry', 'Academics'],
      about: 'An executive seminar gathering campus innovators and industry leaders to discuss emerging industry paradigms, research commercialisation, and market inflections.',
      sections_order: ['about', 'speakers', 'agenda', 'faqs'],
    },
    registration_settings: {
      reg_type: 'individual',
      require_roll_number: true,
      require_department: true,
      allow_waitlist: true,
    },
    custom_questions: [
      {
        id: 'q-sem-question',
        label: 'What specific question would you like addressed by the keynote speakers?',
        type: 'textarea',
        required: false,
      },
    ],
    agenda: [
      { time: '02:00 PM', title: 'Welcome Address & Institutional Overview', description: 'Opening remarks by EDC Faculty Dean.' },
      { time: '02:20 PM', title: 'Distinguished Keynote Address', speaker: 'Keynote Speaker', description: 'Strategic industry roadmap and transformation opportunities.' },
      { time: '03:30 PM', title: 'Fireside Panel Discussion', description: 'Cross-disciplinary panel on university-to-market translation.' },
      { time: '04:15 PM', title: 'Audience Q&A & Floor Exchange', description: 'Interactive questions from student innovators.' },
    ],
    speakers: [
      { id: 'spk-sem-1', name: 'Distinguished Guest Speaker', role: 'Managing Director', bio: 'Leader in semiconductor systems and enterprise scaling.' },
    ],
    prizes: [],
    rules: [
      'Attendees are requested to be seated 15 minutes prior to the keynote.',
      'Professional decorum and active engagement during Q&A are appreciated.',
    ],
    faqs: [
      { question: 'Is prior registration mandatory?', answer: 'Yes, entry passes are scanned at the auditorium lobby for capacity regulation.' },
    ],
    sponsors: [],
    popup_config: { enabled: false },
  },
  {
    id: 'tmpl-webinar',
    name: 'Virtual Webinar & Live Masterclass',
    description: 'Digital live-stream masterclass with video conference meeting link, interactive chat rules, calendar invite integration, and automated recording distribution.',
    category: 'Webinar',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    version: 1,
    default_fields: {
      tagline: 'Interactive Virtual Masterclass & Global Mentor Session',
      venue: 'Virtual Classroom (Google Meet / Zoom Broadcast)',
      event_type: 'individual',
      min_team_size: 1,
      max_team_size: 1,
      max_registrations: 500,
      registration_fee_inr: 0,
      tags: ['Webinar', 'Virtual', 'Masterclass', 'Global'],
      about: 'A live interactive masterclass accessible anywhere. Learn directly from national and international practitioners with screen shares, code walkthroughs, and open chat discussions.',
      sections_order: ['about', 'speakers', 'agenda', 'rules', 'faqs'],
    },
    registration_settings: {
      reg_type: 'individual',
      require_roll_number: true,
      require_department: false,
      allow_waitlist: false,
    },
    custom_questions: [
      {
        id: 'q-web-source',
        label: 'How did you hear about this session?',
        type: 'select',
        required: false,
        options: ['Campus WhatsApp Group', 'Instagram / LinkedIn', 'Faculty Announcement', 'EDC Website'],
      },
    ],
    agenda: [
      { time: '06:00 PM', title: 'Virtual Room Opens & Sound Check', description: 'Join 5 minutes before scheduled start.' },
      { time: '06:05 PM', title: 'Interactive Masterclass Presentation', speaker: 'Guest Mentor', description: 'Screen share, case study breakdown, and industry frameworks.' },
      { time: '07:00 PM', title: 'Live Chat Q&A & Resource Sharing', description: 'Speaker answers questions submitted via the webinar chat console.' },
    ],
    speakers: [
      { id: 'spk-web-1', name: 'Global Tech Lead', role: 'Staff Software Engineer', bio: 'Specialist in distributed microservices and cloud scalability.' },
    ],
    prizes: [],
    rules: [
      'Microphones should remain muted during the main presentation.',
      'Submit questions via the moderated Q&A panel.',
      'Webinar link will be sent to registered email addresses 1 hour before the session.',
    ],
    faqs: [
      { question: 'Will the session recording be shared?', answer: 'Yes, verified registrants receive access to the full recording and slide deck within 24 hours.' },
    ],
    sponsors: [],
    popup_config: { enabled: false },
  },
  {
    id: 'tmpl-bootcamp',
    name: 'Multi-Day Intensive Bootcamp',
    description: 'Rigorous multi-day accelerator curriculum with daily syllabi, mandatory milestone checkpoints, practical assignments, and formal graduation credentials.',
    category: 'Bootcamp',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    version: 1,
    default_fields: {
      tagline: 'Cohort-Based Engineering Acceleration & Venture Building',
      venue: 'HITAM Autonomous Incubation Foundry',
      event_type: 'individual',
      min_team_size: 1,
      max_team_size: 1,
      max_registrations: 40,
      registration_fee_inr: 0,
      tags: ['Bootcamp', 'Cohort', 'DeepDive', 'Certification'],
      about: 'A selective, cohort-based immersive experience designed to take student builders from zero to a deployed MVP. Covers architecture, customer discovery, prototyping, and pitch mechanics.',
      sections_order: ['about', 'agenda', 'speakers', 'rules', 'faqs'],
    },
    registration_settings: {
      reg_type: 'individual',
      require_roll_number: true,
      require_department: true,
      require_github: true,
      require_pitch_summary: true,
      allow_waitlist: true,
    },
    custom_questions: [
      {
        id: 'q-boot-commitment',
        label: 'Can you commit to all 5 days of scheduled lab sessions?',
        type: 'select',
        required: true,
        options: ['Yes, 100% full attendance guaranteed', 'No, partial attendance only'],
        help_text: 'Admission is strictly reserved for builders committed to full program completion.',
      },
      {
        id: 'q-boot-idea',
        label: 'Brief summary of the concept you plan to build during this bootcamp',
        type: 'textarea',
        required: true,
      },
    ],
    agenda: [
      { time: 'Day 1', title: 'Problem Discovery & Market Architecture', description: 'Deconstruct real industrial bottlenecks.' },
      { time: 'Day 2', title: 'Prototyping & System Schematics', description: 'Build rapid functional PoC.' },
      { time: 'Day 3', title: 'Backend & Telemetry Integration', description: 'Connect database, cloud API, and hardware telemetry.' },
      { time: 'Day 4', title: 'Business Model & Unit Economics', description: 'Customer acquisition cost, margins, and grant strategy.' },
      { time: 'Day 5', title: 'Demo Day & Investor Jury Review', description: 'Live demonstration to institutional partners and alumni angels.' },
    ],
    speakers: [
      { id: 'spk-boot-1', name: 'Foundry Director', role: 'Chief Mentor', bio: 'Oversees campus venture pipeline and IP commercialisation.' },
    ],
    prizes: [
      { rank: 'Top Cohort Founder', amount: '₹50,000', description: 'Seed grant for patent filing and corporate incorporation.' },
    ],
    rules: [
      'Minimum 90% attendance across all 5 days is compulsory.',
      'Daily lab deliverables must be submitted by 08:00 PM each evening.',
    ],
    faqs: [
      { question: 'Is this bootcamp open to all years?', answer: 'Yes, 1st to 4th year undergraduate engineering students with a strong drive to build are eligible.' },
    ],
    sponsors: [],
    popup_config: { enabled: false },
  },
  {
    id: 'tmpl-competition',
    name: 'Pitch Competition & Idea Challenge',
    description: 'Competitive pitch showdown with evaluation rubrics, multi-tier prize pools, formal jury panels, and follow-on seed incubation opportunities.',
    category: 'Competition',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    version: 1,
    default_fields: {
      tagline: 'Campus Venture Pitch Battle & Capital Allocation',
      venue: 'HITAM Executive Boardroom & Auditorium',
      event_type: 'team',
      min_team_size: 1,
      max_team_size: 3,
      max_registrations: 60,
      registration_fee_inr: 0,
      tags: ['Competition', 'Pitch', 'SeedGrant', 'Investors'],
      about: 'A high-intensity pitch challenge where student founders present their early-stage ventures to an external jury of angel investors, venture partners, and corporate innovators.',
      sections_order: ['about', 'prizes', 'agenda', 'speakers', 'rules', 'faqs'],
    },
    registration_settings: {
      reg_type: 'team',
      min_team_size: 1,
      max_team_size: 3,
      require_roll_number: true,
      require_pitch_summary: true,
      allow_waitlist: true,
    },
    custom_questions: [
      {
        id: 'q-pitch-stage',
        label: 'Current Venture Stage',
        type: 'select',
        required: true,
        options: ['Ideation & Concept Note', 'Lab Prototype / PoC Ready', 'Field Tested / Early Pilots', 'Revenue Generating'],
      },
      {
        id: 'q-pitch-deck',
        label: 'Pitch Deck URL (Google Drive / DocSend / Notion)',
        type: 'text',
        required: true,
        help_text: 'Ensure sharing permissions are set to Anyone with the link can view.',
      },
    ],
    agenda: [
      { time: '10:00 AM', title: 'Pitch Deck Screening & Briefing', description: 'Review of evaluation criteria and timing controls.' },
      { time: '11:00 AM', title: 'Round 1: 3-Minute Elevator Pitches', description: 'All shortlisted teams present high-level thesis.' },
      { time: '02:00 PM', title: 'Finalist Showdown: 7-Minute Deep Dives + Q&A', description: 'Top 6 finalists present complete business and technical models.' },
      { time: '04:30 PM', title: 'Jury Deliberation & Prize Announcement', description: 'Final award distribution and incubator onboarding.' },
    ],
    speakers: [
      { id: 'spk-comp-1', name: 'Angel Syndicate Partner', role: 'Jury President', bio: 'Early investor in 20+ frontier tech startups.' },
    ],
    prizes: [
      { rank: 'Grand Winner', amount: '₹1,00,000', description: 'Direct induction into HITAM Catalyst Incubation + Prototype acceleration grant.' },
      { rank: '1st Runner-Up', amount: '₹50,000', description: 'Seed grant + Legal incorporation voucher.' },
    ],
    rules: [
      'Pitches are strictly capped at 7 minutes followed by 5 minutes of jury Q&A.',
      'Teams must demonstrate original student-developed IP.',
    ],
    faqs: [
      { question: 'Do I need a working prototype to apply?', answer: 'Prototypes are strongly favored, but exceptional concepts with validated customer evidence are also considered.' },
    ],
    sponsors: [],
    popup_config: { enabled: false },
  },
  {
    id: 'tmpl-guest-lecture',
    name: 'Distinguished Guest Lecture',
    description: 'Focused executive lecture from a prominent entrepreneur, academic, or policymaker with fireside conversation and student networking.',
    category: 'Guest_Lecture',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    version: 1,
    default_fields: {
      tagline: 'Fireside Wisdom from Pioneering Founders & Technologists',
      venue: 'HITAM Audio-Visual Seminar Hall',
      event_type: 'individual',
      min_team_size: 1,
      max_team_size: 1,
      max_registrations: 150,
      registration_fee_inr: 0,
      tags: ['GuestLecture', 'FounderTalk', 'Inspiration', 'Leadership'],
      about: 'A close-knit session with a notable visionary sharing real battle scars from scaling companies, raising capital, navigating regulation, and pioneering technology.',
      sections_order: ['about', 'speakers', 'agenda', 'faqs'],
    },
    registration_settings: {
      reg_type: 'individual',
      require_roll_number: true,
      require_department: true,
      allow_waitlist: true,
    },
    custom_questions: [
      {
        id: 'q-guest-interest',
        label: 'Why are you interested in attending this specific founder talk?',
        type: 'textarea',
        required: false,
      },
    ],
    agenda: [
      { time: '11:00 AM', title: 'Welcome & Speaker Introduction', description: 'Institutional introduction by EDC Student President.' },
      { time: '11:15 AM', title: 'Founder Keynote & Journey Walkthrough', speaker: 'Visiting Founder', description: 'Lessons from 0 to 1, building early product, and overcoming near-death moments.' },
      { time: '12:15 PM', title: 'Moderated Fireside Chat & Student Q&A', description: 'Unfiltered questions from the student audience.' },
    ],
    speakers: [
      { id: 'spk-guest-1', name: 'Series-B Unicorn Founder', role: 'Keynote Speaker', bio: 'Founder & CEO of deeptech robotics startup.' },
    ],
    prizes: [],
    rules: [
      'Doors close promptly at 11:00 AM to ensure uninterrupted recording.',
    ],
    faqs: [
      { question: 'Will there be 1-on-1 interaction time?', answer: 'Yes, an informal 20-minute open networking mixer follows the formal address.' },
    ],
    sponsors: [],
    popup_config: { enabled: false },
  },
  {
    id: 'tmpl-networking',
    name: 'Networking Mixer & Ecosystem Meetup',
    description: 'Informal yet structured networking event connecting student innovators, faculty mentors, alumni founders, and industry ecosystem partners.',
    category: 'Networking',
    is_archived: false,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    version: 1,
    default_fields: {
      tagline: 'Bridging Campus Innovators, Mentors, and Ecosystem Leaders',
      venue: 'HITAM Green Courtyard & Open Makerspace Lawn',
      event_type: 'individual',
      min_team_size: 1,
      max_team_size: 1,
      max_registrations: 100,
      registration_fee_inr: 0,
      tags: ['Networking', 'Mixer', 'Community', 'Ecosystem'],
      about: 'An open-air collaborative gathering designed to foster cross-disciplinary team formation, co-founder discovery, and informal mentorship over coffee.',
      sections_order: ['about', 'agenda', 'rules', 'faqs'],
    },
    registration_settings: {
      reg_type: 'individual',
      require_roll_number: true,
      require_department: true,
      require_linkedin: true,
      allow_waitlist: false,
    },
    custom_questions: [
      {
        id: 'q-net-seeking',
        label: 'What are you primarily looking for at this mixer?',
        type: 'select',
        required: true,
        options: ['Looking for a Technical Co-Founder', 'Looking for a Business / Operations Lead', 'Seeking Industry Mentorship', 'Exploring Early Startup Projects'],
      },
    ],
    agenda: [
      { time: '04:30 PM', title: 'Registration & Icebreaker Pairing', description: 'Receive color-coded builder badges.' },
      { time: '05:00 PM', title: '60-Second Speed Pitches (Open Mic)', description: 'Founders pitch what they are building and roles they are hiring for.' },
      { time: '05:45 PM', title: 'Breakout Pods & Informal Discussion', description: 'Dedicated pods for Hardware, AI/Software, ClimateTech, and Funding.' },
      { time: '07:00 PM', title: 'High-Tea & Informal Mixer', description: 'Open networking on the lawn.' },
    ],
    speakers: [],
    prizes: [],
    rules: [
      'Bring your student ID badge and digital portfolio/LinkedIn QR.',
      'Active participation in speed pitches and pod discussions is encouraged.',
    ],
    faqs: [
      { question: 'Can I come if I do not have a startup idea yet?', answer: 'Absolutely! Many attendees join to find existing teams looking for developers, designers, or marketers.' },
    ],
    sponsors: [],
    popup_config: { enabled: false },
  },
];

// ==============================================================================
// 2. TEMPLATE STORAGE & CRUD OPERATIONS
// ==============================================================================

export function getEventTemplates(): EventTemplate[] {
  if (typeof window === 'undefined') return INITIAL_EVENT_TEMPLATES;
  try {
    const raw = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading event templates from localStorage:', err);
  }
  // Initialize with baseline templates if empty
  try {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(INITIAL_EVENT_TEMPLATES));
  } catch {}
  return INITIAL_EVENT_TEMPLATES;
}

export function saveEventTemplate(template: EventTemplate): EventTemplate {
  const current = getEventTemplates();
  const existingIdx = current.findIndex(t => t.id === template.id);
  let updatedList: EventTemplate[];
  const now = new Date().toISOString();

  if (existingIdx >= 0) {
    const updatedTemplate = { 
      ...current[existingIdx], 
      ...template, 
      updated_at: now,
      version: (current[existingIdx].version || 1) + 1 
    };
    updatedList = [...current];
    updatedList[existingIdx] = updatedTemplate;
  } else {
    const newTemplate: EventTemplate = {
      ...template,
      id: template.id || `tmpl-${Date.now()}`,
      created_at: now,
      updated_at: now,
      version: 1,
      is_archived: false,
    };
    updatedList = [newTemplate, ...current];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(updatedList));
    window.dispatchEvent(new CustomEvent('edc_store_updated', { detail: { entity: 'event_templates', timestamp: Date.now() } }));
    
    // Background async persist to Supabase if available
    const supabase = getSupabase();
    if (supabase) {
      Promise.resolve(supabase.from('event_templates').upsert({
        id: template.id,
        name: template.name,
        description: template.description,
        category: template.category,
        is_archived: template.is_archived ?? false,
        version: template.version ?? 1,
        structure: template,
        updated_at: now,
      })).then((res: any) => {
        if (res && res.error) console.warn('Supabase event_templates upsert warning:', res.error.message);
      }).catch((e: any) => console.warn('Supabase template save exception:', e));
    }
  }

  return template;
}

export function duplicateEventTemplate(templateId: string): EventTemplate | null {
  const templates = getEventTemplates();
  const source = templates.find(t => t.id === templateId);
  if (!source) return null;

  const duplicated: EventTemplate = {
    ...JSON.parse(JSON.stringify(source)),
    id: `tmpl-${Date.now()}`,
    name: `${source.name} (Copy)`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    version: 1,
    is_archived: false,
  };

  saveEventTemplate(duplicated);
  return duplicated;
}

export function archiveEventTemplate(templateId: string): boolean {
  const templates = getEventTemplates();
  const target = templates.find(t => t.id === templateId);
  if (!target) return false;
  target.is_archived = !target.is_archived;
  saveEventTemplate(target);
  return true;
}

export function deleteEventTemplate(templateId: string): boolean {
  const templates = getEventTemplates();
  const filtered = templates.filter(t => t.id !== templateId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent('edc_store_updated', { detail: { entity: 'event_templates', timestamp: Date.now() } }));
    
    const supabase = getSupabase();
    if (supabase) {
      Promise.resolve(supabase.from('event_templates').delete().eq('id', templateId)).catch(() => {});
    }
  }
  return true;
}

export function createTemplateFromEvent(
  event: EventItem, 
  templateName: string, 
  description: string, 
  category?: EventCategory
): EventTemplate {
  const newTemplate: EventTemplate = {
    id: `tmpl-${Date.now()}`,
    name: templateName,
    description: description || `Reusable template derived from event: ${event.title}`,
    category: category || (event.category as EventCategory) || 'Workshop',
    is_archived: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    version: 1,
    default_fields: {
      tagline: event.tagline || '',
      venue: event.venue || '',
      event_type: event.event_type || 'individual',
      min_team_size: event.min_team_size || 1,
      max_team_size: event.max_team_size || 1,
      max_registrations: event.max_registrations || 100,
      registration_fee_inr: event.registration_fee_inr || 0,
      tags: event.tags || [],
      about: event.about || event.description || '',
      sections_order: event.sections_order || ['about', 'agenda', 'speakers', 'prizes', 'rules', 'faqs'],
    },
    registration_settings: {
      reg_type: event.event_type || 'individual',
      min_team_size: event.min_team_size,
      max_team_size: event.max_team_size,
    },
    custom_questions: event.custom_questions || [],
    agenda: event.agenda || [],
    speakers: event.speakers || [],
    prizes: event.prizes || [],
    rules: Array.isArray(event.rules) ? event.rules : (event.rules ? [event.rules] : []),
    faqs: event.faqs || [],
    sponsors: event.sponsors || [],
    popup_config: event.popup_config || { enabled: false },
  };

  saveEventTemplate(newTemplate);
  return newTemplate;
}

/**
 * Creates a completely fresh, decoupled EventItem initialized with the template's structure.
 * Modifying the template later will NEVER impact this event record.
 */
export function createEventFromTemplate(
  template: EventTemplate, 
  overrides?: Partial<EventItem>
): Partial<EventItem> {
  const defaults = template.default_fields || {};
  return {
    category: template.category,
    tagline: defaults.tagline || '',
    venue: defaults.venue || 'HITAM Green Campus',
    event_type: defaults.event_type || 'individual',
    min_team_size: defaults.min_team_size || 1,
    max_team_size: defaults.max_team_size || 1,
    max_registrations: defaults.max_registrations || 100,
    registration_fee_inr: defaults.registration_fee_inr || 0,
    tags: defaults.tags ? [...defaults.tags] : [],
    about: defaults.about || '',
    sections_order: defaults.sections_order ? [...defaults.sections_order] : ['about', 'agenda', 'speakers', 'prizes', 'rules', 'faqs'],
    agenda: template.agenda ? JSON.parse(JSON.stringify(template.agenda)) : [],
    speakers: template.speakers ? JSON.parse(JSON.stringify(template.speakers)) : [],
    prizes: template.prizes ? JSON.parse(JSON.stringify(template.prizes)) : [],
    rules: template.rules ? [...template.rules] : [],
    faqs: template.faqs ? JSON.parse(JSON.stringify(template.faqs)) : [],
    sponsors: template.sponsors ? JSON.parse(JSON.stringify(template.sponsors)) : [],
    custom_questions: template.custom_questions ? JSON.parse(JSON.stringify(template.custom_questions)) : [],
    popup_config: template.popup_config ? JSON.parse(JSON.stringify(template.popup_config)) : { enabled: false },
    publication_status: 'Draft',
    status: 'Draft',
    is_manual_override: false,
    ...overrides,
  };
}

// ==============================================================================
// 3. AUTOMATED EVENT LIFECYCLE ENGINE
// Pure calculation function for deterministic client/server evaluation
// ==============================================================================

export interface LifecycleComputationResult {
  lifecycle_status: EventLifecycleStatus;
  registration_status: EventRegState;
  is_active: boolean;
  can_register: boolean;
  time_remaining_label?: string;
  badge_color_class: string;
}

export function computeEventLifecycle(
  event: Partial<EventItem>, 
  now: Date = new Date()
): LifecycleComputationResult {
  // 1. Guard against Draft, Archived or Cancelled states
  if (event.publication_status === 'Draft') {
    return {
      lifecycle_status: 'Draft',
      registration_status: 'Closed',
      is_active: false,
      can_register: false,
      badge_color_class: 'bg-slate-100 text-slate-600 border-slate-300',
    };
  }

  if (event.publication_status === 'Archived' || event.lifecycle_status === 'Archived') {
    return {
      lifecycle_status: 'Archived',
      registration_status: 'Closed',
      is_active: false,
      can_register: false,
      badge_color_class: 'bg-zinc-100 text-zinc-500 border-zinc-300',
    };
  }

  // If explicitly cancelled, it remains Cancelled
  if (event.lifecycle_status === 'Cancelled' || event.status === 'Cancelled') {
    return {
      lifecycle_status: 'Cancelled',
      registration_status: 'Closed',
      is_active: false,
      can_register: false,
      badge_color_class: 'bg-rose-50 text-rose-700 border-rose-300',
    };
  }

  // 2. Check for active manual administrative override
  let effectiveLifecycle: EventLifecycleStatus = 'Upcoming';
  if (event.is_manual_override && event.manual_override_status) {
    effectiveLifecycle = event.manual_override_status;
  } else {
    // 3. Automated Time-Based State Machine
    const nowMs = now.getTime();
    const startMs = event.start_time ? new Date(event.start_time).getTime() : NaN;
    const endMs = event.end_time ? new Date(event.end_time).getTime() : NaN;

    if (!isNaN(endMs) && nowMs > endMs) {
      effectiveLifecycle = 'Completed';
    } else if (!isNaN(startMs) && !isNaN(endMs) && nowMs >= startMs && nowMs <= endMs) {
      effectiveLifecycle = 'Ongoing';
    } else {
      effectiveLifecycle = 'Upcoming';
    }
  }

  // 4. Registration Availability State Machine
  let effectiveRegistration: EventRegState = 'Open';
  const maxRegs = event.max_registrations ?? 100;
  const currentRegs = event.current_registrations ?? 0;
  const regDeadlineMs = event.registration_deadline ? new Date(event.registration_deadline).getTime() : NaN;
  const startMs = event.start_time ? new Date(event.start_time).getTime() : NaN;

  if (event.registration_status === 'Paused') {
    effectiveRegistration = 'Paused';
  } else if (effectiveLifecycle === 'Completed' || effectiveLifecycle === 'Cancelled' || effectiveLifecycle === 'Archived') {
    effectiveRegistration = 'Closed';
  } else if (maxRegs > 0 && currentRegs >= maxRegs) {
    effectiveRegistration = 'Capacity_Full';
  } else if (!isNaN(regDeadlineMs) && now.getTime() > regDeadlineMs) {
    effectiveRegistration = 'Closed';
  } else if (!isNaN(startMs) && now.getTime() >= startMs) {
    effectiveRegistration = 'Closed';
  } else {
    effectiveRegistration = 'Open';
  }

  const canRegister = effectiveRegistration === 'Open' && (effectiveLifecycle === 'Upcoming' || effectiveLifecycle === 'Registration_Open');
  const isActive = effectiveLifecycle === 'Ongoing' || canRegister;

  // Badge stylings
  let badge_color_class = 'bg-blue-50 text-blue-700 border-blue-200';
  if (effectiveLifecycle === 'Ongoing') {
    badge_color_class = 'bg-emerald-50 text-emerald-700 border-emerald-300 animate-pulse';
  } else if (effectiveLifecycle === 'Completed') {
    badge_color_class = 'bg-slate-100 text-slate-600 border-slate-300';
  } else if (effectiveLifecycle === 'Cancelled') {
    badge_color_class = 'bg-rose-50 text-rose-700 border-rose-300';
  } else if (effectiveRegistration === 'Capacity_Full') {
    badge_color_class = 'bg-amber-50 text-amber-700 border-amber-300';
  }

  return {
    lifecycle_status: effectiveLifecycle,
    registration_status: effectiveRegistration,
    is_active: isActive,
    can_register: canRegister,
    badge_color_class,
  };
}

// ==============================================================================
// 4. MANUAL OVERRIDES & AUDIT TRAIL
// ==============================================================================

export function getEventLifecycleLogs(eventId?: string): EventLifecycleHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LIFECYCLE_LOGS_STORAGE_KEY);
    if (raw) {
      const logs: EventLifecycleHistoryEntry[] = JSON.parse(raw);
      if (eventId) {
        return logs.filter(l => l.event_id === eventId);
      }
      return logs;
    }
  } catch (err) {}
  return [];
}

export function logEventLifecycleTransition(entry: Omit<EventLifecycleHistoryEntry, 'id' | 'timestamp'>): void {
  const currentLogs = getEventLifecycleLogs();
  const newEntry: EventLifecycleHistoryEntry = {
    ...entry,
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
  };

  const updatedLogs = [newEntry, ...currentLogs];
  if (typeof window !== 'undefined') {
    localStorage.setItem(LIFECYCLE_LOGS_STORAGE_KEY, JSON.stringify(updatedLogs));
    
    // Background persist to Supabase if available
    const supabase = getSupabase();
    if (supabase) {
      Promise.resolve(supabase.from('event_lifecycle_logs').insert({
        event_id: entry.event_id,
        previous_status: entry.previous_status,
        new_status: entry.new_status,
        trigger_type: entry.trigger_type,
        reason: entry.reason,
        admin_email: entry.admin_email,
        created_at: newEntry.timestamp,
      })).then((res: any) => {
        if (res && res.error) console.warn('Supabase event_lifecycle_logs warning:', res.error.message);
      }).catch(() => {});
    }
  }
}

export function applyManualStatusOverride(
  eventId: string,
  newStatus: EventLifecycleStatus,
  reason: string,
  adminEmail: string = 'admin@hitam.org'
): boolean {
  const events = getEvents();
  const event = events.find(e => e.id === eventId);
  if (!event) return false;

  const previousStatus = event.lifecycle_status || event.status || 'Upcoming';
  const now = new Date().toISOString();

  const updatedEvent: EventItem = {
    ...event,
    lifecycle_status: newStatus,
    status: (newStatus === 'Cancelled' ? 'Cancelled' : newStatus === 'Ongoing' ? 'Live_Ongoing' : newStatus === 'Completed' ? 'Completed' : 'Published') as any,
    is_manual_override: true,
    manual_override_status: newStatus,
    manual_override_reason: reason,
    manual_override_at: now,
    manual_override_by: adminEmail,
  };

  saveEvent(updatedEvent);

  logEventLifecycleTransition({
    event_id: eventId,
    previous_status: previousStatus,
    new_status: newStatus,
    trigger_type: 'manual_override',
    reason,
    admin_email: adminEmail,
  });

  return true;
}

export function resumeAutomaticLifecycle(
  eventId: string,
  adminEmail: string = 'admin@hitam.org'
): boolean {
  const events = getEvents();
  const event = events.find(e => e.id === eventId);
  if (!event) return false;

  const previousStatus = event.lifecycle_status || 'Upcoming';
  const computed = computeEventLifecycle({ ...event, is_manual_override: false }, new Date());

  const updatedEvent: EventItem = {
    ...event,
    is_manual_override: false,
    manual_override_status: undefined,
    manual_override_reason: undefined,
    manual_override_at: undefined,
    manual_override_by: undefined,
    lifecycle_status: computed.lifecycle_status,
    registration_status: computed.registration_status,
  };

  saveEvent(updatedEvent);

  logEventLifecycleTransition({
    event_id: eventId,
    previous_status: previousStatus,
    new_status: computed.lifecycle_status,
    trigger_type: 'automatic',
    reason: 'Resumed automatic date/capacity lifecycle management',
    admin_email: adminEmail,
  });

  return true;
}

// ==============================================================================
// 5. PRE-FLIGHT PUBLISHING VALIDATION
// ==============================================================================

export interface EventValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateEventForPublishing(event: Partial<EventItem>): EventValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!event.title || event.title.trim().length < 3) {
    errors.push('Event Title is required (minimum 3 characters).');
  }

  if (!event.slug || event.slug.trim().length < 2) {
    errors.push('URL Slug is required.');
  }

  if (!event.start_time) {
    errors.push('Start Date & Time is mandatory for publication.');
  }

  if (!event.end_time) {
    errors.push('End Date & Time is mandatory for publication.');
  } else if (event.start_time && new Date(event.end_time) <= new Date(event.start_time)) {
    errors.push('End Date & Time must be strictly after Start Date & Time.');
  }

  if (!event.venue || event.venue.trim().length < 2) {
    errors.push('Venue / Location is mandatory.');
  }

  if (!event.description || event.description.trim().length < 20) {
    warnings.push('Event description is short. Consider providing at least 20 characters for clear visitor information.');
  }

  if (!event.agenda || event.agenda.length === 0) {
    warnings.push('No agenda items configured. Adding a timeline helps attendee participation.');
  }

  if ((event.event_type === 'team' || event.is_team_event) && (!event.min_team_size || event.min_team_size < 1)) {
    errors.push('Team events must specify a minimum team size of at least 1.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
