import { expect, test } from '@playwright/test';

import { assertAuthCookiesPresent, persistStorageState } from '../../src/auth';
import { getConfig } from '../../src/config';
import { CourseOutlinePage } from '../../src/pages/lms/course-home/course-outline.page';

import {
  enrolledCourseKey,
  prepareSessionDirectory,
  requireLearnerSession,
  sessionFile,
} from './session';

test('capture a SOA learner session after interactive SSO', async ({ page, context }, testInfo) => {
  const config = getConfig();
  const courseKey = enrolledCourseKey(config);
  const course = new CourseOutlinePage(page, config);
  const learningOrigin = new URL(config.mfeUrls.learning).origin;

  console.log('Complete SOA SSO and MFA in Chromium. Keep it open until the course loads.');
  await page.goto(course.url(courseKey), { waitUntil: 'domcontentloaded' });
  await expect(
    course.courseTabs.first(),
    'Finish signing in and open the enrolled course',
  ).toBeVisible({
    timeout: testInfo.timeout,
  });
  await expect(page).toHaveURL(course.url(courseKey));
  await requireLearnerSession(page.request, config);

  const origins = [config.baseUrls.lms, config.baseUrls.apps, learningOrigin];
  const state = await context.storageState();
  const learningState = {
    cookies: await context.cookies(origins),
    origins: state.origins.filter(({ origin }) => origins.includes(origin)),
  };
  assertAuthCookiesPresent(learningState, config);
  await prepareSessionDirectory();
  persistStorageState(learningState, sessionFile(config));
  console.log('Saved the verified learner session for npm run test:soa:learner.');
});
