export const STARTUP_SECTORS: Array<{ value: string; label: string }> = [
  { value: 'AgriTech', label: 'AgriTech & Rural Hardware' },
  { value: 'AI_SaaS', label: 'AI & Enterprise SaaS' },
  { value: 'CleanTech_Hardware', label: 'CleanTech & Energy' },
  { value: 'DeepTech', label: 'DeepTech & Robotics' },
  { value: 'HealthTech', label: 'HealthTech & BioTech' },
  { value: 'EdTech', label: 'EdTech & SkillTech' },
  { value: 'FinTech', label: 'FinTech & GovTech' },
  { value: 'IoT_Embedded', label: 'IoT & Embedded Systems' },
  { value: 'Mobility_EV', label: 'Mobility & EV Systems' },
  { value: 'Consumer_D2C', label: 'Consumer Products & D2C' },
  { value: 'CyberSecurity', label: 'CyberSecurity & Privacy' },
  { value: 'Social_Impact', label: 'Social Impact & CivicTech' },
  { value: 'Space_Defence', label: 'Aerospace & Defence Tech' },
  { value: 'Other', label: 'Other / Multidisciplinary' },
];

export const STARTUP_STAGES: Array<{ value: string; label: string }> = [
  { value: 'Ideation', label: 'Ideation (Research & Concept)' },
  { value: 'Problem_Validated', label: 'Problem Validated (Discovery Done)' },
  { value: 'MVP_Built', label: 'MVP Built (Working Prototype)' },
  { value: 'Pre_Seed', label: 'Pre-Seed (Campus Pilot)' },
  { value: 'Early_Traction', label: 'Early Traction (Active Users / Pilots)' },
  { value: 'Seed_Funded', label: 'Seed Funded' },
  { value: 'Series_A_Plus', label: 'Growth / Series A+' },
];

export const DEFAULT_EVENT_CATEGORIES: string[] = [
  'Flagship_Conclave',
  'Hackathon',
  'Ideathon',
  'Workshop',
  'Bootcamp',
  'Design_Sprint',
  'Demo_Day',
  'Pitch_Showdown',
  'Seminar',
  'Webinar',
  'Guest_Lecture',
  'Fireside_Chat',
  'Panel_Discussion',
  'Expo_Showcase',
  'Patent_Clinic',
  'Mentorship_Clinic',
  'Networking',
  'Competition',
];

export const MENTOR_CATEGORIES = [
  'Faculty Advisory',
  'Executive Council',
  'Student Steering Committee',
  'Industry Mentor',
] as const;
