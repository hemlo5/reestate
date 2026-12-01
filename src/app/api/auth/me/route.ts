import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/db';
import { handleApiError } from '@/lib/api/route-helpers';

export async function GET() {
  try {
    const user = await getSessionUser();
    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
