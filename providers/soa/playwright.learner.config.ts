import { defineConfig } from '@playwright/test';
import path from 'node:path';

import ssoConfig from './playwright.sso.config';

export default defineConfig({
  ...ssoConfig,
  outputDir: '../../test-results/soa-learner',
  reporter: [
    ['list'],
    ['html', { outputFolder: path.resolve(__dirname, '../../playwright-report'), open: 'never' }],
  ],
  projects: [
    {
      name: 'soa-learner',
      testMatch: 'signed-in-learning.soa.ts',
    },
  ],
});
