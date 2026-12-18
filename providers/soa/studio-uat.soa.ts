import { expect } from '@playwright/test';

import { fetchStudioUsername } from '../../src/api';
import { getConfig, VIEWPORTS, viewportUse } from '../../src/config';

import { authenticated, authenticatedMfe } from './authenticated-fixtures';
import { desktopHeader, footer, mobileHeader } from './fixtures';
import { configuredCourseKey } from './session';

// Authoring's main bundle can take close to 30 seconds on a cold VPN load.
const authoringNavigationTimeout = 45_000;

const studio = authenticatedMfe.extend<{ authoringCourse: string }>({
  // oxlint-disable-next-line no-empty-pattern
  authoringCourse: async ({}, use) => {
    const config = getConfig();
    const origin = config.baseUrls.studio;
    if (!origin) throw new Error('Set CMS_BASE_URL in .env to the SOA Studio origin.');
    const courseKey = configuredCourseKey(config);
    await use(new URL(`/authoring/course/${courseKey}`, origin).href);
  },
});

authenticated('reuses the saved Studio session', { tag: '@soa-uat' }, async ({ request }) => {
  expect(await fetchStudioUsername(request, getConfig())).not.toBe('');
});

studio.describe('SOA Studio Authoring UAT', { tag: '@soa-uat' }, () => {
  studio.use(viewportUse(VIEWPORTS.desktop));

  studio(
    'renders the SOA header and footer in the course editor',
    {
      annotation: [
        { type: 'soa_uat_id', description: 'LYF-02' },
        { type: 'soa_uat_id', description: 'LYF-15' },
      ],
    },
    async ({ page, authoringCourse }) => {
      await page.goto(authoringCourse, {
        waitUntil: 'domcontentloaded',
        timeout: authoringNavigationTimeout,
      });
      await expect(page).toHaveURL(authoringCourse);
      const header = page.locator(desktopHeader);
      await expect(header).toBeVisible();
      const logo = header.locator('img.santander-header__logo-image');
      await expect(logo).toHaveAttribute(
        'src',
        /^https:\/\/assets\.santanderopenacademy\.com\/images\/logos\/logo-soa(?:-mobile)?\.svg$/,
      );
      await expect(page.locator(footer).locator('#santander-footer-privacy')).toBeVisible();
    },
  );
});

studio.describe('SOA Studio Authoring on mobile', { tag: '@soa-uat' }, () => {
  studio.use(viewportUse(VIEWPORTS.phone));

  studio(
    'shows the SOA mobile logo in the course editor',
    { annotation: { type: 'soa_uat_id', description: 'LYF-02' } },
    async ({ page, authoringCourse }) => {
      await page.goto(authoringCourse, {
        waitUntil: 'domcontentloaded',
        timeout: authoringNavigationTimeout,
      });
      await expect(page).toHaveURL(authoringCourse);
      const header = page.locator(mobileHeader);
      await expect(header).toBeVisible();
      await expect(header.locator('nav > a.santander-header__logo > img')).toHaveJSProperty(
        'currentSrc',
        'https://assets.santanderopenacademy.com/images/logos/logo-soa-mobile.svg',
      );
    },
  );
});
