import { expect, it, vi } from 'vitest';
import { getOpenRequests } from '../src/modules/care-requests/care-requests.public.service.js';

const findManyCareRequest = vi.hoisted(() => vi.fn());
vi.mock('../src/modules/care-requests/care-requests.public.repository.js', () => ({
  findManyCareRequest, getReviewTotals: async () => [],
}));
vi.mock('../src/modules/account/account.service.js', () => ({ seekerPhotoUrl: () => '' }));

it.each([true, false])('guest access to care details after publication = %s', async shareCareDetails => {
  const fields = { conditions: 'Example', careNeeds: 'Support' };
  findManyCareRequest.mockResolvedValueOnce([{
    description: '', owner: { id: '1', firstName: 'Test', lastName: 'User', reviewsReceived: [],
      profile: { ...fields, shareCareDetails, phone: 'private' } },
  }]);
  const result = await getOpenRequests({ user: undefined, query: {}, params: {}, body: {} });
  const listing = result.body.data[0];
  expect(listing).not.toHaveProperty('owner');
  expect(listing).not.toHaveProperty('phone');
  if (shareCareDetails) expect(listing).toMatchObject(fields);
  else {
    expect(listing).not.toHaveProperty('conditions');
    expect(listing).not.toHaveProperty('careNeeds');
  }
});
