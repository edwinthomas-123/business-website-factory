import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import JSZip from 'jszip';

test.describe('Business Website Factory — Master Dashboard E2E', () => {
  test('loads all 116 categories and 232 presets, explores Design A vs B, customizes, and exports independent project', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    await expect(page.getByText('Business Website Factory')).toBeVisible();
    await expect(page.getByText('116 Categories • 232 Presets')).toBeVisible();

    // Search for Hospitals
    await page.getByTestId('category-search').fill('Hospital');
    await page.getByTestId('cat-037').click();
    await expect(page.getByTestId('preset-card-037-a')).toBeVisible();
    await expect(page.getByTestId('preset-card-037-b')).toBeVisible();

    // Customize Business Info
    await page.getByTestId('tab-customizer').click();
    await page.getByTestId('custom-business-name').fill('Kochi Care Specialty Hospital');

    // Export standalone folder independently
    await page.getByTestId('tab-export').click();
    await page.getByTestId('export-repo-name').fill('kochi-care-test-site');
    await page.getByTestId('export-disk-btn').click();
    await expect(page.getByTestId('publish-result-card')).toBeVisible();

    // Verify independent export folder on disk
    const exportedCfgPath = path.join(
      process.cwd(),
      'exports',
      'kochi-care-test-site',
      'src',
      'data',
      'site.config.json'
    );
    expect(fs.existsSync(exportedCfgPath)).toBe(true);
    const exportedCfg = JSON.parse(fs.readFileSync(exportedCfgPath, 'utf8'));
    expect(exportedCfg.businessName).toBe('Kochi Care Specialty Hospital');

    // Verify ZIP download via API returns valid archive
    const zipRes = await page.request.post('/api/factory/export', {
      data: {
        presetId: '037-a',
        repoName: 'kochi-care-test-zip',
        mode: 'zip',
      },
    });
    expect(zipRes.ok()).toBe(true);
    const zipBuf = await zipRes.body();
    const zip = await JSZip.loadAsync(zipBuf);
    expect(zip.file('package.json')).toBeTruthy();
    expect(zip.file('README.md')).toBeTruthy();

    // Verify Programmatic Bundle API for Automated App integration
    const bundleRes = await page.request.get('/api/factory/preset/037-a/bundle?format=json');
    expect(bundleRes.ok()).toBe(true);
    const bundleJson = await bundleRes.json();
    expect(bundleJson.tigedCommand).toContain('edwinthomas-123/business-website-factory');
    expect(bundleJson.textFiles['package.json']).toBeTruthy();

    // Check 232 Index Explorer
    await page.getByTestId('nav-index-map').click();
    await page.waitForURL('**/index-map');
    await expect(page.getByText('Showing 232 of 232 presets')).toBeVisible();

    // Check fullscreen Preview
    await page.goto('/preview/001-a');
    await expect(page.locator('h1')).toBeVisible();

    // Mobile responsive overflow check
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
});
