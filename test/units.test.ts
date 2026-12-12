import { describe, expect, test } from 'vitest';
import { defaultMetricOf, metricById, propertyList, UNITS, unitById, unitsOf, propertyById, type Unit } from '../src/lib/units';

function get(id: string): Unit {
  const unit = unitById(id);
  if (!unit) {
    throw new Error(`No such unit: ${id}`);
  }
  return unit;
}

function factorOf(id: string): number {
  const unit = get(id);
  if (unit.kind !== 'factor') {
    throw new Error(`${id} is not a factor unit`);
  }
  return unit.factor;
}

const DEFINED = {
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.344,
  nmi: 1852,
  fathom: 1.8288,
  rod: 5.0292,
  furlong: 201.168,
  chain: 20.1168,
  grain: 0.00006479891,
  oz: 0.028349523125,
  lb: 0.45359237,
  st: 6.35029318,
  cwt: 45.359237,
  ton: 907.18474,
  'long-ton': 1016.0469088,
  'sq-in': 0.00064516,
  'sq-ft': 0.09290304,
  'sq-yd': 0.83612736,
  acre: 4046.8564224,
  'sq-mi': 2589988.110336,
  'cu-in': 0.016387064,
  'cu-ft': 28.316846592,
  tsp: 0.00492892159375,
  tbsp: 0.01478676478125,
  'fl-oz': 0.0295735295625,
  cup: 0.2365882365,
  pt: 0.473176473,
  qt: 0.946352946,
  gal: 3.785411784,
  bbl: 158.987294928,
  'imp-fl-oz': 0.0284130625,
  'imp-pt': 0.56826125,
  'imp-gal': 4.54609,
  bu: 35.23907016688,
  gpm: 0.0630901964,
  cfm: 0.4719474432,
  'in-hg': 3386.389,
  'in-h2o': 249.082,
  atm: 101325,
  'ft-s': 0.3048,
  mph: 0.44704,
  'ft-s2': 0.3048,
  g: 9.80665,
} as const;

const DERIVED = {
  'lb-per-cu-ft': 16.01846337396014,
  'lb-per-cu-in': 27679.904710203125,
  'lb-per-gal': 119.82642731689663,
  psi: 6894.757293168361,
  psf: 47.88025898033584,
  knot: 1852 / 3600,
  'furlong-per-fortnight': 201.168 / 1209600,
} as const;

describe('the factors', () => {
  test.each(Object.entries(DEFINED))('%s carries its published value', (id, expected) => {
    expect(factorOf(id)).toBe(expected);
  });

  test.each(Object.entries(DERIVED))('%s is the value its definition yields', (id, expected) => {
    expect(factorOf(id)).toBeCloseTo(expected, 6);
  });

  test('the mile is the exact number the copy quotes', () => {
    expect(factorOf('mi')).toBe(1609.344);
  });

  test('the inch is exact by definition', () => {
    expect(factorOf('in')).toBe(0.0254);
    expect(factorOf('ft')).toBe(0.3048);
    expect(factorOf('yd')).toBe(0.9144);
    expect(factorOf('ft')).toBeCloseTo(12 * 0.0254, 12);
    expect(factorOf('yd')).toBeCloseTo(3 * 0.3048, 12);
    expect(factorOf('mi')).toBeCloseTo(5280 * 0.3048, 9);
  });

  test('every factor is a positive finite number', () => {
    for (const unit of UNITS) {
      if (unit.kind !== 'factor') {
        continue;
      }
      expect(unit.factor).toBeGreaterThan(0);
      expect(Number.isFinite(unit.factor)).toBe(true);
    }
  });

  test('the US and imperial gallons stay apart', () => {
    expect(factorOf('gal')).not.toBe(factorOf('imp-gal'));
    expect(factorOf('gal')).toBeLessThan(factorOf('imp-gal'));
  });
});

describe('the catalogue', () => {
  test('unit ids are unique', () => {
    const ids = UNITS.map((unit) => unit.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('every property owns units and every unit names a real property', () => {
    for (const property of propertyList()) {
      expect(unitsOf(property.id).length).toBeGreaterThan(0);
    }
    for (const unit of UNITS) {
      expect(propertyById(unit.property)?.id).toBe(unit.property);
    }
  });

  test('no unit carries a metric identifier', () => {
    const metricSymbols = propertyList().map((property) => property.metric.symbol);
    expect(UNITS.map((unit) => unit.id).filter((id) => metricSymbols.includes(id))).toEqual([]);
  });

  test('every unit has a name and a symbol', () => {
    for (const unit of UNITS) {
      expect(unit.name.length).toBeGreaterThan(0);
      expect(unit.symbol.length).toBeGreaterThan(0);
    }
  });

  test('temperature is the only property with its own function', () => {
    const temperature = UNITS.filter((unit) => unit.kind === 'temperature');
    expect(temperature.map((unit) => unit.id).sort()).toEqual(['f', 'r']);
    for (const unit of temperature) {
      expect(unit.property).toBe('temperature');
      expect('factor' in unit).toBe(false);
    }
  });

  test('every property has a metric catalogue, the SI unit first', () => {
    for (const property of propertyList()) {
      expect(property.metrics.length).toBeGreaterThan(0);
      expect(property.metrics[0]).toBe(property.metric);
      expect(property.metrics[0]?.id).toBe(defaultMetricOf(property.id).id);
    }
  });

  test('a metric id is unique inside its property and can be looked up', () => {
    for (const property of propertyList()) {
      const ids = property.metrics.map((metric) => metric.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const metric of property.metrics) {
        expect(metricById(property.id, metric.id)).toBe(metric);
        expect(metric.name.length).toBeGreaterThan(0);
        expect(metric.symbol.length).toBeGreaterThan(0);
      }
      expect(metricById(property.id, 'smoot')).toBeUndefined();
    }
  });

  test('the metric output is the SI value or a scaled one', () => {
    expect(defaultMetricOf('length').fromBase(1609.344)).toBe(1609.344);
    expect(metricById('length', 'km')?.fromBase(1609.344)).toBe(1.609344);
    expect(metricById('mass', 'g')?.fromBase(0.45359237)).toBeCloseTo(453.59237, 12);
    expect(metricById('temperature', 'k')?.fromBase(0)).toBe(273.15);
  });

  test('every metric turns a base value into a finite one', () => {
    for (const property of propertyList()) {
      for (const metric of property.metrics) {
        expect(Number.isFinite(metric.fromBase(1.5))).toBe(true);
      }
    }
  });

  test('an unknown property has no entry', () => {
    expect(propertyById('smoot')).toBeUndefined();
  });

  test('there is nothing to convert back with', async () => {
    const module = await import('../src/lib/convert');
    const names = Object.keys(module).filter((name) => /reverse|invert|imperial|metricTo|fromMetric/i.test(name));
    expect(names).toEqual([]);
    expect(UNITS.some((unit) => ['m', 'kg', 'L', 'Pa', 'C'].includes(unit.id))).toBe(false);
  });
});
