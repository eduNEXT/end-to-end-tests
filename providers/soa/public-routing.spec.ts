import type { APIRequestContext } from '@playwright/test';

import { MFE_CONFIG_PATH } from '../../src/api';

import { expect, test } from './fixtures';

async function soaRuntime(request: APIRequestContext, lms: string) {
  const url = new URL(`${MFE_CONFIG_PATH}?mfe=learning`, lms);
  const response = await request.get(url.href, { maxRedirects: 0 });
  if (!response.ok()) {
    throw new Error(`SOA Learning runtime config returned HTTP ${response.status()}`);
  }
  return (await response.json()) as Record<string, unknown>;
}

function configuredUrl(config: Record<string, unknown>, key: string): URL {
  const value = config[key];
  if (typeof value !== 'string') {
    throw new Error(`Missing ${key} in the SOA Learning runtime config`);
  }
  return new URL(value);
}

async function redirectDestination(request: APIRequestContext, lms: string, path: string) {
  const source = new URL(path, lms);
  const response = await request.get(source.href, { maxRedirects: 0 });
  const location = response.headers().location;
  if (![301, 302, 303, 307, 308].includes(response.status()) || !location) {
    throw new Error(`Expected a redirect for ${path}, got HTTP ${response.status()}`);
  }
  return new URL(location, source);
}

test.describe('SOA public runtime configuration and routing', { tag: '@smoke' }, () => {
  test(
    'exposes the SOA logos and distinct public destinations to Learning',
    {
      annotation: [
        { type: 'soa_uat_id', description: 'SOA-17-01' },
        { type: 'soa_uat_id', description: 'SOA-24-02' },
      ],
    },
    async ({ request, config }) => {
      const runtime = await soaRuntime(request, config.baseUrls.lms);
      const marketing = configuredUrl(runtime, 'MARKETING_SITE_BASE_URL');
      const portal = configuredUrl(runtime, 'MARKETING_SITE_BASE_APP_SOA');

      expect(runtime).toMatchObject({
        LOGO_URL: 'https://assets.santanderopenacademy.com/images/logos/logo-soa.svg',
        LOGO_RESPONSIVE_URL:
          'https://assets.santanderopenacademy.com/images/logos/logo-soa-mobile.svg',
        FAVICON_URL: 'https://assets.santanderopenacademy.com/images/favicon/favicon.ico',
      });
      expect(marketing.origin).toMatch(
        /^https:\/\/(?:soa\.[a-z0-9.-]*universia\.net|(?:www\.)?santanderopenacademy\.com)$/,
      );
      expect(portal.origin).toMatch(
        /^https:\/\/(?:app-soa\.[a-z0-9.-]*universia\.net|app\.santanderopenacademy\.com)$/,
      );
    },
  );

  test(
    'redirects the LMS home and catalog to SOA marketing',
    { annotation: { type: 'soa_uat_id', description: 'LYF-06' } },
    async ({ request, config }) => {
      const lms = config.baseUrls.lms;
      const runtime = await soaRuntime(request, lms);
      const marketing = configuredUrl(runtime, 'MARKETING_SITE_BASE_URL');

      expect((await redirectDestination(request, lms, '/')).href).toBe(marketing.href);
      expect((await redirectDestination(request, lms, '/courses')).href).toBe(
        new URL('/sites/courses.html', marketing).href,
      );
    },
  );

  test(
    'redirects the legacy course About route with its course key',
    { annotation: { type: 'soa_uat_id', description: 'LYF-07' } },
    async ({ request, config, publicCourseKey }) => {
      const lms = config.baseUrls.lms;
      const runtime = await soaRuntime(request, lms);
      const portal = configuredUrl(runtime, 'MARKETING_SITE_BASE_APP_SOA');
      const destination = await redirectDestination(
        request,
        lms,
        `/courses/${publicCourseKey}/about`,
      );

      expect(destination.origin).toBe(portal.origin);
      expect(decodeURIComponent(destination.pathname)).toBe(`/course-redirect/${publicCourseKey}`);
    },
  );

  test(
    'redirects both learner dashboard routes to the SOA programs dashboard',
    { annotation: { type: 'soa_uat_id', description: 'LYF-08' } },
    async ({ request, config }) => {
      const lms = config.baseUrls.lms;
      const runtime = await soaRuntime(request, lms);
      const portal = configuredUrl(runtime, 'MARKETING_SITE_BASE_APP_SOA');
      const destination = new URL('/user/programs-dashboard', portal).href;

      for (const route of ['/dashboard', '/learner-dashboard']) {
        expect((await redirectDestination(request, lms, route)).href).toBe(destination);
      }
    },
  );
});
