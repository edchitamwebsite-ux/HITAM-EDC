import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About EDC HITAM',
  description:
    'Vision, mission, institutional pillars, makerspace facilities, and 3-stage venture framework of the Entrepreneurship Development Cell at HITAM, Hyderabad.',
  alternates: { canonical: '/about' },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
