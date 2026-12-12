import { expect, test } from '@playwright/test';

test('the home page states the rule, the form and the table', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('unretardit');
  await expect(page.getByText('Imperial units in. Metric out. Not the other way.')).toBeVisible();
  await expect(page.getByLabel('Value')).toBeVisible();
  await expect(page.getByLabel('Imperial or US')).toBeVisible();
  await expect(page.getByLabel('Metric')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Convert' })).toBeHidden();
  await expect(page.getByText('There is no conversion back. That is not an oversight.')).toBeVisible();

  const rows = page.locator('table.lookup tbody tr');
  await expect(rows).toHaveCount(12);
  await expect(rows.first()).toContainText('1 in');
  await expect(rows.first()).toContainText('0.0254 m');
});

test('the answer is live as you type, without a button', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Value').fill('2');
  await page.getByLabel('Imperial or US').selectOption('mi');

  await expect(page.locator('.answer .from')).toHaveText('2 mi');
  await expect(page.locator('.answer .to')).toContainText('3218.688');
  await expect(page.locator('.answer .to .unit')).toHaveText('m');
  await expect(page).toHaveURL('/length/mi/2');
});

test('the metric unit can be chosen, and the link follows', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Value').fill('2');
  await page.getByLabel('Imperial or US').selectOption('mi');
  await page.getByLabel('Metric').selectOption('km');

  await expect(page.locator('.answer .to')).toContainText('3.218688');
  await expect(page.locator('.answer .to .unit')).toHaveText('km');
  await expect(page).toHaveURL('/length/mi/2/km');
  await expect(page.locator('[data-share-link]')).toHaveAttribute('href', '/length/mi/2/km');
  await expect(page.locator('[data-share-text]')).toHaveText('https://retard.arzaroth.com/length/mi/2/km');
  await expect(page.locator('button[data-copy]')).toBeVisible();
});

test('changing the input property resets the metric unit to its SI one', async ({ page }) => {
  await page.goto('/length/mi/2/km');

  await page.getByLabel('Imperial or US').selectOption('gal');

  await expect(page.getByLabel('Metric')).toHaveValue('l');
  await expect(page.locator('.answer .to')).toContainText('7.570823568');
  await expect(page.locator('.answer .to .unit')).toHaveText('L');
  await expect(page).toHaveURL('/volume/gal/2');
});

test('an answer is a link, and says so', async ({ page }) => {
  await page.goto('/temperature/f/98.6');

  await expect(page.locator('.answer .to')).toContainText('37');
  await expect(page.locator('.answer .to .unit')).toHaveText('°C');

  const link = page.locator('.share a');
  await expect(link).toHaveAttribute('href', '/temperature/f/98.6');
  await expect(link).toContainText('https://retard.arzaroth.com/temperature/f/98.6');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://retard.arzaroth.com/temperature/f/98.6',
  );
});

test('a shared answer keeps its metric unit', async ({ page }) => {
  await page.goto('/temperature/f/98.6/k');

  await expect(page.locator('.answer .to')).toContainText('310.15');
  await expect(page.locator('.answer .to .unit')).toHaveText('K');
  await expect(page.getByLabel('Metric')).toHaveValue('k');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://retard.arzaroth.com/temperature/f/98.6/k',
  );
});

test('the copy button appears when the browser can copy', async ({ page }) => {
  await page.goto('/length/mi/1');

  const copy = page.locator('button[data-copy]');
  await expect(copy).toBeVisible();
  await expect(copy).toHaveAttribute('data-copy', 'https://retard.arzaroth.com/length/mi/1');
});

test('a lookup row leads to the same answer', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('link', { name: '1 mi' }).click();

  await expect(page).toHaveURL('/length/mi/1');
  await expect(page.locator('.answer .to')).toContainText('1609.344');
});

test('a wrong property, an unknown unit and a negative length are refused', async ({ page }) => {
  const wrong = await page.goto('/mass/mi/1');
  expect(wrong?.status()).toBe(404);
  await expect(page.locator('.note')).toHaveText('That unit does not belong to that property.');

  const unknown = await page.goto('/length/smoot/1');
  expect(unknown?.status()).toBe(404);
  await expect(page.locator('.note')).toHaveText('No such unit here.');

  const negative = await page.goto('/length/mi/-1');
  expect(negative?.status()).toBe(404);
  await expect(page.locator('.note')).toHaveText('A length is not negative.');

  const wrongOutput = await page.goto('/length/mi/1/kg');
  expect(wrongOutput?.status()).toBe(404);
  await expect(page.locator('.note')).toHaveText('That is not a metric unit here.');
});

test('an address that is not an answer gets the 404', async ({ page }) => {
  const response = await page.goto('/nothing/here');

  expect(response?.status()).toBe(404);
  await expect(page.locator('.note')).toHaveText('Nothing here.');
});

test('the page follows the colour scheme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');

  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(background).toBe('rgb(20, 19, 15)');
});
