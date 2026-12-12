import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('the form converts with JavaScript off, in the SI unit', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('button', { name: 'Convert' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Metric' })).toBeHidden();

  await page.getByLabel('Value').fill('1');
  await page.getByLabel('Imperial or US').selectOption('gal');
  await page.getByRole('button', { name: 'Convert' }).click();

  await expect(page).toHaveURL('/volume/gal/1');
  await expect(page.locator('.answer .to')).toContainText('3.785411784');
  await expect(page.locator('.answer .to .unit')).toHaveText('L');
});

test('a shared answer keeps its metric unit with JavaScript off', async ({ page }) => {
  await page.goto('/length/mi/1/km');

  await expect(page.locator('.answer .from')).toHaveText('1 mi');
  await expect(page.locator('.answer .to')).toContainText('1.609344');
  await expect(page.locator('.answer .to .unit')).toHaveText('km');
  await expect(page.locator('[data-share-link]')).toHaveAttribute('href', '/length/mi/1/km');
});

test('the metric units of an answer are links, so they work with JavaScript off', async ({ page }) => {
  await page.goto('/length/mi/1');

  const metric = page.getByRole('group', { name: 'Metric' });
  await expect(metric.locator('[aria-current="true"]')).toHaveText('m');
  await metric.getByRole('link', { name: 'kilometre (km)' }).click();

  await expect(page).toHaveURL('/length/mi/1/km');
  await expect(page.locator('.answer .to')).toContainText('1.609344');
  await expect(metric.locator('[aria-current="true"]')).toHaveText('km');
});

test('the rules and the hairline are drawn on the server', async ({ page }) => {
  await page.goto('/length/mi/1/km');

  await expect(page.locator('[data-tape]')).toHaveAttribute(
    'aria-label',
    'A mile rule lying against a kilometre rule, with a hairline at 1 mi.',
  );
  await expect(page.locator('[data-tape] .steel text').first()).toBeVisible();
  await expect(page.locator('[data-hairline]')).toBeVisible();
});

test('the refusal and the table are in the document, not in a script', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('There is no conversion back. That is not an oversight.')).toBeVisible();
  await expect(page.locator('table.lookup tbody tr')).toHaveCount(12);
});

test('the copy button stays hidden without JavaScript', async ({ page }) => {
  await page.goto('/length/mi/1');

  await expect(page.locator('button[data-copy]')).toBeHidden();
});
