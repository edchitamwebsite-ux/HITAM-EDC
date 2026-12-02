import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Grants, Hackathons & Opportunities',
  description:
    'Active innovation grants, NIDHI-PRAYAS fellowships, national hackathons, and campus venture roles curated by EDC HITAM.',
  alternates: { canonical: '/opportunities' },
};

export default function OpportunitiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
