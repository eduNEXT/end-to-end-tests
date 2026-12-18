import { expect } from '@playwright/test';

import { fetchCourseMetadata } from '../../src/api';
import { getConfig } from '../../src/config';
import { CourseOutlinePage } from '../../src/pages/lms/course-home/course-outline.page';

import { authenticated } from './authenticated-fixtures';
import { configuredCourseKey, requireLearnerSession } from './session';

const accessScenarios = [
  {
    title: 'opens the SOA course with the saved session',
    details: { tag: ['@soa-course-access', '@soa-uat'] },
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
  authenticated(title, details, async ({ page }) => {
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
