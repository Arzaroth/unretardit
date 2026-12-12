import { formatMetric } from './format';
import { propertyById, unitById, type Unit } from './units';

export type Failure = 'value' | 'range' | 'unit' | 'property';

export class ConversionError extends Error {
  readonly failure: Failure;

  constructor(failure: Failure, message: string) {
    super(message);
    this.name = 'ConversionError';
    this.failure = failure;
  }
}

const NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

export function parseValue(raw: string): number {
  const text = raw.trim();
  if (!NUMBER.test(text)) {
    throw new ConversionError('value', 'That is not a number.');
  }
  const value = Number(text);
  if (!Number.isFinite(value)) {
    throw new ConversionError('range', 'That is too large to be useful.');
  }
  return value;
}

export function convertToMetric(unit: Unit, value: number): number {
  const metric = unit.kind === 'temperature' ? unit.toMetric(value) : value * unit.factor;
  if (!Number.isFinite(metric)) {
    throw new ConversionError('range', 'That is too large to be useful.');
  }
  return metric;
}

export interface Answer {
  readonly unit: Unit;
  readonly input: string;
  readonly metric: number;
  readonly text: string;
}

export function answer(unitId: string, raw: string): Answer {
  const unit = unitById(unitId);
  if (!unit) {
    throw new ConversionError('unit', 'No such unit here.');
  }
  const input = raw.trim();
  const value = parseValue(input);
  if (value < 0 && unit.property !== 'temperature') {
    const property = propertyById(unit.property);
    throw new ConversionError('range', `A ${property?.name.toLowerCase() ?? 'measurement'} is not negative.`);
  }
  const metric = convertToMetric(unit, value);
  return { unit, input, metric, text: formatMetric(metric) };
}
