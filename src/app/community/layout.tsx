import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Innovator Community & Updates',
  description:
    'Community discussions, builder updates, demo notes, and announcements from EDC HITAM.',
  alternates: { canonical: '/community' },
};

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
