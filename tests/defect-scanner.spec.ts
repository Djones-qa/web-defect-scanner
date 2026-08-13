import { test, expect } from '@playwright/test';
import { showStep, showDefect, showClean } from './helpers';

test.describe('Web Defect Scanner - The Internet', () => {

  test('SCAN-001: Broken Images Detection', async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/broken_images');
    await showStep(page, 1, 'Scanning for broken images');

    const images = await page.locator('img').all();
    const brokenImages: string[] = [];

    for (const img of images) {
      const naturalWidth = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
      const src = await img.getAttribute('src');
      if (naturalWidth === 0 && src) {
        brokenImages.push(src);
      }
    }

    await showStep(page, 2, `Found ${images.length} images, ${brokenImages.length} broken`);

    if (brokenImages.length > 0) {
      await showDefect(page, 'SCAN-001', `${brokenImages.length} broken images: ${brokenImages.join(', ')}`, 'HIGH');
      await page.screenshot({ path: 'D:/test-evidence/evidence/SCAN-001-broken-images.png' });
      console.log(`SCAN-001: ${brokenImages.length} broken images detected: ${brokenImages.join(', ')}`);
    } else {
      await showClean(page, 'All images loaded successfully');
    }

    expect(brokenImages.length).toBeGreaterThan(0); // We expect broken images on this page
    await page.waitForTimeout(1500);
  });

  test('SCAN-002: JavaScript Console Errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('https://the-internet.herokuapp.com/javascript_error');
    await showStep(page, 1, 'Scanning for JavaScript errors');
    await page.waitForTimeout(2000);

    await showStep(page, 2, `Detected ${consoleErrors.length} JS errors`);

    if (consoleErrors.length > 0) {
      await showDefect(page, 'SCAN-002', `JS Error: ${consoleErrors[0].substring(0, 80)}`, 'CRITICAL');
      await page.screenshot({ path: 'D:/test-evidence/evidence/SCAN-002-js-errors.png' });
      console.log(`SCAN-002: ${consoleErrors.length} JS errors: ${consoleErrors.join(' | ')}`);
    } else {
      await showClean(page, 'No JavaScript errors');
    }

    expect(consoleErrors.length).toBeGreaterThan(0); // This page has intentional JS errors
    await page.waitForTimeout(1500);
  });

  test('SCAN-003: Status Codes - Server Errors', async ({ page }) => {
    await showStep(page, 1, 'Testing HTTP status code responses');

    const response = await page.goto('https://the-internet.herokuapp.com/status_codes/500');
    const status = response?.status() || 0;

    await showStep(page, 2, `Response status: ${status}`);

    if (status >= 500) {
      await showDefect(page, 'SCAN-003', `Server returned ${status} Internal Server Error`, 'CRITICAL');
      await page.screenshot({ path: 'D:/test-evidence/evidence/SCAN-003-server-error.png' });
      console.log(`SCAN-003: Server error ${status} detected`);
    } else if (status >= 400) {
      await showDefect(page, 'SCAN-003', `Client error ${status}`, 'HIGH');
    } else {
      await showClean(page, `Status ${status} OK`);
    }

    expect(status).toBe(500);
    await page.waitForTimeout(1500);
  });

  test('SCAN-004: Slow Page Load Detection', async ({ page }) => {
    await showStep(page, 1, 'Testing page load performance');

    const start = Date.now();
    await page.goto('https://the-internet.herokuapp.com/dynamic_loading/2');
    const loadTime = Date.now() - start;

    await showStep(page, 2, `Page loaded in ${loadTime}ms`);

    // Click start and measure content load
    await page.click('button:has-text("Start")');
    await showStep(page, 3, 'Triggered dynamic content load...');

    const contentStart = Date.now();
    await expect(page.locator('#finish h4')).toBeVisible({ timeout: 15000 });
    const contentTime = Date.now() - contentStart;

    await showStep(page, 4, `Dynamic content appeared after ${contentTime}ms`);

    if (contentTime > 3000) {
      await showDefect(page, 'SCAN-004', `Slow content load: ${contentTime}ms (threshold: 3000ms)`, 'MEDIUM');
      await page.screenshot({ path: 'D:/test-evidence/evidence/SCAN-004-slow-load.png' });
      console.log(`SCAN-004: Slow content load ${contentTime}ms`);
    } else {
      await showClean(page, `Content loaded in ${contentTime}ms (acceptable)`);
      await page.screenshot({ path: 'D:/test-evidence/evidence/SCAN-004-load-ok.png' });
    }

    expect(contentTime).toBeGreaterThan(0);
    await page.waitForTimeout(1500);
  });

  test('SCAN-005: Notification Messages Behavior', async ({ page }) => {
    await page.goto('https://the-internet.herokuapp.com/notification_message_rendered');
    await showStep(page, 1, 'Testing notification messages');

    // The flash notification appears on page load sometimes
    const flashVisible = await page.locator('#flash').isVisible();
    const msg = flashVisible ? await page.locator('#flash').textContent() : null;

    await showStep(page, 2, `Notification visible: ${flashVisible}`);

    if (msg && msg.includes('unsuccessful')) {
      await showDefect(page, 'SCAN-005', `Unsuccessful action reported: "${msg.trim()}"`, 'MEDIUM');
      await page.screenshot({ path: 'D:/test-evidence/evidence/SCAN-005-unsuccessful.png' });
      console.log(`SCAN-005: Unsuccessful notification: ${msg.trim()}`);
    } else if (msg) {
      await showClean(page, `Notification: "${msg.trim()}"`);
      await page.screenshot({ path: 'D:/test-evidence/evidence/SCAN-005-notification.png' });
      console.log(`SCAN-005: Notification shown: ${msg.trim()}`);
    } else {
      await showDefect(page, 'SCAN-005', 'No notification displayed on page load', 'MEDIUM');
      await page.screenshot({ path: 'D:/test-evidence/evidence/SCAN-005-missing.png' });
      console.log('SCAN-005: No notification displayed');
    }

    await page.waitForTimeout(1500);
  });
});
