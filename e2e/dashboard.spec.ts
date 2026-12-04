import { test, expect } from '@playwright/test';

test('dashboard loads and account navigation works', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto('/dashboard');
  await expect(page.getByText('Hi Arthur, welcome! You have 12 open tasks.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Work Queue' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'My Accounts' })).toBeVisible();
  const topPositions = await Promise.all(
    ['.work-card', '.goals-card', '.right-stack'].map(async selector =>
      (await page.locator(selector).boundingBox())?.y ?? -1)
  );
  expect(Math.max(...topPositions) - Math.min(...topPositions)).toBeLessThan(3);
  await expect(page.locator('.threshold-track')).toHaveCount(2);
  await expect(page.locator('.financial-track')).toHaveCount(2);
  await expect(page.getByText('TG: 55%')).toBeVisible();
  await expect(page.getByText('48.2%', { exact: true })).toBeVisible();
  await expect(page.getByText('$8.1M', { exact: true })).toBeVisible();
  await expect(page.getByText('$12M', { exact: true })).toBeVisible();
  const topHeights = await Promise.all(
    ['.work-card', '.goals-card', '.right-stack'].map(async selector =>
      (await page.locator(selector).boundingBox())?.height ?? -1)
  );
  expect(Math.max(...topHeights) - Math.min(...topHeights)).toBeLessThan(3);
  const search = page.getByRole('searchbox', { name: 'Search accounts' });
  await search.fill('Umbrella');
  await expect(page.locator('.accounts-table tbody tr')).toHaveCount(1);
  await search.fill('');
  const quickActions = await page.locator('.actions-card').boundingBox();
  const marketIntelligence = await page.locator('.intelligence-card').boundingBox();
  expect(quickActions).not.toBeNull();
  expect(marketIntelligence).not.toBeNull();
  expect(quickActions!.y).toBeLessThan(marketIntelligence!.y);
  await page.locator('.accounts-table tbody tr').filter({ hasText: 'Acme GmbH' }).click();
  await expect(page).toHaveURL(/\/accounts\/101/);
  await expect(page.getByRole('heading', { name: 'Acme GmbH' })).toBeVisible();
  const chart = page.getByRole('img', { name: /Written premium trend/ });
  await expect(chart).toBeVisible();
  await expect(chart.locator('.chart-point')).toHaveCount(6);
  await page.getByRole('button', { name: '12M' }).click();
  await expect(chart.locator('.chart-point')).toHaveCount(8);
});
