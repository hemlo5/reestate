'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { useSession } from '@/components/providers/AppProviders';

export function BrokerWaitlistSignup() {
  const router = useRouter();
  const { user, registerAsBroker } = useSession();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const joinQueue = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await registerAsBroker({
        name: name.trim(),
        phone: phone.trim(),
        city: 'Bengaluru',
        brokerProfile: {
          isIndependent: true,
          phone: phone.trim(),
          operatingLocalities: [],
          propertyCategories: [],
          specializations: [],
          yearsExperience: 0,
          propertiesManagedCount: 0,
        },
      });
      router.push('/waitlist');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your broker signup.');
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
      <section className="rounded-3xl border border-[#D8E2FF] bg-white p-7 shadow-[0_20px_60px_-35px_rgba(26,86,255,0.4)] sm:p-9">
        <p className="text-xs font-bold tracking-[0.14em] text-[#1A56FF]">BROKER EARLY ACCESS</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1324]">Join Hemlo as a broker.</h1>
        <p className="mt-3 text-sm leading-6 text-[#5E687A]">Register your interest now. Broker verification and property listings will open when Hemlo launches in North Bengaluru.</p>
        {!user ? (
          <div className="mt-7">
            <GoogleSignInButton role="broker" next="/broker/onboarding" />
          </div>
        ) : user.role === 'broker' ? (
          <div className="mt-7 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl bg-[#F5F7FF] p-4 text-sm text-[#0B1324]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1A56FF]" />
              <p>Your broker signup is saved. You can join the early access queue now.</p>
            </div>
            <button type="button" onClick={() => router.push('/waitlist')} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1A56FF] px-5 text-sm font-semibold text-white hover:bg-[#1244D8]">
              View queue status <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <form onSubmit={joinQueue} className="mt-7 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#5E687A]">Full name</span>
              <input required minLength={2} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm text-[#0B1324]" />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#5E687A]">Phone number</span>
              <input required type="tel" minLength={6} maxLength={30} value={phone} onChange={(event) => setPhone(event.target.value)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm text-[#0B1324]" />
            </label>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1A56FF] px-5 text-sm font-semibold text-white hover:bg-[#1244D8] disabled:opacity-60">
              {busy ? 'Saving your signup…' : 'Join the broker queue'}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
