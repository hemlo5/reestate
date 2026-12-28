import type { MetadataRoute } from 'next';
import { PRELAUNCH_MODE } from '@/lib/launch-mode';

function resolveBaseUrl(): string {
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const vercelPreview = process.env.VERCEL_URL?.trim();
  for (const raw of [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.APP_URL,
    vercelProd ? `https://${vercelProd}` : undefined,
    vercelPreview ? `https://${vercelPreview}` : undefined,
    'http://localhost:3000',
  ]) {
    const trimmed = raw?.trim();
    if (!trimmed) continue;
    try {
      return new URL(trimmed).toString().replace(/\/$/, '');
    } catch {
      // Ignore invalid placeholder URL
    }
  }
  return 'http://localhost:3000';
}

const BASE_URL = resolveBaseUrl();

export default function robots(): MetadataRoute.Robots {
  if (PRELAUNCH_MODE) {
    return {
      rules: [
        {
          userAgent: '*',
          allow: ['/', '/login', '/register', '/waitlist', '/broker/onboarding', '/terms', '/privacy', '/grievance', '/property-disclaimer'],
          disallow: ['/map', '/properties', '/brokers', '/locations', '/seeker/', '/broker/', '/api/'],
        },
      ],
      sitemap: `${BASE_URL.replace(/\/$/, '')}/sitemap.xml`,
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/map', '/properties', '/brokers', '/locations'],
        disallow: ['/seeker/', '/broker/', '/account', '/api/', '/login', '/register'],
      },
    ],
    sitemap: `${BASE_URL.replace(/\/$/, '')}/sitemap.xml`,
  };
}
