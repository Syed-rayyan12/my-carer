import { prisma } from '../../config/db.js';
import type { Prisma } from '../../generated/prisma/client.js';
export function findManyCareRequest<T extends Prisma.CareRequestFindManyArgs>(
  args: Prisma.SelectSubset<T, Prisma.CareRequestFindManyArgs>,
) {
  return prisma.careRequest.findMany(args);
}

export function getReviewTotals(ownerIds: string[]) {
  return prisma.review.groupBy({
    by: ['caregiverId'],
    where: { caregiverId: { in: ownerIds }, visible: true, author: { status: 'ACTIVE' } },
    _avg: { rating: true },
    _count: { _all: true },
  });
}
