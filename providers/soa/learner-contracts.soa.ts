import { expect, test } from '@playwright/test';
import { z } from 'zod';

import {
  fetchCourseMetadata,
  fetchCsrfToken,
  fetchPreferences,
  fetchSignedInUsername,
} from '../../src/api';
import { newCleanRequestContext } from '../../src/auth';
import { getConfig, getRunId, type AppConfig } from '../../src/config';
import { CourseOutlinePage } from '../../src/pages/lms/course-home/course-outline.page';

import { authenticated } from './authenticated-fixtures';
import { configuredCourseKey, requireLearnerSession } from './session';

const languageCookie = 'openedx-language-preference';
const preferenceKey = 'pref-lang';
const certificateRule = z.object({
  course_id: z.string(),
  enabled: z.boolean(),
  completion_percentage: z.number().min(0).max(1),
});

function certificateRuleUrl(config: AppConfig, courseKey: string): string {
  const path = `/platform-plugin-soa/api/v1/courses/${courseKey}/certificate-completion/`;
  return new URL(path, config.baseUrls.lms).href;
}

test.describe('SOA learner API and session checks', { tag: '@soa-uat' }, () => {
  authenticated(
    'returns the authenticated certificate rule and distinguishes an unknown course',
    { annotation: { type: 'soa_uat_id', description: 'CER-05' } },
    async ({ request }) => {
      const config = getConfig();
      const courseKey = configuredCourseKey(config);
      await requireLearnerSession(request, config);

      const response = await request.get(certificateRuleUrl(config, courseKey), {
        maxRedirects: 0,
      });
      expect(response.status()).toBe(200);
      const rule = certificateRule.parse(await response.json());
      expect(rule.course_id).toBe(courseKey);

      const missing = `course-v1:SOAUAT+Missing-${getRunId()}+404`;
      const unknown = await request.get(certificateRuleUrl(config, missing), { maxRedirects: 0 });
      expect(unknown.status()).toBe(404);
    },
  );

  test(
    'requires a signed-in session to read the certificate rule',
    { annotation: { type: 'soa_uat_id', description: 'CER-05' } },
    async ({ playwright }) => {
      const config = getConfig();
      const courseKey = configuredCourseKey(config);
      const anonymous = await newCleanRequestContext(playwright.request);
      try {
        const response = await anonymous.get(certificateRuleUrl(config, courseKey), {
          maxRedirects: 0,
        });
        expect(response.status()).toBe(401);
      } finally {
        await anonymous.dispose();
      }
    },
  );

  authenticated(
    'opens the same unit with an encoded course identifier',
    { annotation: { type: 'soa_uat_id', description: 'ACC-06' } },
    async ({ page }) => {
      const config = getConfig();
      const courseKey = configuredCourseKey(config);
      const outline = new CourseOutlinePage(page, config);
      await outline.gotoHome(courseKey);
      const href = await page.locator('main a[href*="/block-v1:"]').first().getAttribute('href');
      const unit = new URL(href ?? '', page.url());
      expect(unit.origin).toBe(new URL(config.mfeUrls.learning).origin);
      const segments = unit.pathname.split('/');
      const courseSegment = segments.findIndex(
        (segment) => decodeURIComponent(segment) === courseKey,
      );
      expect(courseSegment, 'Unit link includes the configured course key').toBeGreaterThan(0);
      segments[courseSegment] = encodeURIComponent(courseKey);
      unit.pathname = segments.join('/');

      await page.goto(unit.href);
      await expect(page.locator('iframe#unit-iframe')).toBeVisible();
      await expect(page).toHaveURL(
        (url) =>
          url.origin === unit.origin &&
          url.pathname.split('/')[courseSegment] === courseKey &&
          decodeURIComponent(url.pathname) === decodeURIComponent(unit.pathname),
      );
    },
  );

  authenticated(
    'restores a stale browser language cookie from the saved preference',
    { annotation: { type: 'soa_uat_id', description: 'SOA-22-01' } },
    async ({ page }) => {
      const config = getConfig();
      const username = await fetchSignedInUsername(page.request, config);
      const locale = (await fetchPreferences(page.request, config, username))[preferenceKey];
      if (typeof locale !== 'string' || !locale) {
        throw new Error(
          'Save a language preference for the SOA test account before running SOA-22-01.',
        );
      }
      const context = page.context();
      const current = (await context.cookies(config.baseUrls.lms)).find(
        (cookie) => cookie.name === languageCookie,
      );
      if (!current) throw new Error('The LMS session has no language preference cookie.');

      const stale = locale === 'en' ? 'es-es' : 'en';
      await context.addCookies([{ ...current, value: stale }]);
      expect(
        (await context.cookies(config.baseUrls.lms)).find(
          (cookie) => cookie.name === languageCookie,
        )?.value,
      ).toBe(stale);
      const metadata = await fetchCourseMetadata(page.request, config, configuredCourseKey(config));
      expect(metadata.course_access.has_access).toBe(true);
      expect(
        (await context.cookies(config.baseUrls.lms)).find(
          (cookie) => cookie.name === languageCookie,
        )?.value,
      ).toBe(locale);
    },
  );

  authenticated(
    'uses secure LMS and Studio session cookies',
    { annotation: { type: 'soa_uat_id', description: 'SEG-01' } },
    async ({ context }) => {
      const config = getConfig();
      const studio = config.baseUrls.studio;
      if (!studio) throw new Error('Set CMS_BASE_URL and capture a Studio session for SEG-01.');

      for (const [origin, name] of [
        [config.baseUrls.lms, 'sessionid'],
        [studio, 'studio_session_id'],
      ] as const) {
        await fetchCsrfToken(context.request, config, origin, { followRedirect: false });
        const cookies = (await context.cookies(origin)).map(({ name, secure, httpOnly }) => ({
          name,
          secure,
          httpOnly,
        }));
        expect(cookies).toContainEqual({ name, secure: true, httpOnly: true });
        expect(cookies).toContainEqual({ name: 'csrftoken', secure: true, httpOnly: false });
      }
    },
  );

  test(
    'serves the LMS and Studio health endpoints',
    { annotation: { type: 'soa_uat_id', description: 'SOA-26-07' } },
    async ({ request }) => {
      const { lms, studio } = getConfig().baseUrls;
      if (!studio) throw new Error('Set CMS_BASE_URL to include the Studio health check.');
      for (const origin of [lms, studio]) {
        const response = await request.get(new URL('/heartbeat', origin).href, { maxRedirects: 0 });
        expect(response.status()).toBe(200);
      }
    },
  );
});
