import type { Metadata } from 'next';
import { BrokerOnboardingClient } from '@/components/broker/BrokerOnboardingClient';

export const metadata: Metadata = {
  title: 'Join as a Broker',
  description:
    'Create a broker profile on Hemlo and submit Karnataka RERA verification from your dashboard when ready.',
};

export default function BrokerOnboardingPage() {
  return <BrokerOnboardingClient />;
}
