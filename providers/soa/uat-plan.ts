/** Case IDs and titles from the SOA Verawood UAT plan. */
export const uatFeatures = [
  {
    source: '16-azure-ad-admin-permissions.md',
    needs:
      'Approved Azure AD SAML administrator and non-staff Keycloak identities, with permission evidence.',
    cases: [
      ['AUT-04', 'SAML grants admin roles', 'pending'],
      ['AUT-05', 'Keycloak keeps learner permissions', 'pending'],
    ],
  },
  {
    source: '16-dual-login.md',
    needs:
      'Dedicated Keycloak identities and a fresh Chrome session for student, Studio and cross-host sign-out journeys.',
    cases: [
      ['AUT-01', 'New student via SSO', 'pending'],
      ['AUT-02', 'Returning student via SSO', 'pending'],
      [
        'AUT-03',
        'Studio sign-in',
        'partial',
        'Studio session reuse is covered. Run the signed-out Studio entry and dedicated authentication-host journey.',
      ],
      ['AUT-06', 'Sign-out across hosts', 'pending'],
      ['AUT-07', 'Direct login and registration links', 'pending'],
    ],
  },
  {
    source: '17-marketing-site-urls.md',
    needs:
      'Reachable SOA portal and marketing site with approved target URLs. The public smoke suite only checks configuration and the first redirect response.',
    cases: [
      ['SOA-17-01', 'Runtime portal configuration', 'pending'],
      ['SOA-17-02', 'Course-specific portal URL', 'pending'],
    ],
  },
  {
    source: '17-pending-course-enrollment.md',
    needs:
      'Approved SOA OAuth client, disposable existing and new Keycloak identities, and a dedicated honor-mode course.',
    cases: [
      ['INS-01', 'Acquire the service token', 'pending'],
      ['INS-02', 'Enroll an existing learner twice', 'pending'],
      ['INS-03', 'Recognize a missing Open edX account', 'pending'],
      ['INS-04', 'Register an enrollment pending sign-in', 'pending'],
      ['INS-05', 'Convert pending enrollment', 'pending'],
      ['INS-06', 'Open the course after enrollment', 'pending'],
    ],
  },
  {
    source: '18-learning-course-access.md',
    needs:
      'Dedicated enrolled, unenrolled and staff accounts and reachable login and SOA marketing destinations for the relevant branch.',
    cases: [
      [
        'ACC-01',
        'Authorized course and unit links',
        'partial',
        'Course home with an enrolled fixture is opt-in via test:soa:enrolled. The direct-unit decision path is still pending.',
      ],
      ['ACC-02', 'Confirmed denial redirects to SOA', 'pending'],
      ['ACC-03', 'Sign in with the original destination', 'pending'],
      ['ACC-04', 'Staff access without enrollment', 'pending'],
      ['ACC-05', 'Metadata timeout and retry', 'pending'],
      ['ACC-06', 'Encoded course ID', 'automated'],
      ['SOA-18-01', 'Slow marketing navigation', 'pending'],
    ],
  },
  {
    source: '19-eox-core-user-apis.md',
    needs:
      'Authorized eox-core clients and disposable users in stage or pre for write and deletion checks.',
    cases: [
      ['USR-01', "Change an existing user's email", 'pending'],
      ['USR-02', 'Reject email conflicts and unknown users', 'pending'],
      ['USR-03', 'Update the full name', 'pending'],
      ['USR-04', 'Delete and recreate a disposable user', 'pending'],
      ['USR-05', 'Reject a non-staff caller', 'pending'],
    ],
  },
  {
    source: '20-async-progress-tracking.md',
    needs:
      'Enrolled test learner, known course progress, and read access to aggregation jobs and Kafka.',
    cases: [
      ['PRO-01', 'Scheduled aggregation and cleanup', 'pending'],
      ['PRO-02', 'Aggregate progress at all four levels', 'pending'],
    ],
  },
  {
    source: '20-complementary-kafka-events.md',
    needs:
      'Dedicated course and learner, permission for the event-producing actions, and Kafka consumer access.',
    cases: [
      ['EVT-01', 'Enrollment event', 'pending'],
      ['EVT-02', 'Certificate creation event', 'pending'],
      ['EVT-03', 'Certificate change or revocation event', 'pending'],
      ['EVT-04', 'Catalog change event', 'pending'],
      ['SOA-20-01', 'Tracking format routing', 'pending'],
    ],
  },
  {
    source: '20-kafka-event-bus.md',
    needs:
      'Approved read access to the environment events and analytics topics and the SOA consumer.',
    cases: [
      ['PRO-03', 'JSON decoded without Schema Registry', 'pending'],
      ['PRO-04', 'Progress routed to both topics', 'pending'],
    ],
  },
  {
    source: '21-issued-certificate-name.md',
    needs:
      'Two disposable certificate holders and approved access to the eox-core and Keycloak update flows.',
    cases: [['CER-04', 'Refresh the name through API and SSO', 'pending']],
  },
  {
    source: '21-learning-certificate-status.md',
    needs:
      'Passing learners on both sides of the completion threshold and synthetic DNI verification fixtures.',
    cases: [
      ['CER-06', 'Explain remaining completion', 'pending'],
      ['CER-11', 'Verify identity from Progress', 'pending'],
    ],
  },
  {
    source: '21-minimum-certificate-completion.md',
    needs:
      'Certificate-enabled test course, known completions and grades, and instructor controls for the applicable case.',
    cases: [
      ['CER-05', 'Resolved rule API', 'automated'],
      ['CER-07', 'Manual request below the minimum', 'pending'],
      ['CER-08', 'Issue at the completion threshold', 'pending'],
      ['CER-09', 'Rule precedence', 'pending'],
      ['CER-10', 'Exemptions', 'pending'],
    ],
  },
  {
    source: '21-soa-certificate-template.md',
    needs: 'Issued certificate with known course metadata and approved synthetic DNI test data.',
    cases: [
      ['CER-01', 'Branded certificate preview', 'pending'],
      ['CER-02', 'Gate downloads on DNI verification', 'pending'],
      ['CER-03', 'Use the verification environment for the served certificate', 'pending'],
    ],
  },
  {
    source: '22-language-cookie.md',
    needs:
      'Signed-in account with a stored locale and access to the relevant LMS and MFE surfaces.',
    cases: [
      ['SOA-22-01', 'Correct a stale cookie', 'automated'],
      [
        'LYF-22',
        'HTML language on initial render',
        'partial',
        'Learning maps the cookie on render. Verify the equivalent on Studio.',
      ],
    ],
  },
  {
    source: '22-language-preference-api.md',
    needs: 'SOA admin token and non-admin test identity, plus a disposable learner.',
    cases: [
      ['IDI-03', 'Read and change the locale as an admin', 'pending'],
      ['IDI-04', 'Reject unauthorized changes', 'pending'],
    ],
  },
  {
    source: '22-sso-language.md',
    needs:
      'Fresh Keycloak identities with the supported locales and permission to change their IdP language.',
    cases: [
      ['IDI-01', 'Apply the language mapping', 'pending'],
      ['IDI-02', 'Apply a changed IdP preference', 'pending'],
    ],
  },
  {
    source: '23-private-paths.md',
    needs:
      'Approved environment host matrix and authorized service clients for representative allowed and blocked routes.',
    cases: [
      ['API-01', 'Blocked LMS groups', 'pending'],
      ['API-02', 'Blocked routes on extra hosts', 'pending'],
      ['API-03', 'Base paths and descendants', 'pending'],
      ['API-04', 'Allowed service routes', 'pending'],
      ['API-05', 'Studio host rule scope', 'pending'],
    ],
  },
  {
    source: '24-custom-translations.md',
    needs:
      'Spanish test sessions for both locales, certificate/access fixtures and the effective build catalogs.',
    cases: [
      ['LYF-10', 'Localized SOA strings', 'pending'],
      ['SOA-24-03', 'Migration catalog provenance', 'pending'],
    ],
  },
  {
    source: '24-gtm-and-learning-document.md',
    needs:
      'Approved consent and analytics environment plus the remaining configured MFE and iframe surfaces.',
    cases: [
      [
        'LYF-21',
        'Load the intended GTM container',
        'partial',
        'Learning GTM is covered. Verify the other configured MFEs, consent and embedded Discussions.',
      ],
      [
        'SOA-24-04',
        'Learning boot document and profiling script',
        'partial',
        'Learning locale and profiling preload tag are covered. Verify the asset request and approved integration behavior.',
      ],
    ],
  },
  {
    source: '24-learning-outline-units.md',
    needs:
      'Authorized course fixture with graded subsections, supplemental materials, and configured license for applicable cases.',
    cases: [
      [
        'LYF-04',
        'Course outline baseline',
        'partial',
        'Learning outline and mobile unit navigation passed. Compare the full layout with the approved baseline.',
      ],
      ['LYF-05', 'Hide question counts', 'pending'],
      [
        'LYF-17',
        'Remove unwanted widgets and actions',
        'partial',
        'Selected course-home tool links are checked. Verify each removed widget, notification, bookmark and discussion control.',
      ],
      [
        'LYF-18',
        'Progress link cleanup',
        'partial',
        'The available fixture checks Progress and selected absent links. Validate the complete retired link set with a reference fixture.',
      ],
      ['LYF-19', 'Mobile outline starts closed', 'automated'],
      ['LYF-20', 'Course license remains visible', 'pending'],
    ],
  },
  {
    source: '24-mfe-selection.md',
    needs:
      'Candidate image inventory and appropriately authorized accounts for all configured MFEs; the retired routes need a dedicated browser check.',
    cases: [
      ['SOA-24-01', 'Enabled apps resolve and load', 'pending'],
      ['LYF-09', 'Account and Profile ownership', 'pending'],
    ],
  },
  {
    source: '24-soa-branding.md',
    needs:
      'Branded MFE and legacy LMS pages plus an approved asset and theme baseline across environments.',
    cases: [
      [
        'LYF-03',
        'Brand colors and typography',
        'partial',
        'Learning token and typography checks passed. Add the legacy palette and fonts comparison.',
      ],
      [
        'LYF-23',
        'Brand asset delivery',
        'partial',
        'Learning stylesheets are covered. Verify the fonts and legacy asset responses across both surfaces.',
      ],
      ['SOA-24-02', 'Public UI runtime configuration', 'pending'],
    ],
  },
  {
    source: '24-soa-header-footer.md',
    needs:
      'Appropriate roles across affected MFEs and legacy LMS, approved localized destinations and a disposable session for sign-out.',
    cases: [
      [
        'LYF-01',
        'Shared navigation on learner surfaces',
        'partial',
        'Learning is covered. Check Gradebook, ORA Grading, Communications and legacy LMS.',
      ],
      [
        'LYF-02',
        'Studio-specific header',
        'partial',
        'Studio branding passed at both viewports. Check the Content, Settings and Tools menu journeys.',
      ],
      ['LYF-11', 'Explore localizes its links', 'pending'],
      ['LYF-12', 'Language selector destinations', 'pending'],
      ['LYF-13', 'Session menu sign-out', 'pending'],
      [
        'LYF-14',
        'Mobile navigation',
        'partial',
        'Learning mobile navigation passed. Check the branded legacy LMS mobile view.',
      ],
      [
        'LYF-15',
        'Footer legal, support and social links',
        'partial',
        'Learning legal links and Studio footer visibility passed. Check all destinations and the prefooter across all surfaces.',
      ],
      ['LYF-16', 'Legacy header cleanup', 'pending'],
    ],
  },
  {
    source: '24-soa-site-redirects.md',
    needs:
      'Reachable SOA destinations. The optional public smoke suite only checks the initial redirect responses.',
    cases: [
      ['LYF-06', 'Public landing and catalog', 'pending'],
      ['LYF-07', 'Legacy course about page', 'pending'],
      ['LYF-08', 'Legacy learner dashboards', 'pending'],
    ],
  },
  {
    source: '25-authored-content-sanitization.md',
    needs:
      'Isolated course and library, authorized standard/trusted authors and approved defensive regression fixtures.',
    cases: [
      ['SEG-04', 'Asset handling across authoring surfaces', 'pending'],
      ['SEG-05', "Standard author's HTML policy", 'pending'],
      ['SEG-06', 'Trusted-author policy', 'pending'],
      ['SEG-07', 'Approved external integrations', 'pending'],
      ['SEG-12', 'Allow compatible authored styling', 'pending'],
    ],
  },
  {
    source: '25-discussion-topic-filtering.md',
    needs: 'Authorized course with distinct cohorts/category fixtures and known topic visibility.',
    cases: [['PLA-02', 'Return topics for the selected scope', 'pending']],
  },
  {
    source: '25-forum-api-permissions.md',
    needs:
      'Forum-enabled test course with dedicated role fixtures and candidate package provenance.',
    cases: [['SEG-13', 'Covered package and permitted discussion access', 'pending']],
  },
  {
    source: '25-jwt-logout-revocation.md',
    needs: 'Disposable learner and approved session-revocation integration environment.',
    cases: [['SEG-02', 'End access when signing out', 'pending']],
  },
  {
    source: '25-legacy-js-dependencies.md',
    needs:
      'Legacy LMS/Studio fixtures and a course unit with formulas, plus resolved asset versions.',
    cases: [['SEG-10', 'Verify libraries and normal interactions', 'pending']],
  },
  {
    source: '25-mfe-axios.md',
    needs:
      'Resolved dependency manifests or SBOMs for the deployed MFE image and authenticated smoke access.',
    cases: [['SEG-11', 'Dependency versions meet the policy', 'pending']],
  },
  {
    source: '25-notification-escaping.md',
    needs: 'Isolated test course, approved notification fixture and rendering evidence.',
    cases: [['SEG-09', 'Display user content as text', 'pending']],
  },
  {
    source: '25-pdfjs.md',
    needs:
      'PDF textbook fixture and resolved viewer version or approved defensive regression evidence.',
    cases: [['SEG-03', 'PDF viewer compatibility and release provenance', 'pending']],
  },
  {
    source: '25-platform-security-backport.md',
    needs:
      'Candidate Open edX source revision and approved regression results for the backport fixes.',
    cases: [['SEG-14', 'Confirm equivalent fixes in Verawood', 'pending']],
  },
  {
    source: '25-profile-image-orientation.md',
    needs:
      'Supported profile-image upload surface and disposable test account or equivalent platform regression result.',
    cases: [['PLA-03', 'Retain orientation while removing EXIF', 'pending']],
  },
  {
    source: '25-repr-recursion.md',
    needs: 'Candidate platform source revision and object representation regression results.',
    cases: [['PLA-01', 'Platform representation remains finite', 'pending']],
  },
  {
    source: '25-safe-course-import.md',
    needs:
      'Disposable Studio course in an isolated environment and approved import regression evidence.',
    cases: [['SEG-08', 'Course import integrity', 'pending']],
  },
  {
    source: '25-secure-cookies.md',
    needs:
      'Approved HTTPS access to all affected services, including Superset, and evidence of the session and CSRF cookie flags.',
    cases: [
      [
        'SEG-01',
        'Cookie attributes after sign-in',
        'partial',
        'Session and CSRF flags for LMS and Studio are automated. Superset evidence is still pending.',
      ],
    ],
  },
  {
    source: '26-openedx-runtime-settings.md',
    needs: 'Approved rendered config and image evidence for auth, storage and runtime settings.',
    cases: [
      ['SOA-26-06', 'Verify rendered settings against the target', 'pending'],
      [
        'SOA-26-07',
        'Smoke-test configured services',
        'partial',
        'LMS/Studio health and Learning navigation are automated. Verify fixture asset delivery in both services.',
      ],
    ],
  },
  {
    source: '26-platform-plugin-compatibility.md',
    needs:
      'Candidate image dependencies and the existing plugin integration suite with its supported test settings.',
    cases: [
      ['SOA-26-03', 'Verify runtime requirements', 'pending'],
      ['SOA-26-04', 'Verify plugin integration tests', 'pending'],
    ],
  },
  {
    source: '26-platform-plugin-image-install.md',
    needs:
      'Read access to candidate image digests, package metadata, build log and service startup evidence.',
    cases: [
      ['SOA-26-01', 'Verify package installation from the build context', 'pending'],
      ['SOA-26-02', 'Load the plugin in the service entry points', 'pending'],
    ],
  },
  {
    source: '26-platform-plugin-settings.md',
    needs:
      'Effective rendered settings and fixture evidence for the locale mapping and certificate creation filter.',
    cases: [['SOA-26-05', 'Validate effective settings and filter composition', 'pending']],
  },
] as const;
