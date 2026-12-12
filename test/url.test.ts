import { describe, expect, test } from 'vitest';
import { ConversionError } from '../src/lib/convert';
import { canonicalPath, isCanonical, resolvePath } from '../src/lib/url';
import { unitById, type Unit } from '../src/lib/units';

function get(id: string): Unit {
  const unit = unitById(id);
  if (!unit) {
    throw new Error(`No such unit: ${id}`);
  }
  return unit;
}

describe('the canonical address', () => {
  test('a value becomes a path a reader can type', () => {
    expect(canonicalPath(get('mi'), '1')).toBe('/length/mi/1');
    expect(canonicalPath(get('f'), '98.6')).toBe('/temperature/f/98.6');
    expect(canonicalPath(get('long-ton'), '2')).toBe('/mass/long-ton/2');
  });

  test('the path carries the value as typed, trimmed', () => {
    expect(canonicalPath(get('mi'), ' 1.50 ')).toBe('/length/mi/1.50');
  });

  test('a value that needs escaping is escaped', () => {
    expect(canonicalPath(get('mi'), 'a/b')).toBe('/length/mi/a%2Fb');
  });

  test('another metric unit joins the path', () => {
    expect(canonicalPath(get('mi'), '1', 'km')).toBe('/length/mi/1/km');
    expect(canonicalPath(get('f'), '98.6', 'k')).toBe('/temperature/f/98.6/k');
  });

  test('the SI default stays off the path', () => {
    expect(canonicalPath(get('mi'), '1', 'm')).toBe('/length/mi/1');
    expect(canonicalPath(get('gal'), '1', 'l')).toBe('/volume/gal/1');
  });

  test('a unit belongs to its property and no other', () => {
    expect(isCanonical(get('mi'), 'length')).toBe(true);
    expect(isCanonical(get('mi'), 'mass')).toBe(false);
  });
});

describe('resolving a path', () => {
  test('a matching path gives the answer', () => {
    expect(resolvePath('length', 'mi', '1').text).toBe('1609.344');
  });

  test('a path can carry the metric output', () => {
    expect(resolvePath('length', 'mi', '1', 'km')).toMatchObject({
      text: '1.609344',
      output: { id: 'km', symbol: 'km' },
    });
    expect(resolvePath('temperature', 'f', '98.6', 'k').text).toBe('310.15');
  });

  test('a metric unit from another property is refused', () => {
    try {
      resolvePath('length', 'mi', '1', 'kg');
      throw new Error('expected a refusal');
    } catch (error) {
      expect(error).toBeInstanceOf(ConversionError);
      expect((error as ConversionError).failure).toBe('output');
      expect((error as ConversionError).message).toBe('That is not a metric unit here.');
    }
  });

  test('a unit under the wrong property is refused', () => {
    try {
      resolvePath('mass', 'mi', '1');
      throw new Error('expected a refusal');
    } catch (error) {
      expect(error).toBeInstanceOf(ConversionError);
      expect((error as ConversionError).failure).toBe('property');
      expect((error as ConversionError).message).toBe('That unit does not belong to that property.');
    }
  });

  test('an unknown unit or value is refused the same way', () => {
    expect(() => resolvePath('length', 'smoot', '1')).toThrow('No such unit here.');
    expect(() => resolvePath('length', 'mi', 'far')).toThrow('That is not a number.');
  });
});
