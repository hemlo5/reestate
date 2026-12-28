import type { Metadata } from 'next';
import { WaitlistClient } from '@/components/auth/WaitlistClient';

export const metadata: Metadata = {
  title: 'Hemlo Early Access Queue',
  description: 'Join the queue for Hemlo pre-launch access in North Bengaluru.',
};

export default function WaitlistPage() {
  return <WaitlistClient />;
}
