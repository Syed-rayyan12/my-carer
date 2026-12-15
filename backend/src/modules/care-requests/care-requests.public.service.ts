import { pagination } from '../shared/pagination.validation.js';
import { contractTypeSchema, hoursUnitSchema } from './care-requests.validation.js';

import type { OperationInput } from '../shared/operation.types.js';
import * as repository from './care-requests.public.repository.js';
import { seekerPhotoUrl } from '../account/account.service.js';

export async function getOpenRequests(context: OperationInput) {
  const { skip, take } = pagination(context.query);
  const rows = await repository.findManyCareRequest({
    where: { status: 'OPEN', owner: { status: 'ACTIVE', role: 'CARE_SEEKER' } },
    select: {
      id: true, title: true, location: true, budgetPence: true, createdAt: true,
      description: true, fundingType: true, tasks: true, schedule: true, details: true,
      owner: {
        select: {
          id: true, firstName: true, lastName: true,
          profile: { select: { photoId: true, shareCareDetails: true, conditions: true, careNeeds: true } },
          reviewsReceived: {
            where: { visible: true, author: { status: 'ACTIVE' } },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: 3,
            select: {
              id: true, body: true, rating: true, createdAt: true,
              author: { select: { firstName: true, lastName: true } },
            },
          },
        },
      },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    skip,
    take,
  });
  const ownerIds = [...new Set(rows.map(({ owner }) => owner.id))];
  const totals = ownerIds.length ? await repository.getReviewTotals(ownerIds) : [];
  const totalsByOwner = new Map(totals.map((total) => [total.caregiverId, total]));
  const data = rows.map(({ owner, details, description, ...request }) => {
    const fields = details && typeof details === 'object' && !Array.isArray(details) ? details : {};
    const total = totalsByOwner.get(owner.id);
    return {
      ...request,
      description: description.length > 480 ? `${description.slice(0, 477).trimEnd()}…` : description,
      postedBy: `${owner.firstName} ${owner.lastName}`.trim(),
      photo: seekerPhotoUrl(owner.profile?.photoId),
      ...(owner.profile?.shareCareDetails && {
        conditions: owner.profile.conditions,
        careNeeds: owner.profile.careNeeds,
      }),
      frequency: typeof fields.frequency === 'string' ? fields.frequency : '',
      hoursUnit: hoursUnitSchema.safeParse(fields.hoursUnit).data ?? 'visit',
      hours: typeof fields.hours === 'string' ? fields.hours : '',
      contractType: contractTypeSchema.safeParse(fields.contractType).data ?? '',
      preferences: Array.isArray(fields.preferences)
        ? fields.preferences.filter((value): value is string => typeof value === 'string').slice(0, 30)
        : [],
      rating: total?._avg.rating ?? null,
      reviewCount: total?._count._all ?? 0,
      reviews: owner.reviewsReceived.map(({ author, ...review }) => ({
        ...review,
        author: [author.firstName, author.lastName ? `${author.lastName[0]}.` : ''].filter(Boolean).join(' '),
      })),
    };
  });
  return { statusCode: 200, body: { data } };
}
