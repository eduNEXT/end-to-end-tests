import { defineConfig, devices } from '@playwright/test';

import { TIMEOUTS } from '../../src/config';

const interactiveSsoTimeout = 5 * 60_000;

export default defineConfig({
  testDir: '.',
  outputDir: '../../test-results/soa-sso',
  reporter: 'list',
  timeout: TIMEOUTS.test,
  expect: { timeout: TIMEOUTS.expect },
  use: {
    ...devices['Desktop Chrome'],
    navigationTimeout: TIMEOUTS.navigation,
    actionTimeout: TIMEOUTS.action,
  },
  projects: [
    {
      name: 'soa-login',
      testMatch: 'capture-session.soa.ts',
      timeout: interactiveSsoTimeout,
      use: { headless: false },
    },
    {
      name: 'soa-login-studio',
      testMatch: 'capture-studio-session.soa.ts',
      timeout: interactiveSsoTimeout,
      use: { headless: false },
    },
    {
      name: 'soa-learner',
      testMatch: 'signed-in-learning.soa.ts',
    },
  ],
});
