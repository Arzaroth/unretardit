import { answer } from './convert';
import { canonicalPath } from './url';
import { propertyById, type Unit } from './units';

const CHOICES: readonly { unit: string; value: string }[] = [
  { unit: 'in', value: '1' },
  { unit: 'ft', value: '6' },
  { unit: 'yd', value: '1' },
  { unit: 'mi', value: '1' },
  { unit: 'lb', value: '1' },
  { unit: 'st', value: '1' },
  { unit: 'gal', value: '1' },
  { unit: 'acre', value: '1' },
  { unit: 'mph', value: '60' },
  { unit: 'knot', value: '1' },
  { unit: 'g', value: '1' },
  { unit: 'f', value: '98.6' },
];

export interface LookupRow {
  readonly unit: Unit;
  readonly input: string;
  readonly metric: string;
  readonly metricSymbol: string;
  readonly path: string;
}

export function lookupRows(): LookupRow[] {
  return CHOICES.map(({ unit, value }) => {
    const result = answer(unit, value);
    const property = propertyById(result.unit.property);
    if (!property) {
      throw new Error(`No such property: ${result.unit.property}`);
    }
    return {
      unit: result.unit,
      input: result.input,
      metric: result.text,
      metricSymbol: property.metric.symbol,
      path: canonicalPath(result.unit, result.input),
    };
  });
}
