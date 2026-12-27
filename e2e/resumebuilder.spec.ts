import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

test.use({
  channel: 'chromium',
  launchOptions: {
    args: [
      '--host-resolver-rules=MAP freeqrcode.tools 127.0.0.1',
      '--no-proxy-server',
      '--unsafely-treat-insecure-origin-as-secure=http://freeqrcode.tools:3100',
    ],
  },
});

const MARKER = 'Zqx E2e Person';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('qrs_cookie_consent', 'rejected');
  });
});

async function createAndOpenResume(page: import('@playwright/test').Page) {
  await page.goto('/resume-builder/app');
  await page
    .getByRole('button', { name: /Create a resume/ })
    .first()
    .click();
  await expect(page.getByLabel('Full name')).toBeVisible({ timeout: 20_000 });
}

async function clickDocx(page: import('@playwright/test').Page) {
  const floating = page.getByRole('button', { name: 'Download', exact: true });
  if (await floating.isVisible().catch(() => false)) await floating.click();
  await page.getByRole('button', { name: 'DOCX', exact: true }).last().click();
}

async function showPreview(page: import('@playwright/test').Page) {
  const tab = page.getByRole('tab', { name: 'Preview' });
  if (await tab.isVisible().catch(() => false)) await tab.click();
}

test.describe('Resume Builder', () => {
  test('landing renders with guides section linking the SEO pages', async ({ page }) => {
    await page.goto('/resume-builder');
    await expect(page).toHaveTitle(/Free Resume Builder/);
    await expect(page.locator('h1')).toContainText('Free resume builder');
    await expect(page.getByRole('link', { name: /Nurse resume template/ })).toBeVisible();
    await page.getByRole('link', { name: /Nurse resume template/ }).click();
    await expect(page.locator('h1')).toContainText('Nurse resume template');
  });

  test('SEO role page carries Article + FAQ schema and a template card', async ({ page }) => {
    await page.goto('/resume-builder/resume-templates/nurse');
    await expect(page.getByText('What employers look for')).toBeVisible();
    await expect(page.getByText('Recommended template:')).toBeVisible();
    const ldTypes = await page.evaluate(() => {
      const out: string[] = [];
      document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
        try {
          const j = JSON.parse(s.textContent || '{}');
          if (j['@type']) out.push(j['@type']);
        } catch {}
      });
      return out;
    });
    expect(ldTypes).toContain('Article');
    expect(ldTypes).toContain('FAQPage');
    expect(ldTypes).toContain('BreadcrumbList');
  });

  test('unknown SEO slug returns 404', async ({ page }) => {
    const res = await page.goto('/resume-builder/resume-templates/definitely-not-a-role');
    expect(res?.status()).toBe(404);
  });

  test('gallery lists 59 templates and starting one opens the editor', async ({ page }) => {
    await page.goto('/resume-builder/templates');
    await expect(page.getByText(/of 59 templates/)).toBeVisible({ timeout: 20_000 });
    await page
      .getByRole('button', { name: /Use this template/ })
      .first()
      .click();
    await expect(page.getByRole('button', { name: 'Open', exact: true }).first()).toBeVisible({
      timeout: 20_000,
    });
    await page.getByRole('button', { name: 'Open', exact: true }).first().click();
    await expect(page.getByLabel('Full name')).toBeVisible({ timeout: 20_000 });
  });

  test('create, edit, preview and reload persistence', async ({ page }) => {
    await createAndOpenResume(page);
    await page.getByLabel('Full name').fill(MARKER);
    await showPreview(page);
    await expect(page.locator('#resume-preview-root')).toContainText(MARKER, { timeout: 15_000 });
    await expect(page.getByText(/Saved locally at/)).toBeVisible({ timeout: 15_000 });
    await page.goto('/resume-builder/app');
    await expect(page.getByText(MARKER)).toBeVisible({ timeout: 15_000 });
    await page.reload();
    await expect(page.getByText(MARKER)).toBeVisible({ timeout: 15_000 });
  });

  test('resume content never leaves the browser over the network', async ({ page }) => {
    test.setTimeout(90_000);
    const leaks: string[] = [];
    page.on('request', (req) => {
      const body = req.postData() || '';
      if (body.includes('Zqx') || decodeURIComponent(req.url()).includes('Zqx')) {
        leaks.push(`${req.method()} ${req.url()}`);
      }
    });
    await createAndOpenResume(page);
    await page.getByLabel('Full name').fill(MARKER);
    await page.waitForTimeout(2_500);
    const downloadPromise = page.waitForEvent('download', { timeout: 60_000 });
    await clickDocx(page);
    await downloadPromise;
    expect(leaks).toEqual([]);
  });

  test('DOCX export downloads a real Word file', async ({ page }) => {
    test.setTimeout(90_000);
    await createAndOpenResume(page);
    await page.getByLabel('Full name').fill(MARKER);
    const downloadPromise = page.waitForEvent('download', { timeout: 60_000 });
    await clickDocx(page);
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.docx$/);
    const path = await download.path();
    expect(path).toBeTruthy();
  });

  test('print pipeline produces a selectable-text PDF with the name first', async ({ page }) => {
    await createAndOpenResume(page);
    await page.getByLabel('Full name').fill(MARKER);
    await showPreview(page);
    await expect(page.locator('#resume-preview-root')).toContainText(MARKER, { timeout: 15_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: '@page { size: A4; margin: 0; }' });
    await page.emulateMedia({ media: 'print' });
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    expect(pdf.subarray(0, 4).toString('latin1')).toBe('%PDF');
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const doc = await pdfjs.getDocument({ data: new Uint8Array(pdf) }).promise;
    let text = '';
    for (let i = 1; i <= doc.numPages; i++) {
      const p = await doc.getPage(i);
      const tc = await p.getTextContent();
      text += tc.items.map((it) => ('str' in it ? it.str : '')).join('\n') + '\n';
    }
    expect(text).toContain(MARKER);
    const firstLine =
      text
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)[0] || '';
    expect(firstLine).toContain(MARKER);
  });

  test('photo upload and crop save', async ({ page }) => {
    await createAndOpenResume(page);
    const shot = await page.screenshot();
    await page
      .locator('input[aria-label="Choose a photo file"]')
      .setInputFiles({ name: 'portrait.png', mimeType: 'image/png', buffer: shot });
    await expect(page.getByText(/Photo added/)).toBeVisible({ timeout: 20_000 });
    await page.getByRole('button', { name: 'Save crop' }).click();
    await expect(page.getByText(/Crop saved/)).toBeVisible({ timeout: 20_000 });
  });

  test('job tracker adds an application card', async ({ page }) => {
    await page.goto('/resume-builder/tracker');
    await page.getByLabel('Company').fill('E2E Example Ltd');
    await page.getByLabel('Role').fill('Support Specialist');
    await page.getByRole('button', { name: 'Add application' }).click();
    await expect(page.getByText('E2E Example Ltd', { exact: true })).toBeVisible({
      timeout: 10_000,
    });
  });

  test('a Phase 11 template (Arc & Steel) renders its sample and opens in the editor', async ({ page }) => {
    await page.goto('/resume-builder/templates');
    await expect(page.getByText(/of 59 templates/)).toBeVisible({ timeout: 20_000 });
    const card = page.locator('article', { has: page.getByRole('heading', { name: 'Arc & Steel' }) });
    await expect(card).toContainText('Derek Boone', { timeout: 20_000 });
    await expect(card).toContainText('Welder / Fabricator');
    await card.getByRole('button', { name: /Use this template/ }).click();
    await expect(page.getByRole('button', { name: 'Open', exact: true }).first()).toBeVisible({
      timeout: 20_000,
    });
    await page.getByRole('button', { name: 'Open', exact: true }).first().click();
    await expect(page.getByLabel('Full name')).toBeVisible({ timeout: 20_000 });
    await page.getByLabel('Full name').fill(MARKER);
    await showPreview(page);
    await expect(page.locator('#resume-preview-root')).toContainText(MARKER, { timeout: 15_000 });
  });

  test('reference sheet builder: build, add a referee, DOCX downloads', async ({ page }) => {
    test.setTimeout(90_000);
    await createAndOpenResume(page);
    await page.getByLabel('Full name').fill(MARKER);
    const panel = page.locator('div', { has: page.getByRole('heading', { name: 'Reference sheet' }) }).last();
    await panel.getByRole('button', { name: /Build from my resume/ }).click();
    await expect(page.locator('.rb-refsheet-page')).toContainText(MARKER, { timeout: 15_000 });
    await panel.getByRole('button', { name: 'Add a referee' }).click();
    await panel.getByLabel('Name', { exact: true }).fill('Ref E2e Person');
    await panel.getByLabel('Role / relationship').fill('Manager, Example Co');
    await expect(page.locator('.rb-refsheet-page')).toContainText('Ref E2e Person', { timeout: 15_000 });
    await expect(page.locator('.rb-refsheet-page')).toContainText('Manager, Example Co');
    const downloadPromise = page.waitForEvent('download', { timeout: 60_000 });
    await panel.getByRole('button', { name: 'DOCX', exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('reference-sheet.docx');
  });

  test('thank-you letter builder: starter from resume facts, DOCX downloads', async ({ page }) => {
    test.setTimeout(90_000);
    await createAndOpenResume(page);
    await page.getByLabel('Full name').fill(MARKER);
    const panel = page
      .locator('div', { has: page.getByRole('heading', { name: 'Thank-you letter' }) })
      .last();
    await panel.getByLabel('Role').fill('Senior Nurse');
    await panel.getByLabel('Company').fill('Example Trust');
    await panel.getByRole('button', { name: 'Generate starter letter' }).click();
    await expect(page.locator('.rb-thankyou-page')).toContainText('Thank you for', { timeout: 15_000 });
    await expect(page.locator('.rb-thankyou-page')).toContainText('Senior Nurse');
    await expect(page.locator('.rb-thankyou-page')).toContainText(MARKER);
    const downloadPromise = page.waitForEvent('download', { timeout: 60_000 });
    await panel.getByRole('button', { name: 'DOCX', exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('thank-you-letter.docx');
  });


  test('works offline after first load (service worker)', async ({ page, context }) => {
    await page.goto('/resume-builder/app');
    await expect(page.getByRole('button', { name: /Create a resume/ }).first()).toBeVisible({
      timeout: 20_000,
    });
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker?.controller, undefined, {
      timeout: 30_000,
    });
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('button', { name: /Create a resume/ }).first()).toBeVisible({
      timeout: 20_000,
    });
    await context.setOffline(false);
  });

  for (const path of [
    '/resume-builder',
    '/resume-builder/templates',
    '/resume-builder/resume-templates/nurse',
    '/resume-builder/guides/ats-resume-guide',
    '/resume-builder/app',
  ]) {
    test(`axe: zero critical/serious violations on ${path}`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBeLessThan(400);
      await expect(page.locator('main').first()).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
        .analyze();
      const bad = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(
        bad,
        bad
          .map((v) => `[${v.impact}] ${v.id}: ${v.description} (nodes: ${v.nodes.length})`)
          .join('\n')
      ).toEqual([]);
    });
  }
});
