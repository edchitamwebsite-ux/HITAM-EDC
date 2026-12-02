import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Startup Portfolio & Hub',
    template: '%s | EDC HITAM',
  },
  description:
    'Explore student-founded ventures, hardware prototypes, and incubated teams building at EDC HITAM.',
  alternates: { canonical: '/startups' },
};

export default function StartupsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
