import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Events & Workshops',
    template: '%s | EDC HITAM',
  },
  description:
    'Upcoming hackathons, prototyping workshops, founder conclaves, and concluded event archives hosted by EDC HITAM.',
  alternates: { canonical: '/events' },
};

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
