# SOA Verawood UAT tests

These Playwright specs cover the first set of SOA customizations from the
[Verawood UAT plan](https://docs.google.com/spreadsheets/d/1_BECVdWDPEz7Cg2SOwwmFB0h7ptL3k1R87Q_M_PQ-LQ/edit?gid=865292303#gid=865292303)
and the [SOA migration backlog](https://github.com/eduNEXT/soa-migration-backlog/issues/15).
The Playwright reports carry the same case IDs as `soa_uat_id` annotations.

## Run against SOA

Use the normal repo-root `.env` for the target. Set `LMS_BASE_URL` and
`APPS_BASE_URL` to the SOA environment, and keep existing entries if
`CUSTOM_TEST_DIRS` already contains other paths.

```dotenv
CUSTOM_TEST_DIRS=providers/soa
```

Set `COURSE_KEY` to the key of a published SOA test course to include LYF-07.
No test account is needed for these specs.

```sh
npx playwright test --project=smoke/providers-soa --project=regression/providers-soa
```

Add `--list` to check discovery without contacting the target.

## First-pass coverage

| UAT IDs                | Assertions                                                                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SOA-17-01, SOA-24-02   | The public Learning configuration exposes SOA desktop and mobile logos, the favicon, and the approved marketing and app origins.                           |
| LYF-06, LYF-07, LYF-08 | LMS redirect responses send users to the marketing site, catalog, course About destination and programs dashboard. Requests stop at the redirect response. |
| LYF-01, LYF-14, LYF-15 | Legacy desktop and mobile branding, mobile menu interaction, and legal, support and representative social links.                                           |
| LYF-03, LYF-23         | Legacy LMS typography, webfont loading and header/footer stylesheets. The color palette and MFE assets still need coverage on signed-in pages.             |

The browser cases tentatively use the LMS's legacy 404 document because the
public root redirects to the marketing site. Confirm that the target serves the
branded 404 before using these cases as release evidence. Where SSO protects
the legacy chrome, use a dedicated test identity through the suite's auth
extension before enabling those browser cases for that environment. Signed-in
Learning, Studio, enrollment and certificate journeys require separate coverage.

## Interactive SSO

Connect to the VPN and set the SOA pre LMS and Apps URLs in the existing
`.env`. Set `COURSE_KEY` to a published course that your dedicated SOA test
learner can open. If Learning uses a separate origin or path, set
`LEARNING_MFE_URL` to its base URL.

```sh
npm run test:soa:login
npm run test:soa:learner
```

The first command opens Chromium on the Learning course and lets you complete
SSO and MFA in the browser. It saves the session after the course home loads
and the LMS confirms the signed-in user. The state for that LMS is stored in
the gitignored `.private/soa/` directory. Keep it local because it contains
session cookies. The interactive project runs without screenshots, traces, or
video.

The second command opens the configured course using the saved session
and checks the LMS access decision. For the course-home portion of ACC-01,
use a learner enrolled in the course set in `COURSE_KEY` and run
`npm run test:soa:enrolled`. That case also requires the LMS to report an
active enrollment. Renew the saved session if it expires or you change
environments.

After a Learning run, `npm run report` opens the HTML report for the latest
Playwright run in `playwright-report/`. The report covers the checks that ran in
that invocation.

### Optional Studio entry point

Set `CMS_BASE_URL=https://studio.learning.pre.universia.net` in `.env` for
SOA pre and run:

```sh
npm run test:soa:login:studio
```

This opens Chromium at Studio's `/login` and saves the session after Studio
confirms the signed-in user. This command can capture a session before
`COURSE_KEY` is set. When you are ready to check whether the Studio login also
grants access to Learning, set the course key and run
`npm run test:soa:learner`. Both login commands replace the saved session for
the same LMS.

## Authenticated Learning and Studio UAT

After capturing the session through Studio, run the UAT checks:

```sh
npm run test:soa:uat
npm run report
```

Use the same configuration with a single project to select one surface,
for example:

```sh
npx playwright test --config=providers/soa/playwright.learner.config.ts --project=soa-studio --grep @soa-uat
```

Browser tests attach a screenshot to the HTML report at the end of each test,
including passing tests. Screenshot files are also available under
`test-results/soa-learner/`.

These checks reuse the saved session and the course in `COURSE_KEY`. The
Studio checks also require access to edit that course.

| UAT IDs                        | Coverage in the authenticated run                                                                              |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| LYF-01, LYF-02, LYF-14, LYF-15 | Learning desktop and mobile navigation and legal links. Studio course editor header, footer and mobile logo.   |
| LYF-03, LYF-23                 | Learning primary brand token, font family and stylesheets.                                                     |
| LYF-04, LYF-17, LYF-18, LYF-19 | Course outline and progress render, selected legacy links are absent, and the mobile outline opens on request. |
| LYF-21, LYF-22, SOA-24-04      | Learning GTM container, current cookie locale and profiling script preload.                                    |
| CER-05                         | The signed-in LMS endpoint returns the resolved certificate completion rule.                                   |

The checks cover only the referenced portions of each UAT case. The separate
`test:soa:enrolled` command still covers the enrolled course-home portion of
ACC-01. Portal redirects, SSO and logout journeys, certificate issuance and DNI,
and cases that require a graded or licensed course fixture are outside this run.

### Full UAT inventory

The authenticated report includes the [108-case migration inventory](https://github.com/eduNEXT/soa-migration-backlog/issues/15).
Each case appears in an executable check, the pending plan, or both when a
check covers only part of the original case.

```sh
npm run test:soa:pending
npm run report
```

This command generates an offline report for the cases marked **Pending** or
**Partial coverage**. Expand a case to see its UAT ID, its source Markdown and
the prerequisites for the remaining checks. Playwright lists these entries as
skipped. Run `npm run test:soa:uat` to include the executable Learning and
Studio checks with the pending entries in a single report.

The executable checks also cover the encoded Learning unit route (ACC-06),
browser language cookie restoration (SOA-22-01), certificate rule responses
(CER-05), LMS and Studio cookie flags (part of SEG-01), and the LMS and Studio
health endpoints (part of SOA-26-07).

Use a fresh saved Studio session for authenticated checks. If the LMS
session check returns HTTP 401, the affected browser tests appear as skipped
with instructions to run `npm run test:soa:login:studio` again. Studio's
separate session, anonymous checks and the pending inventory can still be
reported.
