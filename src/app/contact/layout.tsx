import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact EDC HITAM',
  description:
    'Connect with the Entrepreneurship Development Cell at HITAM Green Campus, Hyderabad for partnerships, mentorship, and inquiries.',
  alternates: { canonical: '/contact' },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
