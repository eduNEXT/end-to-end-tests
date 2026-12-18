import { expect } from '@playwright/test';
import { z } from 'zod';

import {
  COURSEWARE_SELECTORS,
  getConfig,
  VIEWPORTS,
  viewportUse,
  type AppConfig,
} from '../../src/config';
import { CourseOutlinePage } from '../../src/pages/lms/course-home/course-outline.page';
import { ProgressPage } from '../../src/pages/lms/course-home/progress.page';

import { authenticated } from './authenticated-fixtures';
import { desktopHeader, footer, mobileHeader } from './fixtures';
import { configuredCourseKey } from './session';

const soaAssets = 'https://assets.santanderopenacademy.com';
const outlineUnitLink = 'main a[href*="/block-v1:"]';
const certificateRule = z.object({
  enabled: z.boolean(),
  completion_percentage: z.number().min(0).max(1),
});

const learning = authenticated.extend<{
  course: { config: AppConfig; courseKey: string; outline: CourseOutlinePage };
}>({
  course: async ({ page }, use) => {
    const config = getConfig();
    const courseKey = configuredCourseKey(config);
    const outline = new CourseOutlinePage(page, config);
    await outline.gotoHome(courseKey);
    await use({ config, courseKey, outline });
  },
});

learning.describe('SOA Learning UAT', { tag: '@soa-uat' }, () => {
  learning.use(viewportUse(VIEWPORTS.desktop));

  learning(
    'renders the branded Learning header and localized footer',
    {
      annotation: [
        { type: 'soa_uat_id', description: 'LYF-01' },
        { type: 'soa_uat_id', description: 'LYF-15' },
      ],
    },
    async ({ page, course }) => {
      await expect(page).toHaveURL(course.outline.url(course.courseKey));
      const header = page.locator(desktopHeader);
      const logo = header.locator('img.santander-header__logo-image');
      await expect(logo).toBeVisible();
      await expect(logo).toHaveJSProperty('currentSrc', `${soaAssets}/images/logos/logo-soa.svg`);

      const soaFooter = page.locator(footer);
      await expect(soaFooter).toBeVisible();
      for (const [id, route] of [
        ['general-conditions', '/legal/terms.html'],
        ['advice', '/legal/notice.html'],
        ['privacy', '/legal/privacy.html'],
        ['cookies', '/legal/cookies.html'],
        ['accessibility', '/accessibility.html'],
        ['support', '/support.html'],
      ]) {
        const link = soaFooter.locator(`#santander-footer-${id}`);
        await expect(link).toBeVisible();
        const url = new URL((await link.getAttribute('href')) ?? '');
        expect(url.origin).toMatch(
          /^https:\/\/(?:soa\.[a-z0-9.-]*universia\.net|(?:www\.)?santanderopenacademy\.com)$/,
        );
        expect(url.pathname.replace(/^\/[a-z-]+(?=\/)/i, '')).toBe(route);
      }
    },
  );

  learning(
    'applies the SOA theme and loads the Learning stylesheets',
    {
      annotation: [
        { type: 'soa_uat_id', description: 'LYF-03' },
        { type: 'soa_uat_id', description: 'LYF-23' },
      ],
    },
    async ({ page, course }) => {
      await expect(page).toHaveURL(course.outline.url(course.courseKey));
      await expect(page.locator('body')).toHaveCSS('font-family', /Santander ?Micro/i);
      await expect
        .poll(() =>
          page
            .locator('html')
            .evaluate((root) =>
              getComputedStyle(root)
                .getPropertyValue('--pgn-color-primary-base')
                .trim()
                .toLowerCase(),
            ),
        )
        .toBe('#ec0000');
      await expect
        .poll(() =>
          page.evaluate(() =>
            Array.from(document.styleSheets, (sheet) =>
              sheet.href ? new URL(sheet.href).pathname.split('/').pop() : null,
            ),
          ),
        )
        .toEqual(expect.arrayContaining(['soa-fonts.css', 'soa-header.css', 'soa-footer.css']));
    },
  );

  learning(
    'keeps the outline usable and omits the removed course-home tools',
    {
      annotation: [
        { type: 'soa_uat_id', description: 'LYF-04' },
        { type: 'soa_uat_id', description: 'LYF-17' },
      ],
    },
    async ({ page, course }) => {
      await expect(page).toHaveURL(course.outline.url(course.courseKey));
      await expect(course.outline.sectionTriggers.first()).toBeVisible();
      await expect(page.locator(outlineUnitLink).first()).toBeVisible();
      await expect(page.locator('main a[href*="/bookmarks"], main a[download]')).toHaveCount(0);
    },
  );

  learning(
    'displays progress without the retired related links',
    { annotation: { type: 'soa_uat_id', description: 'LYF-18' } },
    async ({ page, course }) => {
      const progress = new ProgressPage(page, course.config);
      await progress.goto(course.courseKey);
      await expect(progress.totalGrade).toBeVisible();
      await expect(
        page.locator('main a[href*="/bookmarks"], main a[href*="/edx.readthedocs.io"]'),
      ).toHaveCount(0);
    },
  );

  learning(
    'applies the language preference and preloads the SOA profiling asset',
    {
      annotation: [
        { type: 'soa_uat_id', description: 'LYF-22' },
        { type: 'soa_uat_id', description: 'SOA-24-04' },
      ],
    },
    async ({ page, course }) => {
      const [{ value: locale } = { value: '' }] = (
        await page.context().cookies(course.config.mfeUrls.learning)
      ).filter((cookie) => cookie.name === 'openedx-language-preference');
      expect(locale, 'Language preference cookie on Learning').not.toBe('');
      const expected = decodeURIComponent(locale).toLowerCase();
      const htmlLanguage = await page.locator('html').getAttribute('lang');
      expect(htmlLanguage?.toLowerCase()).toBe(expected === 'es-419' ? 'es' : expected);
      await expect(
        page.locator(`link[rel="modulepreload"][href="${soaAssets}/js/soa-user-profiling.js"]`),
      ).toHaveCount(1);
    },
  );

  learning(
    'loads the SOA Tag Manager container in Learning',
    { annotation: { type: 'soa_uat_id', description: 'LYF-21' } },
    async ({ page, course }) => {
      await expect(page).toHaveURL(course.outline.url(course.courseKey));
      await expect(
        page.locator('script[src="https://www.googletagmanager.com/gtm.js?id=GTM-NMHSPC8"]'),
      ).toHaveCount(1);
    },
  );

  authenticated(
    'returns the resolved certificate completion rule for the course',
    { tag: '@soa-uat', annotation: { type: 'soa_uat_id', description: 'CER-05' } },
    async ({ request }) => {
      const config = getConfig();
      const courseKey = configuredCourseKey(config);
      const path = `/platform-plugin-soa/api/v1/courses/${courseKey}/certificate-completion/`;
      const response = await request.get(new URL(path, config.baseUrls.lms).href, {
        maxRedirects: 0,
      });
      expect(response.status()).toBe(200);
      expect(certificateRule.safeParse(await response.json()).success).toBe(true);
    },
  );
});

learning.describe('SOA Learning on mobile', { tag: '@soa-uat' }, () => {
  learning.use(viewportUse(VIEWPORTS.phone));

  learning(
    'uses the mobile logo and opens the mobile navigation menu',
    { annotation: { type: 'soa_uat_id', description: 'LYF-14' } },
    async ({ page, course }) => {
      await expect(page).toHaveURL(course.outline.url(course.courseKey));
      const header = page.locator(mobileHeader);
      await expect(header).toBeVisible();
      await expect(header.locator('nav > a.santander-header__logo > img')).toHaveJSProperty(
        'currentSrc',
        `${soaAssets}/images/logos/logo-soa-mobile.svg`,
      );
      const menu = header.locator('dialog#mobileDialog');
      await expect(menu).toBeHidden();
      await header.locator('button[data-dropdown="mobileDialog"]').click();
      await expect(menu).toBeVisible();
    },
  );

  learning(
    'opens a unit with its mobile outline initially collapsed',
    { annotation: { type: 'soa_uat_id', description: 'LYF-19' } },
    async ({ page, course }) => {
      const href = await page.locator(outlineUnitLink).first().getAttribute('href');
      const url = new URL(href ?? '', page.url());
      expect(url.origin).toBe(new URL(course.config.mfeUrls.learning).origin);
      await page.goto(url.href);
      await expect(page.locator('iframe#unit-iframe')).toBeVisible();
      await expect(page.locator(COURSEWARE_SELECTORS.sidebar)).toBeHidden();
      await page.locator(COURSEWARE_SELECTORS.sidebarExpand).click();
      await expect(page.locator(COURSEWARE_SELECTORS.sidebar)).toBeVisible();
    },
  );
});
