import { expect, test } from '@playwright/test';

const CURL = { 'User-Agent': 'curl/8.5.0', Accept: '*/*' };

test('curl on a shared answer gets the number and nothing else', async ({ request }) => {
  const response = await request.get('/length/mi/26.2/km', { headers: CURL });

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('text/plain; charset=utf-8');
  expect(response.headers()['vary']).toBe('Accept, User-Agent');
  expect(await response.text()).toBe('42.1648128\n');
});

test('curl on the shorter address gets the answer in the SI unit', async ({ request }) => {
  const response = await request.get('/temperature/f/98.6', { headers: CURL });

  expect(await response.text()).toBe('37\n');
});

test('curl on a refused address gets the sentence, not the page', async ({ request }) => {
  const response = await request.get('/length/km/1', { headers: CURL });

  expect(response.status()).toBe(404);
  expect(response.headers()['content-type']).toBe('text/plain; charset=utf-8');
  expect(await response.text()).toBe('No such unit here.\n');
});

test('curl is refused whatever the page refuses, with the same status', async ({ request }) => {
  const refusals = {
    '/mass/mi/1': 'That unit does not belong to that property.',
    '/length/mi/1/kg': 'That is not a metric unit here.',
    '/length/mi/-1': 'A length is not negative.',
  };
  for (const [address, sentence] of Object.entries(refusals)) {
    const response = await request.get(address, { headers: CURL });

    expect(response.status()).toBe(404);
    expect(await response.text()).toBe(`${sentence}\n`);
  }
});

test('a wget with no version gets the number, and a client that lists text/plain among others gets the page', async ({
  request,
}) => {
  const wget = await request.get('/length/mi/1', { headers: { 'User-Agent': 'Wget' } });
  expect(await wget.text()).toBe('1609.344\n');

  const library = await request.get('/length/mi/1', {
    headers: { 'User-Agent': 'axios/1.6.0', Accept: 'application/json, text/plain, */*' },
  });
  expect(library.headers()['content-type']).toContain('text/html');
});

test('curl that refuses text/plain gets the page', async ({ request }) => {
  const response = await request.get('/length/mi/1', { headers: { ...CURL, Accept: 'text/plain;q=0, */*' } });

  expect(response.headers()['content-type']).toContain('text/html');
});

test('curl on the form address is sent on to the answer, or told why not', async ({ request }) => {
  const sent = await request.get('/convert?value=1&unit=mi', { headers: CURL });
  expect(sent.url()).toMatch(/\/length\/mi\/1$/);
  expect(await sent.text()).toBe('1609.344\n');

  const refused = await request.get('/convert?value=lots&unit=mi', { headers: CURL });
  expect(refused.status()).toBe(400);
  expect(await refused.text()).toBe('That is not a number.\n');
});

test('anything that asks for text/plain gets it, and curl asking for the page gets the page', async ({ request }) => {
  const plain = await request.get('/length/mi/1', { headers: { Accept: 'text/plain' } });
  expect(await plain.text()).toBe('1609.344\n');

  const page = await request.get('/length/mi/1', { headers: { ...CURL, Accept: 'text/html' } });
  expect(page.headers()['content-type']).toContain('text/html');
  expect(await page.text()).toContain('<title>1 mi = 1609.344 m - unretardit</title>');
});

test('a browser still gets the page, marked as one of two answers', async ({ page }) => {
  const response = await page.goto('/length/mi/26.2/km');

  expect(response?.headers()['content-type']).toContain('text/html');
  expect(response?.headers()['vary']).toContain('Accept, User-Agent');
  await expect(page.locator('.answer .to')).toContainText('42.164');
});

test('every page that has a plain twin says so, the refusals included', async ({ page }) => {
  const addresses = {
    '/length/mi/1': 200,
    '/length/smoot/1': 404,
    '/length/mi/1/kg': 404,
    '/convert?value=lots&unit=mi': 400,
  };
  for (const [address, status] of Object.entries(addresses)) {
    const response = await page.goto(address);

    expect(response?.status()).toBe(status);
    expect(response?.headers()['content-type']).toContain('text/html');
    expect(response?.headers()['vary']).toContain('Accept, User-Agent');
  }
});
