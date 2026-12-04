import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Leadership & Committee Team',
  description:
    'Faculty coordinators, executive council members, department heads, and mentors guiding EDC HITAM.',
  alternates: { canonical: '/team' },
};

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return children;
}
