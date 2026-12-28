import type { Metadata } from 'next';
import { BrokerOnboardingClient } from '@/components/broker/BrokerOnboardingClient';
import { BrokerWaitlistSignup } from '@/components/broker/BrokerWaitlistSignup';
import { PRELAUNCH_MODE } from '@/lib/launch-mode';

export const metadata: Metadata = {
  title: 'Join as a Broker',
  description:
    'Register broker interest for Hemlo early access in North Bengaluru.',
};

export default function BrokerOnboardingPage() {
  return PRELAUNCH_MODE ? <BrokerWaitlistSignup /> : <BrokerOnboardingClient />;
}
