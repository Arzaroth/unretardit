export const PROPERTY_IDS = [
  'length',
  'mass',
  'area',
  'volume',
  'volume-flow',
  'density',
  'pressure',
  'velocity',
  'acceleration',
  'temperature',
] as const;

export type PropertyId = (typeof PROPERTY_IDS)[number];

export interface Property {
  readonly id: PropertyId;
  readonly name: string;
  readonly metric: { readonly name: string; readonly symbol: string };
}

interface UnitBase {
  readonly id: string;
  readonly property: PropertyId;
  readonly name: string;
  readonly symbol: string;
}

export interface FactorUnit extends UnitBase {
  readonly kind: 'factor';
  readonly factor: number;
}

export interface TemperatureUnit extends UnitBase {
  readonly kind: 'temperature';
  readonly toMetric: (value: number) => number;
}

export type Unit = FactorUnit | TemperatureUnit;

export const PROPERTIES: Readonly<Record<PropertyId, Property>> = {
  length: { id: 'length', name: 'Length', metric: { name: 'metre', symbol: 'm' } },
  mass: { id: 'mass', name: 'Mass', metric: { name: 'kilogram', symbol: 'kg' } },
  area: { id: 'area', name: 'Area', metric: { name: 'square metre', symbol: 'm²' } },
  volume: { id: 'volume', name: 'Volume', metric: { name: 'litre', symbol: 'L' } },
  'volume-flow': {
    id: 'volume-flow',
    name: 'Volume flow',
    metric: { name: 'litre per second', symbol: 'L/s' },
  },
  density: { id: 'density', name: 'Density', metric: { name: 'kilogram per cubic metre', symbol: 'kg/m³' } },
  pressure: { id: 'pressure', name: 'Pressure', metric: { name: 'pascal', symbol: 'Pa' } },
  velocity: { id: 'velocity', name: 'Velocity', metric: { name: 'metre per second', symbol: 'm/s' } },
  acceleration: {
    id: 'acceleration',
    name: 'Acceleration',
    metric: { name: 'metre per second squared', symbol: 'm/s²' },
  },
  temperature: { id: 'temperature', name: 'Temperature', metric: { name: 'degree Celsius', symbol: '°C' } },
};

export const propertyList = (): readonly Property[] => PROPERTY_IDS.map((id) => PROPERTIES[id]);

const factor = (
  id: string,
  property: PropertyId,
  name: string,
  symbol: string,
  value: number,
): FactorUnit => ({ kind: 'factor', id, property, name, symbol, factor: value });

export const UNITS: readonly Unit[] = [
  factor('in', 'length', 'inch', 'in', 0.0254),
  factor('ft', 'length', 'foot', 'ft', 0.3048),
  factor('yd', 'length', 'yard', 'yd', 0.9144),
  factor('mi', 'length', 'mile', 'mi', 1609.344),
  factor('nmi', 'length', 'nautical mile', 'nmi', 1852),
  factor('fathom', 'length', 'fathom', 'ftm', 1.8288),
  factor('rod', 'length', 'rod', 'rd', 5.0292),
  factor('furlong', 'length', 'furlong', 'fur', 201.168),
  factor('chain', 'length', 'chain', 'ch', 20.1168),

  factor('grain', 'mass', 'grain', 'gr', 0.00006479891),
  factor('oz', 'mass', 'ounce', 'oz', 0.028349523125),
  factor('lb', 'mass', 'pound', 'lb', 0.45359237),
  factor('st', 'mass', 'stone', 'st', 6.35029318),
  factor('cwt', 'mass', 'hundredweight', 'cwt', 45.359237),
  factor('ton', 'mass', 'ton', 'tn', 907.18474),
  factor('long-ton', 'mass', 'long ton', 'long tn', 1016.0469088),

  factor('sq-in', 'area', 'square inch', 'in²', 0.00064516),
  factor('sq-ft', 'area', 'square foot', 'ft²', 0.09290304),
  factor('sq-yd', 'area', 'square yard', 'yd²', 0.83612736),
  factor('acre', 'area', 'acre', 'ac', 4046.8564224),
  factor('sq-mi', 'area', 'square mile', 'mi²', 2589988.110336),

  factor('cu-in', 'volume', 'cubic inch', 'in³', 0.016387064),
  factor('cu-ft', 'volume', 'cubic foot', 'ft³', 28.316846592),
  factor('tsp', 'volume', 'teaspoon', 'tsp', 0.00492892159375),
  factor('tbsp', 'volume', 'tablespoon', 'tbsp', 0.01478676478125),
  factor('fl-oz', 'volume', 'fluid ounce', 'fl oz', 0.0295735295625),
  factor('cup', 'volume', 'cup', 'cup', 0.2365882365),
  factor('pt', 'volume', 'pint', 'pt', 0.473176473),
  factor('qt', 'volume', 'quart', 'qt', 0.946352946),
  factor('gal', 'volume', 'gallon', 'gal', 3.785411784),
  factor('bbl', 'volume', 'barrel (oil)', 'bbl', 158.987294928),
  factor('imp-fl-oz', 'volume', 'fluid ounce (imperial)', 'fl oz (imp)', 0.0284130625),
  factor('imp-pt', 'volume', 'pint (imperial)', 'pt (imp)', 0.56826125),
  factor('imp-gal', 'volume', 'gallon (imperial)', 'gal (imp)', 4.54609),
  factor('bu', 'volume', 'bushel', 'bu', 35.23907016688),

  factor('gpm', 'volume-flow', 'gallon per minute', 'gpm', 0.0630901964),
  factor('cfm', 'volume-flow', 'cubic foot per minute', 'cfm', 0.4719474432),

  factor('lb-per-cu-ft', 'density', 'pound per cubic foot', 'lb/ft³', 0.45359237 / 0.028316846592),
  factor('lb-per-cu-in', 'density', 'pound per cubic inch', 'lb/in³', 0.45359237 / 0.000016387064),
  factor('lb-per-gal', 'density', 'pound per gallon', 'lb/gal', 0.45359237 / 0.003785411784),

  factor('psi', 'pressure', 'pound per square inch', 'psi', 4.4482216152605 / 0.00064516),
  factor('psf', 'pressure', 'pound per square foot', 'psf', 4.4482216152605 / 0.09290304),
  factor('in-hg', 'pressure', 'inch of mercury', 'inHg', 3386.389),
  factor('in-h2o', 'pressure', 'inch of water', 'inH₂O', 249.082),
  factor('atm', 'pressure', 'atmosphere', 'atm', 101325),

  factor('ft-s', 'velocity', 'foot per second', 'ft/s', 0.3048),
  factor('mph', 'velocity', 'mile per hour', 'mph', 0.44704),
  factor('knot', 'velocity', 'knot', 'kn', 1852 / 3600),
  factor('furlong-per-fortnight', 'velocity', 'furlong per fortnight', 'fur/fortnight', 201.168 / 1209600),

  factor('ft-s2', 'acceleration', 'foot per second squared', 'ft/s²', 0.3048),
  factor('g', 'acceleration', 'standard gravity', 'g', 9.80665),

  { kind: 'temperature', id: 'f', property: 'temperature', name: 'degree Fahrenheit', symbol: '°F', toMetric: (value) => ((value - 32) * 5) / 9 },
  { kind: 'temperature', id: 'k', property: 'temperature', name: 'kelvin', symbol: 'K', toMetric: (value) => value - 273.15 },
  { kind: 'temperature', id: 'r', property: 'temperature', name: 'degree Rankine', symbol: '°R', toMetric: (value) => ((value - 491.67) * 5) / 9 },
];

const byId = new Map(UNITS.map((unit) => [unit.id, unit]));

export const unitById = (id: string): Unit | undefined => byId.get(id);

export const unitsOf = (property: PropertyId): readonly Unit[] =>
  UNITS.filter((unit) => unit.property === property);

export const propertyById = (id: string): Property | undefined =>
  PROPERTY_IDS.includes(id as PropertyId) ? PROPERTIES[id as PropertyId] : undefined;
