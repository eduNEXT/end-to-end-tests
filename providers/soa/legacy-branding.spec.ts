import { checkA11y } from '../../src/a11y';
import { escapeRegExp, VIEWPORTS, viewportUse } from '../../src/config';

import { desktopHeader, expect, footer, mobileHeader, test } from './fixtures';

const assetsOrigin = 'https://assets.santanderopenacademy.com';
const logo = `${assetsOrigin}/images/logos/logo-soa.svg`;
const phoneLogo = `${assetsOrigin}/images/logos/logo-soa-mobile.svg`;
const logoSelector = 'nav > a.santander-header__logo > img';

test.describe('SOA legacy LMS branding', { tag: '@regression' }, () => {
  test.use(viewportUse(VIEWPORTS.desktop));

  test(
    'displays the SOA desktop logo and footer links',
    {
      annotation: [
        { type: 'soa_uat_id', description: 'LYF-01' },
        { type: 'soa_uat_id', description: 'LYF-15' },
      ],
    },
    async ({ legacyPage }) => {
      const desktopLogo = legacyPage.locator(desktopHeader).locator(logoSelector);
      await expect(desktopLogo).toBeVisible();
      await expect(desktopLogo).toHaveJSProperty('currentSrc', logo);
      await expect
        .poll(() => desktopLogo.evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);
      await expect(legacyPage.locator(mobileHeader)).toBeHidden();

      const soaFooter = legacyPage.locator(footer);
      await expect(soaFooter).toBeVisible();
      await expect(soaFooter.locator('img.footer__logo')).toHaveJSProperty('currentSrc', logo);
      for (const link of [
        ['general-conditions', 'legal/terms.html'],
        ['advice', 'legal/notice.html'],
        ['privacy', 'legal/privacy.html'],
        ['cookies', 'legal/cookies.html'],
        ['accessibility', 'accessibility.html'],
        ['support', 'support.html'],
      ] as const) {
        const [id, path] = link;
        await expect(soaFooter.locator(`#santander-footer-${id}`)).toHaveAttribute(
          'href',
          new RegExp(
            `^https://(?:soa\\.pre\\.universia\\.net|(?:www\\.)?santanderopenacademy\\.com)/[a-z-]+/${escapeRegExp(path)}$`,
            'i',
          ),
        );
      }
      await expect(
        soaFooter.locator('a[href="https://www.instagram.com/santanderopenacademy"]'),
      ).toBeVisible();
    },
  );

  test(
    'applies Santander fonts and loads the SOA stylesheets',
    {
      annotation: [
        { type: 'soa_uat_id', description: 'LYF-03' },
        { type: 'soa_uat_id', description: 'LYF-23' },
      ],
    },
    async ({ legacyPage }) => {
      await expect(legacyPage.locator('body')).toHaveCSS(
        'font-family',
        /^["']?Santander Micro["']?,/i,
      );
      await expect(legacyPage.getByRole('heading', { level: 1 }).first()).toHaveCSS(
        'font-family',
        /^["']?Santander\s*Headline["']?,/i,
      );

      const assets = await legacyPage.evaluate(async () => {
        const [micro, headline] = await Promise.all([
          document.fonts.load('400 16px "Santander Micro"'),
          document.fonts.load('400 16px "SantanderHeadline"'),
        ]);
        return {
          fontFaces: [micro.length, headline.length],
          stylesheets: Array.from(document.styleSheets, (sheet) => sheet.href),
        };
      });
      expect(assets.fontFaces[0], 'Santander Micro webfont').toBeGreaterThan(0);
      expect(assets.fontFaces[1], 'SantanderHeadline webfont').toBeGreaterThan(0);
      for (const name of ['soa-header', 'soa-footer']) {
        expect(assets.stylesheets).toEqual(
          expect.arrayContaining([
            expect.stringMatching(new RegExp(`/css/${name}(?:\\.[a-f0-9]+)?\\.css(?:\\?|$)`)),
          ]),
        );
      }
    },
  );

  test('a11y: SOA legacy header and footer', async ({ legacyPage }) => {
    await checkA11y(legacyPage, { include: desktopHeader, label: 'soa-header' });
    await checkA11y(legacyPage, { include: footer, label: 'soa-footer' });
  });
});

test.describe('SOA legacy LMS mobile navigation', { tag: '@regression' }, () => {
  test.use(viewportUse(VIEWPORTS.phone));

  test(
    'uses the mobile logo and opens and closes the navigation',
    { annotation: { type: 'soa_uat_id', description: 'LYF-14' } },
    async ({ legacyPage }) => {
      const header = legacyPage.locator(mobileHeader);
      const mobileLogo = header.locator(logoSelector);
      const toggle = header.locator('button[data-dropdown="mobileDialog"]');

      await expect(legacyPage.locator(desktopHeader)).toBeHidden();
      await expect(mobileLogo).toBeVisible();
      await expect(mobileLogo).toHaveJSProperty('currentSrc', phoneLogo);
      await expect
        .poll(() => mobileLogo.evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    },
  );
});
