import type { APIRequestContext, BrowserContext } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

import { fetchSignedInUsername } from '../../src/api';
import { assertAuthCookiesPresent, persistStorageState } from '../../src/auth';
import { type AppConfig } from '../../src/config';

export const sessionDirectory = path.resolve('.private', 'soa');

export function sessionFile(config: AppConfig): string {
  const { protocol, hostname, port } = new URL(config.baseUrls.lms);
  const scheme = protocol.slice(0, -1);
  return path.join(sessionDirectory, `${scheme}-${hostname}${port ? `-${port}` : ''}.json`);
}

export async function saveSession(
  context: BrowserContext,
  config: AppConfig,
  studioOrigin?: string,
): Promise<void> {
  const origins = [
    config.baseUrls.lms,
    config.baseUrls.apps,
    new URL(config.mfeUrls.learning).origin,
  ];
  if (studioOrigin) origins.push(studioOrigin);

  const state = await context.storageState();
  const session = {
    cookies: await context.cookies(origins),
    origins: state.origins.filter(({ origin }) => origins.includes(origin)),
  };
  if (!studioOrigin) assertAuthCookiesPresent(session, config);

  await mkdir(sessionDirectory, { recursive: true, mode: 0o700 });
  persistStorageState(session, sessionFile(config));
}

export function configuredCourseKey(config: AppConfig): string {
  if (!config.courseKey) {
    throw new Error('Set COURSE_KEY in .env to a SOA course the test learner can open.');
  }
  return config.courseKey;
}

export async function requireLearnerSession(
  request: APIRequestContext,
  config: AppConfig,
): Promise<void> {
  try {
    if (!(await fetchSignedInUsername(request, config))) {
      throw new Error('The LMS did not return a signed-in user.');
    }
  } catch {
    throw new Error(
      'The LMS could not verify the SOA session. Check VPN access and sign in again if the session expired. A Studio session can be valid even when Learning needs a separate login.',
    );
  }
}
