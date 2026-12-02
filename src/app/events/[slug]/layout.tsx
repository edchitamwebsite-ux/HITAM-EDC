import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Event Details & Registration',
  description:
    'Schedule, eligibility, speaker roster, photograph archive, and registration details for EDC HITAM events.',
};

export default function EventSlugLayout({ children }: { children: React.ReactNode }) {
  return children;
}
