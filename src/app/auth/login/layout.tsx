import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Member Sign In',
  description: 'Sign in to your EDC HITAM student or committee portal.',
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
