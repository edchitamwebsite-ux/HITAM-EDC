import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Submit Your Venture',
  description:
    'Submit your student startup idea or prototype for incubation review, mentorship, and makerspace support at EDC HITAM.',
  alternates: { canonical: '/startups/submit' },
};

export default function SubmitStartupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
