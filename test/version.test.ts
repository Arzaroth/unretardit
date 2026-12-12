import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { siteVersion } from '../src/lib/version';

test('the site version agrees with package.json', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  expect(siteVersion).toBe(pkg.version);
});
