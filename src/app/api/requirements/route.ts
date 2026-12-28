import { NextResponse } from 'next/server';
import { getDb, requireRole } from '@/lib/db';
import {
  createRequirementSchema,
  createSellerRequirementSchema,
} from '@/lib/validation/schemas';
import { handleApiError, parseJsonBody } from '@/lib/api/route-helpers';
import { AppError } from '@/lib/db/errors';
import { PRELAUNCH_MODE } from '@/lib/launch-mode';

export async function GET() {
  try {
    const seeker = await requireRole('seeker');
    const requirements = await getDb().listRequirementsBySeeker(seeker.id);
    return NextResponse.json({ requirements });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const seeker = await requireRole('seeker');
    const raw = await parseJsonBody(req);
    const parsed = (raw as { kind?: string })?.kind === 'selling'
      ? createSellerRequirementSchema.parse(raw)
      : createRequirementSchema.parse(raw);

    if (PRELAUNCH_MODE && parsed.kind !== 'selling') {
      throw new AppError('Buyer requirements open when Hemlo launches.', 503, 'PRELAUNCH_ONLY');
    }

    const requirement = await getDb().createRequirement(seeker, parsed);
    return NextResponse.json({ requirement }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
