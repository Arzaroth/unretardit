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
