import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const production = 'https://openopthub.github.io';
const metaBench = `${production}/MetaBench/`;
const pages = {
  '/': 'Advancing optimization through open science.',
  '/projects/': 'OpenOptHub projects',
  '/ecosystem/': 'Research ecosystem',
  '/research/': 'Research in the open',
  '/about/': 'Open Optimization Hub',
  '/contribute/': 'Contribute to OpenOptHub',
  '/updates/': 'Research updates',
} as const;

for (const [path, heading] of Object.entries(pages)) {
  test(`direct navigation and refresh on ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${production}${path}`);
    expect((await page.reload())?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });
}

test('links the main navigation and skips to the main landmark', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  const nav = page.getByRole('navigation', { name: 'Main navigation', exact: true });
  for (const label of ['Projects', 'Ecosystem', 'Research', 'About', 'Contribute', 'Home']) {
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page');
  }
  await page.getByRole('link', { name: 'All updates' }).click();
  await expect(page).toHaveURL(/\/updates\/$/);
});

test('opens, closes, and follows links in the mobile menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByLabel('Site menu');
  const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(nav).toBeHidden();
  await menu.click();
  await expect(nav).toBeVisible();
  await nav.getByRole('link', { name: 'Research' }).focus();
  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await nav.getByRole('link', { name: 'Research' }).click();
  await expect(page).toHaveURL(/\/research\/$/);
});

test('keeps MetaBench links exact and works without upstream requests', async ({ page }) => {
  const outsideRequests: string[] = [];
  await page.route('https://**/*', (route) => {
    outsideRequests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Explore MetaBench', exact: true })).toHaveAttribute('href', metaBench);
  const panel = page.getByRole('article', { name: 'MetaBench' });
  await expect(panel.getByRole('link', { name: 'Visit MetaBench' })).toHaveAttribute('href', metaBench);
  await expect(panel.getByRole('link', { name: 'MetaBench on GitHub' })).toHaveAttribute('href', 'https://github.com/OpenOptHub/MetaBench');
  await expect(panel.getByRole('link', { name: 'Methodology' })).toHaveAttribute('href', `${metaBench}metabench/methodology/`);
  await expect(panel.getByRole('link', { name: 'Datasets' })).toHaveAttribute('href', `${metaBench}metabench/datasets/`);
  await expect(panel.getByText('Pilot dataset', { exact: true })).toBeVisible();
  await expect(panel.getByRole('img')).toBeVisible();
  await expect.poll(() => panel.getByRole('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  expect(outsideRequests).toEqual([]);
});

test('follows the operating system theme until a visitor chooses a persistent theme', async ({ page }) => {
  await page.goto('/');
  const switchToLight = page.getByRole('button', { name: 'Switch to light theme' });
  const switchToDark = page.getByRole('button', { name: 'Switch to dark theme' });
  await expect(switchToLight).toBeEnabled();
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(switchToDark).toBeVisible();
  await switchToDark.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/projects/');
  await expect(switchToLight).toBeVisible();
  await switchToLight.click();
  await page.reload();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(switchToDark).toBeVisible();
});

test('pauses the illustration on demand and defaults to paused with reduced motion', async ({ page }) => {
  await page.goto('/');
  const figure = page.locator('[data-landscape]');
  const plot = figure.getByRole('img', { name: 'Simulated optimization landscape' });
  await expect(figure).toHaveAttribute('data-motion', 'running');
  const agentPosition = () => plot.locator('.trail-agent').first().evaluate((agent: SVGCircleElement) => {
    const matrix = agent.getCTM();
    return matrix && [matrix.e, matrix.f];
  });
  const initialPosition = await agentPosition();
  expect(initialPosition).not.toBeNull();
  await expect.poll(agentPosition).not.toEqual(initialPosition);
  await page.getByRole('button', { name: 'Pause landscape animation' }).click();
  await expect(figure).toHaveAttribute('data-motion', 'paused');
  expect(await plot.evaluate((svg: SVGSVGElement) => svg.animationsPaused())).toBe(true);
  await page.getByRole('button', { name: 'Play landscape animation' }).click();
  await expect(figure).toHaveAttribute('data-motion', 'running');
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
  await expect(figure).toHaveAttribute('data-motion', 'paused');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(figure).toHaveAttribute('data-motion', 'paused');
  await expect(page.getByRole('button', { name: 'Play landscape animation' })).toBeVisible();
});

test('supports mouse and keyboard interaction in the scientific workflow', async ({ page }) => {
  await page.goto('/ecosystem/');
  const tablist = page.getByRole('tablist', { name: 'Optimization research workflow' });
  await tablist.getByRole('tab', { name: 'Experiments' }).click();
  await expect(page.getByRole('tabpanel', { name: 'Experiments' }).getByRole('heading')).toHaveText('MetaBench');
  await page.keyboard.press('ArrowLeft');
  const benchmarkTab = tablist.getByRole('tab', { name: 'Benchmark problems' });
  await expect(benchmarkTab).toBeFocused();
  await expect(benchmarkTab).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: 'Benchmark problems' }).getByRole('heading')).toHaveText('OPFUNU');
  await page.keyboard.press('End');
  await expect(tablist.getByRole('tab', { name: 'Reproducible research' })).toBeFocused();
});

test('keeps project links and workflow content available without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    await page.goto(`${baseURL}/`);
    await expect(page.getByRole('link', { name: 'Explore MetaBench' })).toHaveAttribute('href', metaBench);
    await page.getByLabel('Site menu').click();
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Ecosystem' }).click();
    await expect(page.getByRole('heading', { name: 'MEALPY', exact: true }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Verification & reuse', exact: true })).toBeVisible();
  } finally {
    await page.close();
  }
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`fits the viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of Object.keys(pages)) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const { content, viewport } = await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth,
      }));
      expect(content, `${path} overflows at ${width}px`).toBeLessThanOrEqual(viewport);
    }
  });
}

for (const theme of ['dark', 'light'] as const) {
  test(`meets automated WCAG 2.2 AA checks in ${theme} theme`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    for (const path of Object.keys(pages)) {
      await page.goto(path);
      await expect(page.getByRole('button', { name: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme` })).toBeEnabled();
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })), path).toEqual([]);
    }
  });
}
