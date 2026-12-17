import { type Page } from '@playwright/test';

import { test as base } from '../../src/fixtures';

export { expect } from '../../src/fixtures';

// The public root redirects to marketing. A missing LMS route can exercise
// the legacy LMS chrome without a course enrollment or an identity provider.
const legacyPath = '/__soa-uat-missing-page__';

export const desktopHeader = 'header.santander-header:not(.santander-header--mobile)';
export const mobileHeader = 'header.santander-header--mobile';
export const footer = '.soa-footer-container footer';

export const test = base.extend<{ legacyPage: Page; publicCourseKey: string }>({
  legacyPage: async ({ page, config }, use) => {
    const url = new URL(legacyPath, config.baseUrls.lms);
    const response = await page.goto(url.href);
    if (response?.status() !== 404 || page.url() !== url.href) {
      throw new Error(
        'Expected the LMS to render its legacy 404 page on the LMS origin. ' +
          'Check whether this SOA environment requires SSO for the legacy chrome.',
      );
    }
    await use(page);
  },
  publicCourseKey: async ({ config }, use, testInfo) => {
    const { courseKey } = config;
    if (!courseKey) {
      // skip-kind: suite-config
      testInfo.skip(true, 'Set COURSE_KEY in .env to a published SOA test course.');
      return;
    }
    await use(courseKey);
  },
});
