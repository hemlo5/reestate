import { NextResponse } from 'next/server';
import { getDb, requireAuth } from '@/lib/db';
import { createMessageSchema } from '@/lib/validation/schemas';
import { handleApiError, parseJsonBody } from '@/lib/api/route-helpers';
import { AppError } from '@/lib/db/errors';

export async function GET(req: Request) {
  try {
    const actor = await requireAuth();
    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get('propertyId');

    const db = getDb();
    const messages = propertyId
      ? await db.listMessagesForProperty(propertyId, actor.id)
      : await db.listMessagesForUser(actor.id);

    return NextResponse.json({ messages });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const actor = await requireAuth();
    const raw = await parseJsonBody(req);
    const parsed = createMessageSchema.parse(raw);

    const db = getDb();
    if (actor.id === parsed.recipientId) {
      throw new AppError('You cannot message yourself.', 400, 'BAD_REQUEST');
    }

    const recipient = await db.getUserById(parsed.recipientId);
    if (!recipient) throw new AppError('Recipient not found.', 404, 'NOT_FOUND');

    if (parsed.requirementId) {
      if (parsed.proposalId || parsed.propertyId) {
        throw new AppError('Seller request messages must use their request thread.', 400, 'BAD_REQUEST');
      }
      const requirement = await db.getRequirementById(parsed.requirementId);
      if (!requirement || requirement.kind !== 'selling' || requirement.status !== 'active') {
        throw new AppError('Seller request is unavailable.', 404, 'NOT_FOUND');
      }
      if (actor.id === requirement.seekerId) {
        const existingThread = (await db.listMessagesForUser(actor.id)).some(
          (message) =>
            message.requirementId === requirement.id &&
            message.senderId === parsed.recipientId &&
            message.recipientId === actor.id
        );
        if (actor.role !== 'seeker' || recipient.role !== 'broker' || !existingThread) {
          throw new AppError('Reply to a broker who contacted you about this request.', 403, 'FORBIDDEN');
        }
      } else if (
        actor.role !== 'broker' ||
        parsed.recipientId !== requirement.seekerId ||
        recipient.role !== 'seeker'
      ) {
        throw new AppError('Only a broker can contact the owner about this seller request.', 403, 'FORBIDDEN');
      }
    } else if (parsed.proposalId) {
      const proposal = await db.getProposalById(parsed.proposalId);
      if (
        !proposal ||
        actor.role !== 'broker' ||
        proposal.brokerId !== actor.id ||
        proposal.seekerId !== parsed.recipientId ||
        proposal.propertyId !== parsed.propertyId
      ) {
        throw new AppError('You cannot message this proposal participant.', 403, 'FORBIDDEN');
      }
    } else if (parsed.propertyId) {
      const property = await db.getPropertyById(parsed.propertyId);
      if (!property) throw new AppError('Listing not found.', 404, 'NOT_FOUND');

      if (property.brokerId === actor.id) {
        const existingThread = (await db.listMessagesForUser(actor.id)).some(
          (message) =>
            message.propertyId === property.id &&
            ((message.senderId === actor.id && message.recipientId === parsed.recipientId) ||
              (message.senderId === parsed.recipientId && message.recipientId === actor.id))
        );
        if (actor.role !== 'broker' || !existingThread) {
          throw new AppError('You cannot start a conversation with yourself.', 403, 'FORBIDDEN');
        }
      } else if (
        actor.role !== 'seeker' ||
        property.brokerId !== parsed.recipientId ||
        recipient.role !== 'broker'
      ) {
        throw new AppError('Only a customer can contact the broker for this listing.', 403, 'FORBIDDEN');
      }
    } else if (actor.role === 'broker') {
      const existingThread = (await db.listMessagesForUser(actor.id)).some(
        (message) =>
          !message.propertyId &&
          ((message.senderId === actor.id && message.recipientId === parsed.recipientId) ||
            (message.senderId === parsed.recipientId && message.recipientId === actor.id))
      );
      if (!existingThread) {
        throw new AppError('A broker can only reply to an existing customer inquiry.', 403, 'FORBIDDEN');
      }
    } else if (recipient.role !== 'broker') {
      throw new AppError('Customers can only contact brokers.', 400, 'BAD_REQUEST');
    }

    const message = await db.createMessage(actor, parsed);
    return NextResponse.json({ message }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
