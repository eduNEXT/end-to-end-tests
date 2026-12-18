import { test } from '@playwright/test';

import { isUsableStateFile } from '../../src/auth';
import { getConfig } from '../../src/config';

import { sessionFile } from './session';

export const authenticated = test.extend({
  // oxlint-disable-next-line no-empty-pattern
  storageState: async ({}, use) => {
    const file = sessionFile(getConfig());
    if (!isUsableStateFile(file)) {
      throw new Error(
        'No saved SOA learner session. Run npm run test:soa:login or npm run test:soa:login:studio first.',
      );
    }
    await use(file);
  },
});
