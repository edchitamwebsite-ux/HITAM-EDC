import { EventItem, Startup, OpportunityItem } from '@/types';

export const INSTITUTIONAL_STATS = [
  { label: 'Startups Incubated', value: '0', subtext: 'Campus ventures inducted into Catalyst' },
  { label: 'Capital Facilitated', value: '₹0', subtext: 'Grants, angel syndicates & state funds' },
  { label: 'Active Mentors & VCs', value: '0', subtext: 'Founders, VCs, and technical advisors' },
  { label: 'Students Impacted', value: '0', subtext: 'Across student innovator cohorts' },
  { label: 'Conclave Footfall', value: '0', subtext: 'Delegates, hackers & angel investors' },
];

export const THREE_PILLARS = [
  {
    number: '01',
    title: 'THINK',
    tagline: 'Ideation & Discovery',
    description: 'Transform raw engineering curiosity into validated problem definitions through rigorous design sprints, user-defined problem (UDP) discovery, and venture teardowns.',
    badge: 'Ideation Stage',
    initiatives: [
      'Problem Statement Bank (Rural & Medchal Challenges)',
      'Design Thinking & Lean Canvas Bootcamps',
      'HITAM Biz-Quiz & Product Teardown Battles',
      'Reverse Pitching with Industry Executives',
    ],
    accent: 'border-amber-500/30 bg-amber-950/20 text-amber-400',
  },
  {
    number: '02',
    title: 'BUILD',
    tagline: 'Prototyping & Engineering',
    description: 'Convert validated blueprints into functioning MVPs. Powered by HITAM Green Campus Maker Labs, rapid hardware testing, IoT telemetry, and tech mentor pairing.',
    badge: 'Prototyping Stage',
    initiatives: [
      'Idea Validation Camp (4-Week Intensive Sprint)',
      'HITAM Rapid Hardware & IoT Makerspace Access',
      'DeepTech Mentorship with IIT & IIIT Alum',
      'MVP Showcase & Product-Market-Fit Demo Days',
    ],
    accent: 'border-hitam-500/30 bg-hitam-950/20 text-hitam-400',
  },
  {
    number: '03',
    title: 'INSPIRE',
    tagline: 'Scale & Capital Access',
    badge: 'Venture Stage',
    description: 'Bridge student ventures to institutional venture capital, regional startup ecosystem pipelines, state innovation councils (TSIC), and national founder stages.',
    initiatives: [
      'The Pitch Showdown (Live Angel Investor Arena)',
      'HITAM E-Summit (Telangana Premier Student Conclave)',
      'HITAM Venture Pre-Seed Grant (Up to ₹15,00,000)',
      'Direct Pipeline to CIE IIIT Hyderabad & Regional Incubators',
    ],
    accent: 'border-blue-500/30 bg-blue-950/20 text-blue-400',
  },
];

// Pristine clean-slate baseline (populated dynamically from Supabase database)
export const FEATURED_EVENTS: EventItem[] = [];

export const INCUBATED_STARTUPS: Startup[] = [];

export const TEAM_MEMBERS: Array<{
  id: string;
  name: string;
  role: string;
  category: string;
  department: string;
  image?: string;
  bio?: string;
  linkedin?: string;
}> = [];

export const OPPORTUNITIES_LIST: OpportunityItem[] = [];
