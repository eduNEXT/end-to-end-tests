import { expect, test } from '@playwright/test';

import { fetchStudioUsername } from '../../src/api';
import { getConfig } from '../../src/config';

import { saveSession } from './session';

test('capture a SOA session after interactive Studio SSO', async ({ page, context }, testInfo) => {
  const config = getConfig();
  const studioOrigin = config.baseUrls.studio;
  if (!studioOrigin) {
    throw new Error('Set CMS_BASE_URL in .env to the SOA Studio origin.');
  }

  console.log('Complete SOA SSO and MFA in Chromium. Keep the window open until Studio signs in.');
  await page.goto(new URL('/login', studioOrigin).href, { waitUntil: 'commit' });
  await expect
    .poll(
      async () => {
        const currentUrl = new URL(page.url());
        if (currentUrl.origin !== studioOrigin || /^\/login\/?$/.test(currentUrl.pathname)) {
          return false;
        }
        try {
          return Boolean(await fetchStudioUsername(page.request, config));
        } catch {
          return false;
        }
      },
      { timeout: testInfo.timeout, message: 'Complete sign-in and return to Studio' },
    )
    .toBe(true);

  await saveSession(context, config, studioOrigin);
  console.log(
    'Saved the Studio session. Use npm run test:soa:learner when you are ready to check Learning.',
  );
});
