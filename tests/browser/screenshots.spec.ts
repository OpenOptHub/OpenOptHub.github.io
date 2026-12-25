import { test } from '@playwright/test';

test('captures representative production layouts', async ({ page }) => {
  test.skip(process.env.CAPTURE_SCREENSHOTS !== '1', 'Set CAPTURE_SCREENSHOTS=1 to generate review images.');
  test.setTimeout(60_000);
  const shots = [
    { path: '/', name: 'home-desktop', width: 1440, height: 1000, theme: 'dark' },
    { path: '/', name: 'home-light', width: 1440, height: 1000, theme: 'light' },
    { path: '/', name: 'home-mobile', width: 390, height: 844, theme: 'dark' },
    { path: '/projects/', name: 'projects-desktop', width: 1440, height: 1000, theme: 'dark' },
    { path: '/ecosystem/', name: 'ecosystem-tablet', width: 768, height: 1024, theme: 'light' },
  ] as const;

  for (const shot of shots) {
    await page.setViewportSize({ width: shot.width, height: shot.height });
    await page.emulateMedia({ colorScheme: shot.theme, reducedMotion: 'reduce' });
    await page.goto(shot.path);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, async (image) => {
        if (image.loading === 'lazy') image.loading = 'eager';
        if (image.checkVisibility()) await image.decode();
      }));
    });
    await page.screenshot({ path: `artifacts/screenshots/${shot.name}.png`, fullPage: true, animations: 'disabled', scale: 'css' });
  }
});
