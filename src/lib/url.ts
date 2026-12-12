import { answer, ConversionError, type Answer } from './convert';
import { defaultMetricOf, type Unit } from './units';

export function canonicalPath(unit: Unit, raw: string, outputId?: string): string {
  const base = `/${unit.property}/${unit.id}/${encodeURIComponent(raw.trim())}`;
  if (outputId === undefined || outputId === '' || outputId === defaultMetricOf(unit.property).id) {
    return base;
  }
  return `${base}/${encodeURIComponent(outputId)}`;
}

export function isCanonical(unit: Unit, property: string): boolean {
  return unit.property === property;
}

export function resolvePath(property: string, unitId: string, raw: string, outputId?: string): Answer {
  const result = answer(unitId, raw, outputId);
  if (!isCanonical(result.unit, property)) {
    throw new ConversionError('property', 'That unit does not belong to that property.');
  }
  return result;
}
