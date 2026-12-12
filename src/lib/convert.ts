import { formatMetric } from './format';
import {
  defaultMetricOf,
  metricById,
  PROPERTIES,
  unitById,
  type Metric,
  type PropertyId,
  type Unit,
} from './units';

export type Failure = 'value' | 'range' | 'unit' | 'property' | 'output';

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

function chooseOutput(property: PropertyId, outputId?: string): Metric {
  if (outputId === undefined || outputId === '') {
    return defaultMetricOf(property);
  }
  const output = metricById(property, outputId);
  if (!output) {
    throw new ConversionError('output', 'That is not a metric unit here.');
  }
  return output;
}

export interface Answer {
  readonly unit: Unit;
  readonly input: string;
  readonly metric: number;
  readonly text: string;
  readonly output: Metric;
}

export function answer(unitId: string, raw: string, outputId?: string): Answer {
  const unit = unitById(unitId);
  if (!unit) {
    throw new ConversionError('unit', 'No such unit here.');
  }
  const input = raw.trim();
  const value = parseValue(input);
  if (value < 0 && unit.property !== 'temperature') {
    const property = PROPERTIES[unit.property];
    throw new ConversionError('range', `A ${property.name.toLowerCase()} is not negative.`);
  }
  const output = chooseOutput(unit.property, outputId);
  const metric = output.fromBase(convertToMetric(unit, value));
  if (!Number.isFinite(metric)) {
    throw new ConversionError('range', 'That is too large to be useful.');
  }
  return { unit, input, metric, text: formatMetric(metric), output };
}
