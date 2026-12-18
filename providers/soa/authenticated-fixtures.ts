import { test } from '@playwright/test';

import { isUsableStateFile } from '../../src/auth';
import { getConfig } from '../../src/config';

import { sessionFile } from './session';

export const authenticated = test.extend({
  // oxlint-disable-next-line no-empty-pattern
  storageState: async ({}, use, testInfo) => {
    const file = sessionFile(getConfig());
    if (!isUsableStateFile(file)) {
      // skip-kind: suite-config
      testInfo.skip(
        true,
        'Capture a SOA session with npm run test:soa:login or npm run test:soa:login:studio.',
      );
      return;
    }
    await use(file);
  },
});

/** Both SOA browser MFEs require an LMS session even if Studio's Django session is still valid. */
export const authenticatedMfe = authenticated.extend<{ lmsSessionReady: void }>({
  lmsSessionReady: [
    async ({ request }, use, testInfo) => {
      const { lms } = getConfig().baseUrls;
      const response = await request.get(new URL('/api/user/v1/me', lms).href, {
        maxRedirects: 0,
      });
      if (response.status() === 401) {
        // skip-kind: suite-config
        testInfo.skip(true, 'Renew the LMS session with npm run test:soa:login:studio.');
        return;
      }
      if (!response.ok()) {
        throw new Error(`Could not verify the LMS session (HTTP ${response.status()}).`);
      }
      await use();
    },
    { auto: true },
  ],
});
