import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BedDouble, Building2, House, MapPin } from 'lucide-react';
import { MorphingText } from '@/components/ui/morphing-text';

export const metadata: Metadata = {
  title: 'PGs, Flats & Properties in North Bengaluru',
  description:
    'Find PGs, flats, and properties across North Bengaluru on Hemlo.',
};

const categories = [
  {
    title: 'PGs',
    description: 'Rooms and shared stays',
    icon: BedDouble,
  },
  {
    title: 'Flats',
    description: 'Homes to rent or buy',
    icon: Building2,
  },
  {
    title: 'Properties',
    description: 'Homes across the area',
    icon: House,
  },
];

const NORTH_BENGALURU_AREAS = [
  'North Bengaluru',
  'Kothanur',
  'Hennur',
  'Byrathi Cross',
  'Kristu Jayanti',
];

export default function HomePage() {
  return (
    <div className="relative isolate min-h-[calc(100svh-12rem)] overflow-hidden bg-white px-4 pb-24 pt-12 sm:px-6 sm:pt-20 md:pb-20 md:pt-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(ellipse_at_top,_rgba(26,86,255,0.10),_transparent_68%)]"
      />
      <main className="mx-auto max-w-6xl">
        <section className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D8E2FF] bg-[#F5F7FF] px-3.5 py-2 text-xs font-semibold tracking-wide text-[#1A56FF]">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            NORTH BENGALURU
          </div>
          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-[#0B1324] sm:text-5xl md:text-6xl">
            <span className="block">The biggest marketplace for</span>
            <span className="mt-1 block"><span className="text-[#1A56FF]">PGs, flats &amp; properties</span> in</span>
            <MorphingText texts={NORTH_BENGALURU_AREAS} className="mt-3 h-12 text-4xl text-[#1A56FF] sm:h-[4.5rem] sm:text-5xl md:h-[5.5rem] md:text-6xl" />
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#5E687A] sm:text-lg">
            Find your next place across North Bengaluru, or connect with people
            looking for a home like yours.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/broker/onboarding"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#1A56FF] px-6 text-sm font-bold text-white shadow-[0_10px_25px_-8px_rgba(26,86,255,0.65)] ring-1 ring-[#1A56FF] transition-all hover:-translate-y-0.5 hover:bg-[#1244D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A56FF] sm:px-7"
            >
              Join as a broker
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/register?type=owner"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-[#1A56FF] bg-[#EEF3FF] px-6 text-sm font-bold text-[#1A56FF] shadow-[0_8px_24px_-14px_rgba(26,86,255,0.7)] transition-all hover:-translate-y-0.5 hover:bg-[#DFEAFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A56FF]"
            >
              List property directly as a customer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="mx-auto mt-14 grid max-w-5xl gap-3 sm:mt-20 sm:grid-cols-3 sm:gap-4" aria-label="Coming to Hemlo">
          {categories.map(({ title, description, icon: Icon }) => (
            <article
              key={title}
              className="flex min-h-28 items-center gap-4 rounded-2xl border border-[#E6E9EF] bg-white/90 p-5 shadow-[0_10px_30px_-20px_rgba(11,19,36,0.35)]"
            >
              <span className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1A56FF]">
                  <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-display text-base font-bold text-[#0B1324]">{title}</span>
                  <span className="mt-1 block text-sm text-[#5E687A]">{description}</span>
                </span>
              </span>
            </article>
          ))}
        </section>
        <p className="mt-5 text-center text-xs font-medium tracking-wide text-[#8B95A6]">MARKETPLACE OPENING SOON</p>
      </main>
    </div>
  );
}
