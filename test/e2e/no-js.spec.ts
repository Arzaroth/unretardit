import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('the form converts with JavaScript off', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Value').fill('1');
  await page.getByLabel('Unit').selectOption('gal');
  await page.getByRole('button', { name: 'Convert' }).click();

  await expect(page).toHaveURL('/volume/gal/1');
  await expect(page.locator('.answer .to')).toContainText('3.785411784');
  await expect(page.locator('.answer .to')).toContainText('L');
});

test('an answer link works with JavaScript off', async ({ page }) => {
  await page.goto('/length/ft/6');

  await expect(page.locator('.answer .to')).toContainText('1.8288');
  await expect(page.locator('.answer .from')).toHaveText('6 ft');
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
