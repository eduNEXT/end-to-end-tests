import { expect, test } from '@playwright/test';

import { fetchCourseMetadata } from '../../src/api';
import { isUsableStateFile } from '../../src/auth';
import { getConfig } from '../../src/config';
import { CourseOutlinePage } from '../../src/pages/lms/course-home/course-outline.page';

import { enrolledCourseKey, requireLearnerSession, sessionFile } from './session';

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

learner(
  'opens the home of an enrolled SOA course with the saved learner session',
  { annotation: { type: 'soa_uat_id', description: 'ACC-01' } },
  async ({ page }) => {
    const config = getConfig();
    const courseKey = enrolledCourseKey(config);
    const course = new CourseOutlinePage(page, config);

    await requireLearnerSession(page.request, config);
    await course.gotoHome(courseKey);
    await expect(page).toHaveURL(course.url(courseKey));
    await expect(course.courseTabs.first()).toBeVisible();
    expect(await fetchCourseMetadata(page.request, config, courseKey)).toMatchObject({
      is_enrolled: true,
      course_access: { has_access: true },
    });
  },
);
