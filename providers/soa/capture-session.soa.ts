import { expect, test } from '@playwright/test';

import { getConfig } from '../../src/config';
import { CourseOutlinePage } from '../../src/pages/lms/course-home/course-outline.page';

import { configuredCourseKey, requireLearnerSession, saveSession } from './session';

test('capture a SOA learner session after interactive SSO', async ({ page, context }, testInfo) => {
  const config = getConfig();
  const courseKey = configuredCourseKey(config);
  const course = new CourseOutlinePage(page, config);

  console.log('Complete SOA SSO and MFA in Chromium. Keep it open until the course loads.');
  await page.goto(course.url(courseKey), { waitUntil: 'domcontentloaded' });
  await expect(
    course.courseTabs.first(),
    'Finish signing in and open the configured course',
  ).toBeVisible({
    timeout: testInfo.timeout,
  });
  await expect(page).toHaveURL(course.url(courseKey));
  await requireLearnerSession(page.request, config);

  await saveSession(context, config);
  console.log('Saved the verified learner session for npm run test:soa:learner.');
});
