'use client';

import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useSession } from '@/components/providers/AppProviders';
import { GoogleSignInButton } from './GoogleSignInButton';

export function WaitlistClient() {
  const params = useSearchParams();
  const { user } = useSession();
  const isOwnerSignup = params.get('type') === 'owner';
  const propertySubmitted = params.get('listed') === '1';
  const signupType = user?.role === 'broker'
    ? 'broker'
    : isOwnerSignup ? 'owner' : 'seeker';
  const queueTitle = signupType === 'broker'
    ? 'Broker early access'
    : signupType === 'owner' ? 'Property owner early access' : 'Early access';

  return (
    <main className="mx-auto flex min-h-[calc(100svh-12rem)] max-w-3xl items-center px-4 py-14 sm:px-6">
      <section className="w-full rounded-3xl border border-[#E6E9EF] bg-white p-7 text-center shadow-[0_20px_60px_-35px_rgba(11,19,36,0.3)] sm:p-12">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF3FF] text-[#1A56FF]">
          {user ? <CheckCircle2 className="h-7 w-7" /> : <ArrowRight className="h-7 w-7" />}
        </span>

        {user ? (
          <>
            <p className="mt-6 text-xs font-bold tracking-[0.16em] text-[#1A56FF]">HEMLO PRE-LAUNCH</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1324] sm:text-4xl">You’re in the queue, {user.name.split(' ')[0]}.</h1>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#5E687A]">
              {propertySubmitted
                ? 'Your property details are submitted to Hemlo. We’ll keep them ready for the North Bengaluru launch.'
                : signupType === 'broker'
                ? 'Your broker signup is saved. Broker access and property listings will open in stages as Hemlo launches across North Bengaluru.'
                : signupType === 'owner'
                  ? 'Your property owner signup is saved. You’ll be able to list directly as a customer when Hemlo opens across North Bengaluru.'
                  : 'Your Hemlo signup is saved. We’re preparing the North Bengaluru launch and will open access in stages.'}
            </p>
            <div className="mx-auto mt-7 inline-flex items-center gap-2 rounded-xl border border-[#D8E2FF] bg-[#F5F7FF] px-4 py-3 text-sm font-semibold text-[#1A56FF]">
              <CheckCircle2 className="h-4 w-4" />{queueTitle} requested
            </div>
            {user.role === 'seeker' && !propertySubmitted && (
              <div>
                <a href="/seeker/requirements/new?mode=sell" className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#1A56FF] px-6 text-sm font-bold text-white shadow-[0_10px_25px_-8px_rgba(26,86,255,0.55)] hover:bg-[#1244D8]">
                  List your property now <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            )}
          </>
        ) : (
          <>
            <p className="mt-6 text-xs font-bold tracking-[0.16em] text-[#1A56FF]">HEMLO PRE-LAUNCH</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1324] sm:text-4xl">Join the early access queue.</h1>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#5E687A]">Sign up with Google to register for Hemlo pre-launch access.</p>
            <div className="mx-auto mt-7 max-w-sm">
              <GoogleSignInButton role="seeker" next={isOwnerSignup ? '/waitlist?type=owner' : '/waitlist'} />
              <p className="mt-2 text-xs text-[#8B95A6]">Secure signup with your Google account</p>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
