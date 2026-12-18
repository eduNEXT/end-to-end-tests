import { defineConfig } from '@playwright/test';
import path from 'node:path';

import { resolveWorkerCount } from '../../src/config';

import ssoConfig from './playwright.sso.config';

export default defineConfig({
  ...ssoConfig,
  workers: resolveWorkerCount(Boolean(process.env.CI)),
  outputDir: '../../test-results/soa-learner',
  use: { ...ssoConfig.use, screenshot: 'on' },
  reporter: [
    ['list'],
    ['html', { outputFolder: path.resolve(__dirname, '../../playwright-report'), open: 'never' }],
  ],
  projects: [
    {
      name: 'soa-learner',
      testMatch: ['signed-in-learning.soa.ts', 'learning-uat.soa.ts', 'learner-contracts.soa.ts'],
    },
    {
      name: 'soa-studio',
      testMatch: 'studio-uat.soa.ts',
    },
    {
      name: 'soa-pending',
      testMatch: 'pending-uat.soa.ts',
      use: { screenshot: 'off' },
    },
  ],
});
