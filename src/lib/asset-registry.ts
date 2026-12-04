export interface RepositoryAsset {
  id: string;
  name: string;
  path: string;
  category: 'events' | 'brand' | 'team' | 'sponsors' | 'other';
  description?: string;
}

export const FALLBACK_IMAGE_URL = '/images/events/ConceptFusion-headerbanner.png';
export const FALLBACK_POSTER_URL = '/images/events/ConceptFusion-Poster.jpeg';
export const FALLBACK_LOGO_URL = '/images/brand/edc-logo.png';

/**
 * Standard Approved Repository Assets Catalog
 * These map directly to physical files committed in public/images/
 */
export const REPOSITORY_IMAGE_ASSETS: RepositoryAsset[] = [
  // Brand & Identity
  {
    id: 'asset-brand-edc-logo',
    name: 'EDC HITAM Official Emblem (Master)',
    path: '/images/brand/edc-logo.png',
    category: 'brand',
    description: 'Master official insignia for institutional archives and light cards.',
  },
  {
    id: 'asset-brand-edc-logo-white',
    name: 'EDC HITAM Official Logo (Transparent White)',
    path: '/images/brand/edc-logo-white.png',
    category: 'brand',
    description: 'Transparent monochrome white lockup for deep teal, charcoal, and transparent hero surfaces.',
  },
  {
    id: 'asset-brand-edc-logo-dark',
    name: 'EDC HITAM Official Logo (Transparent Navy)',
    path: '/images/brand/edc-logo-dark.png',
    category: 'brand',
    description: 'Transparent official dark navy lockup for warm ivory and white surfaces.',
  },
  {
    id: 'asset-brand-edc-logo-badge',
    name: 'EDC HITAM Square App Badge & Favicon',
    path: '/images/brand/edc-logo-badge.png',
    category: 'brand',
    description: 'Square ivory-framed emblem for favicons, mobile icons, and OpenGraph cards.',
  },
  {
    id: 'asset-brand-hitam-logo',
    name: 'HITAM Autonomous Crest',
    path: '/images/brand/hitam-logo.png',
    category: 'brand',
    description: 'Autonomous institutional identity crest.',
  },

  // Events: Covers & Headers
  {
    id: 'asset-evt-concept-header',
    name: 'Concept Fusion 2026 Header Banner',
    path: '/images/events/ConceptFusion-headerbanner.png',
    category: 'events',
    description: 'Full-width cinematic banner for hero conclaves and event detail headers.',
  },
  {
    id: 'asset-evt-concept-poster',
    name: 'Concept Fusion Official Poster (Portrait)',
    path: '/images/events/ConceptFusion-Poster.jpeg',
    category: 'events',
    description: 'Official 3-Day Immersion vertical poster with sponsor and prize breakdown.',
  },
  {
    id: 'asset-evt-concept-poster1',
    name: 'Concept Fusion Alternative Poster',
    path: '/images/events/ConceptFusion-poster1.png',
    category: 'events',
    description: 'High-contrast editorial graphic for digital promotion and popups.',
  },
  {
    id: 'asset-evt-11july',
    name: 'Campus Sprint 11-July Retrospective',
    path: '/images/events/11july.png',
    category: 'events',
    description: 'Makerspace hardware sprint archive photograph.',
  },

  // Team & Leadership Portraits
  { id: 'asset-team-abhijeet', name: 'Abhijeet — Board Member', path: '/images/team/abhijeet.png', category: 'team' },
  { id: 'asset-team-bhavani', name: 'Bhavani — Lead Fellow', path: '/images/team/bhavani.png', category: 'team' },
  { id: 'asset-team-bhumika', name: 'Bhumika — Executive', path: '/images/team/bhumika.png', category: 'team' },
  { id: 'asset-team-divyoshita', name: 'Divyoshita — Operations', path: '/images/team/divyoshita.png', category: 'team' },
  { id: 'asset-team-dweepshika', name: 'Dweepshika — Design', path: '/images/team/dweepshika.png', category: 'team' },
  { id: 'asset-team-hasini', name: 'Hasini — Outreach', path: '/images/team/hasini.png', category: 'team' },
  { id: 'asset-team-indrejeet', name: 'Indrejeet — Technical', path: '/images/team/indrejeet.png', category: 'team' },
  { id: 'asset-team-jwalita', name: 'Jwalita — Communications', path: '/images/team/jwalita.png', category: 'team' },
  { id: 'asset-team-kowshik', name: 'Kowshik — Hardware Labs', path: '/images/team/kowshik.png', category: 'team' },
  { id: 'asset-team-meher', name: 'Meher — Incubation Lead', path: '/images/team/meher.png', category: 'team' },
  { id: 'asset-team-nandan', name: 'Nandan — Prototyping', path: '/images/team/nandan.png', category: 'team' },
  { id: 'asset-team-nikhil', name: 'Nikhil — Ecosystem', path: '/images/team/nikhil.png', category: 'team' },
  { id: 'asset-team-nishanth', name: 'Nishanth — Software Fellow', path: '/images/team/nishanth.png', category: 'team' },
  { id: 'asset-team-pragnya', name: 'Pragnya — Community', path: '/images/team/pragnya.png', category: 'team' },
  { id: 'asset-team-rehan', name: 'Rehan — Corporate Relations', path: '/images/team/rehan.jpg', category: 'team' },
  { id: 'asset-team-saithanishk', name: 'Sai Thanishk — Strategy', path: '/images/team/saithanishk.png', category: 'team' },
  { id: 'asset-team-sameera', name: 'Sameera — External Alliances', path: '/images/team/sameera.png', category: 'team' },
  { id: 'asset-team-sheela', name: 'Sheela Singh — Faculty Advisor', path: '/images/team/sheela-singh.png', category: 'team' },
  { id: 'asset-team-soha', name: 'Soha — Talent Lead', path: '/images/team/soha.png', category: 'team' },
  { id: 'asset-team-sragvi', name: 'Sragvi — Media Fellow', path: '/images/team/sragvi.png', category: 'team' },
  { id: 'asset-team-sriram', name: 'Sriram — Logistics', path: '/images/team/sriram.png', category: 'team' },
  { id: 'asset-team-sruthi', name: 'Sruthi — Governance', path: '/images/team/sruthi.png', category: 'team' },
  { id: 'asset-team-vaishnavi', name: 'Vaishnavi — Treasurer', path: '/images/team/vaishnavi.png', category: 'team' },
];

export function getRepositoryAssets(category?: string): RepositoryAsset[] {
  if (!category || category === 'all') return REPOSITORY_IMAGE_ASSETS;
  return REPOSITORY_IMAGE_ASSETS.filter(a => a.category === category);
}

export function isValidRepositoryAssetPath(path: string): boolean {
  if (!path) return false;
  return REPOSITORY_IMAGE_ASSETS.some(a => a.path === path) || path.startsWith('/images/') || path.startsWith('http://') || path.startsWith('https://');
}
