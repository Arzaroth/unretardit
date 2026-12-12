import { describe, expect, test } from 'vitest';
import { lookupRows } from '../src/lib/lookup';
import { resolvePath } from '../src/lib/url';

describe('the quick lookup', () => {
  const rows = lookupRows();

  test('it is a handful, not a table dump', () => {
    expect(rows.length).toBeGreaterThanOrEqual(8);
    expect(rows.length).toBeLessThanOrEqual(16);
  });

  test('every row is an answer the converter can produce', () => {
    for (const row of rows) {
      const [property, unit, value] = row.path.split('/').slice(1).map(decodeURIComponent);
      expect(resolvePath(property ?? '', unit ?? '', value ?? '').text).toBe(row.metric);
    }
  });

  test('no unit appears twice', () => {
    const ids = rows.map((row) => row.unit.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('the rows a reader checks first are right', () => {
    const mile = rows.find((row) => row.unit.id === 'mi');
    expect(mile).toMatchObject({ input: '1', metric: '1609.344', metricSymbol: 'm' });
    const body = rows.find((row) => row.unit.id === 'f');
    expect(body).toMatchObject({ input: '98.6', metric: '37', metricSymbol: '°C' });
    const pound = rows.find((row) => row.unit.id === 'lb');
    expect(pound?.metric).toBe('0.45359237');
  });

  test('every row carries a symbol and a path', () => {
    for (const row of rows) {
      expect(row.metricSymbol.length).toBeGreaterThan(0);
      expect(row.input.length).toBeGreaterThan(0);
      expect(row.path.startsWith('/')).toBe(true);
      expect(row.unit.name.length).toBeGreaterThan(0);
    }
  });
});
