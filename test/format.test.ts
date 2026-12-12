import { describe, expect, test } from 'vitest';
import { formatMetric, groupDigits } from '../src/lib/format';

describe('formatMetric', () => {
  test.each([
    [0, '0'],
    [-0, '0'],
    [1, '1'],
    [25.4, '25.4'],
    [1609.344, '1609.344'],
    [-273.15, '-273.15'],
    [0.00006479891, '0.00006479891'],
    [1e-7, '1e-7'],
    [1e21, '1e+21'],
  ])('%d prints as %s', (value, expected) => {
    expect(formatMetric(value)).toBe(expected);
  });

  test.each([
    [1 / 3, '0.333333'],
    [2 / 3, '0.666667'],
    [1e-9 / 3, '3.33333e-10'],
    [2589988.110336, '2589990'],
    [6894.757293168361, '6894.76'],
    [0.00016630952380952382, '0.00016631'],
  ])('%d is rounded to six significant figures as %s', (value, expected) => {
    expect(formatMetric(value)).toBe(expected);
  });

  test('a value that is not finite has no answer', () => {
    expect(() => formatMetric(Number.NaN)).toThrow(RangeError);
    expect(() => formatMetric(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe('groupDigits', () => {
  test.each([
    ['0', ['0']],
    ['37', ['37']],
    ['1609.344', ['1609.344']],
    ['42.1648128', ['42.164', '812', '8']],
    ['0.45359237', ['0.453', '592', '37']],
    ['2589990', ['2', '589', '990']],
    ['12345.6789', ['12', '345.6789']],
    ['123456', ['123', '456']],
    ['-273.15', ['-273.15']],
    ['-12345.67891', ['-12', '345.678', '91']],
    ['1e+21', ['1e+21']],
    ['3.33333e-10', ['3.333', '33e-10']],
  ])('%s is spaced as %j', (text, expected) => {
    expect(groupDigits(text)).toEqual(expected);
    expect(groupDigits(text).join('')).toBe(text);
  });

  test('text that is not a number is left alone', () => {
    expect(groupDigits('nothing')).toEqual(['nothing']);
  });
});
