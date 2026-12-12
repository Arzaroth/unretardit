import { describe, expect, test } from 'vitest';
import { answer, ConversionError, convertToMetric, parseValue } from '../src/lib/convert';
import { unitById, type Unit } from '../src/lib/units';

function get(id: string): Unit {
  const unit = unitById(id);
  if (!unit) {
    throw new Error(`No such unit: ${id}`);
  }
  return unit;
}

describe('reading the value', () => {
  test.each([
    ['1', 1],
    [' 1.5 ', 1.5],
    ['-40', -40],
    ['+0.5', 0.5],
    ['.5', 0.5],
    ['1.', 1],
    ['1e3', 1000],
    ['1.5E-2', 0.015],
    ['0', 0],
  ])('%j reads as %d', (raw, expected) => {
    expect(parseValue(raw)).toBe(expected);
  });

  test.each(['', '   ', '1,5', 'abc', '1 2', '1e', 'NaN', 'Infinity', '0x10', '½'])(
    '%j is refused as a value',
    (raw) => {
      expect(() => parseValue(raw)).toThrow(ConversionError);
    },
  );

  test('a number too large for the answer is refused', () => {
    expect(() => parseValue('1e999')).toThrow(ConversionError);
  });
});

describe('the conversion', () => {
  test('a mile is 1609.344 metres exactly', () => {
    expect(answer('mi', '1')).toMatchObject({ input: '1', metric: 1609.344, text: '1609.344' });
  });

  test('an inch is 0.0254 metres exactly', () => {
    expect(answer('in', '1').text).toBe('0.0254');
  });

  test('the number as typed is kept', () => {
    expect(answer('mi', '  1.50 ')).toMatchObject({ input: '1.50', text: '2414.016' });
  });

  test('a factor is a multiplication', () => {
    expect(convertToMetric(get('gal'), 2)).toBeCloseTo(7.570823568, 9);
  });

  test('a value too large to multiply is refused', () => {
    expect(() => convertToMetric(get('mi'), Number.MAX_VALUE)).toThrow(ConversionError);
  });
});

describe('temperature', () => {
  test.each([
    ['32', '0'],
    ['212', '100'],
    ['98.6', '37'],
    ['-40', '-40'],
    ['0', '-17.7778'],
  ])('%s F is %s C', (raw, expected) => {
    expect(answer('f', raw).text).toBe(expected);
  });

  test.each([
    ['0', '-273.15'],
    ['273.15', '0'],
    ['300', '26.85'],
  ])('%s K is %s C', (raw, expected) => {
    expect(answer('k', raw).text).toBe(expected);
  });

  test.each([
    ['491.67', '0'],
    ['671.67', '100'],
  ])('%s R is %s C', (raw, expected) => {
    expect(answer('r', raw).text).toBe(expected);
  });

  test('temperature is the only property that accepts a negative value', () => {
    expect(answer('f', '-40').metric).toBe(-40);
    expect(() => answer('mi', '-1')).toThrow(ConversionError);
  });
});

describe('refusals', () => {
  test('an unknown unit is refused', () => {
    expect(() => answer('smoot', '1')).toThrow('No such unit here.');
  });

  test('a metric identifier is refused, because there is no way back', () => {
    for (const id of ['m', 'kg', 'L', 'Pa', 'c', 'celsius']) {
      expect(() => answer(id, '1')).toThrow(ConversionError);
    }
  });

  test('a negative measurement names what it is', () => {
    try {
      answer('lb', '-2');
      throw new Error('expected a refusal');
    } catch (error) {
      expect(error).toBeInstanceOf(ConversionError);
      expect((error as ConversionError).failure).toBe('range');
      expect((error as ConversionError).message).toBe('A mass is not negative.');
    }
  });

  test('a value that is not a number says so', () => {
    try {
      answer('mi', 'far');
      throw new Error('expected a refusal');
    } catch (error) {
      expect((error as ConversionError).failure).toBe('value');
      expect((error as ConversionError).message).toBe('That is not a number.');
    }
  });

  test('a failure says which kind it is', () => {
    const error = new ConversionError('unit', 'No such unit here.');
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ConversionError');
    expect(error.failure).toBe('unit');
  });
});
