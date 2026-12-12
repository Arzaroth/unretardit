const UNROUNDED_DIGITS = 12;
const ROUNDED_DIGITS = 6;

function significantDigits(text: string): number {
  const mantissa = text.replace(/^[+-]/, '').split(/[eE]/)[0] ?? '';
  return mantissa.replace('.', '').replace(/^0+/, '').length;
}

export function formatMetric(value: number): string {
  if (!Number.isFinite(value)) {
    throw new RangeError('The answer is not a number.');
  }
  if (value === 0) {
    return '0';
  }
  const plain = String(value);
  if (significantDigits(plain) <= UNROUNDED_DIGITS) {
    return plain;
  }
  return String(Number(value.toPrecision(ROUNDED_DIGITS)));
}

const SHAPE = /^(-?)(\d+)(?:\.(\d+))?(e[+-]\d+)?$/;
const UNSPLIT = 4;

function threes(digits: string, fromRight: boolean): string[] {
  if (digits.length <= UNSPLIT) {
    return [digits];
  }
  const groups: string[] = [];
  const lead = fromRight ? digits.length % 3 : 0;
  if (lead > 0) {
    groups.push(digits.slice(0, lead));
  }
  for (let index = lead; index < digits.length; index += 3) {
    groups.push(digits.slice(index, index + 3));
  }
  return groups;
}

export function groupDigits(text: string): string[] {
  const match = SHAPE.exec(text);
  if (!match) {
    return [text];
  }
  const [, sign = '', whole = '', fraction = '', exponent = ''] = match;
  const groups = threes(whole, true);
  if (fraction !== '') {
    const [head = '', ...rest] = threes(fraction, false);
    groups[groups.length - 1] += `.${head}`;
    groups.push(...rest);
  }
  groups[0] = sign + groups[0];
  groups[groups.length - 1] += exponent;
  return groups;
}
