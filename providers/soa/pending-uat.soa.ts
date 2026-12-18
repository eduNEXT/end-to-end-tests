import { test } from '@playwright/test';

import { uatFeatures } from './uat-plan';

const planUrl =
  'https://github.com/eduNEXT-collab/soa-your-cluster-project/blob/595e020e4c9bec922144353702e0dcd19be8841a/docs/UAT-verawood';

for (const { source, needs, cases } of uatFeatures) {
  const issue = source.split('-')[0];
  test.describe(`SOA migration #${issue}`, () => {
    for (const [id, title, state, reason] of cases) {
      if (state === 'automated') continue;

      const label = state === 'partial' ? 'Partial coverage' : 'Pending';
      test.fixme(
        `${id} · ${title} [${label}]`,
        {
          tag: '@soa-uat',
          annotation: [
            { type: 'soa_uat_id', description: id },
            { type: 'uat_status', description: label },
            { type: 'uat_prerequisite', description: reason ?? needs },
            { type: 'uat_spec', description: `${planUrl}/${source}` },
          ],
        },
        () => {
          throw new Error(
            `Implement the remaining acceptance criteria for ${id} before enabling it.`,
          );
        },
      );
    }
  });
}
