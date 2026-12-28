'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import type { ListingIntent, PropertyCategory, SearchFilters } from '@/types';
import type { CreateRequirementInput } from '@/lib/validation/schemas';
import { apiClient } from '@/lib/api/client';
import { useSession } from '@/components/providers/AppProviders';
import { AuthGateCard } from '@/components/AuthGateCard';
import { SellerPropertyWizard } from './SellerPropertyWizard';
import { PostRequirementWizard } from './PostRequirementWizard';
import { PRELAUNCH_MODE } from '@/lib/launch-mode';

export function PostRequirementClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useSession();

  if (!user || user.role !== 'seeker') {
    return (
      <AuthGateCard
        requiredRole="seeker"
        title={
          user
            ? 'Switch to a Home Seeker account to post a requirement'
            : 'Sign in as a Home Seeker to post your requirement'
        }
        description="Home seekers post their property brief once and verified brokers send matched property proposals straight to your inbox."
      />
    );
  }

  const intentParam = searchParams.get('intent');
  const localityParam = searchParams.get('locality');
  const typeParam = searchParams.get('propertyType');
  const bedroomsParam = searchParams.get('bedrooms');
  const budgetParam = searchParams.get('budgetMax');

  const initialPrefill: Partial<SearchFilters> = {
    intent: intentParam === 'buy' || intentParam === 'rent' ? (intentParam as ListingIntent) : undefined,
    locality: localityParam || undefined,
    propertyType:
      typeParam === 'Flat' || typeParam === 'House' || typeParam === 'Room'
        ? (typeParam as PropertyCategory)
        : undefined,
    bedrooms: bedroomsParam ? Number.parseInt(bedroomsParam, 10) || undefined : undefined,
    budgetMax: budgetParam ? Number.parseInt(budgetParam, 10) || undefined : undefined,
  };

  const handleSubmit = async (payload: CreateRequirementInput) => {
    await apiClient.createRequirement(payload);
    await queryClient.invalidateQueries({ queryKey: ['seeker-requirements'] });
    await queryClient.invalidateQueries({ queryKey: ['seeker-proposals'] });
    router.push(PRELAUNCH_MODE ? '/waitlist?type=owner&listed=1' : '/seeker/requirements');
    router.refresh();
  };

  if (searchParams.get('mode') === 'sell') {
    return (
      <SellerPropertyWizard
        user={user}
        onCancel={() => router.push('/seeker/requirements')}
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <>
      <div className="mx-auto max-w-3xl px-4 pt-5 sm:px-6">
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D8E2FF] bg-[#F5F7FF] p-4 sm:flex-row sm:items-center sm:p-5">
          <div>
            <h2 className="font-display text-base font-bold text-[#0B1324]">Own a flat you want to sell?</h2>
            <p className="mt-1 text-sm text-[#5E687A]">Post property details and the commission you are offering. Brokers can contact you to discuss representation.</p>
          </div>
          <button type="button" onClick={() => router.push('/seeker/requirements/new?mode=sell')} className="min-h-[42px] shrink-0 rounded-xl bg-[#1A56FF] px-4 text-sm font-semibold text-white">Find a selling broker</button>
        </div>
      </div>
      <PostRequirementWizard
        user={user}
        initialPrefill={initialPrefill}
        onCancel={() => router.push('/')}
        onSubmit={handleSubmit}
      />
    </>
  );
}
