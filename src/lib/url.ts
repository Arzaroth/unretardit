import { answer, ConversionError, type Answer } from './convert';
import type { Unit } from './units';

export function canonicalPath(unit: Unit, raw: string): string {
  return `/${unit.property}/${unit.id}/${encodeURIComponent(raw.trim())}`;
}

export function isCanonical(unit: Unit, property: string): boolean {
  return unit.property === property;
}

export function resolvePath(property: string, unitId: string, raw: string): Answer {
  const result = answer(unitId, raw);
  if (!isCanonical(result.unit, property)) {
    throw new ConversionError('property', 'That unit does not belong to that property.');
  }
  return result;
}
