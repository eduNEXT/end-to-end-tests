import { expect, test } from '@playwright/test';

import { fetchCourseMetadata } from '../../src/api';
import { isUsableStateFile } from '../../src/auth';
import { getConfig } from '../../src/config';
import { CourseOutlinePage } from '../../src/pages/lms/course-home/course-outline.page';

import { configuredCourseKey, requireLearnerSession, sessionFile } from './session';

const learner = test.extend({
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

const accessScenarios = [
  {
    title: 'opens the SOA course with the saved session',
    details: { tag: '@soa-course-access' },
    expectedMetadata: { course_access: { has_access: true } },
  },
  {
    title: 'opens the home of a course with an active SOA enrollment',
    details: {
      tag: '@soa-enrolled',
      annotation: { type: 'soa_uat_id', description: 'ACC-01' },
    },
    expectedMetadata: { course_access: { has_access: true }, is_enrolled: true },
  },
];

for (const { title, details, expectedMetadata } of accessScenarios) {
  learner(title, details, async ({ page }) => {
    const config = getConfig();
    const courseKey = configuredCourseKey(config);
    const course = new CourseOutlinePage(page, config);

    await requireLearnerSession(page.request, config);
    await course.gotoHome(courseKey);
    await expect(page).toHaveURL(course.url(courseKey));
    await expect(course.courseTabs.first()).toBeVisible();
    expect(await fetchCourseMetadata(page.request, config, courseKey)).toMatchObject(
      expectedMetadata,
    );
  });
}
