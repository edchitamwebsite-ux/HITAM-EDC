import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Student Workspace',
  description: 'Track startup pitches, registered events, team passes, and builder activity at EDC HITAM.',
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
