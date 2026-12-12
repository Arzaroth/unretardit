import { ConversionError, convertToMetric, parseValue, type Answer } from './convert';
import { defaultMetricOf, metricById, unitById, type Metric, type Unit } from './units';

export const REACH = 10;
export const MAJOR = 160;
export const WIDTH = 2 * REACH * MAJOR;
export const HEIGHT = 220;

const JOINT = HEIGHT / 2;
const SIXTEENTH_RANKS = [0, 4, 3, 4, 2, 4, 3, 4, 1, 4, 3, 4, 2, 4, 3, 4] as const;
const SIXTEENTHS = SIXTEENTH_RANKS.length;
const FINEST_GAP = 0.035;
const LABEL_STEPS = [
  { every: 5, strong: 10 },
  { every: 10, strong: 100 },
  { every: 50, strong: 100 },
  { every: 100, strong: 1000 },
  { every: 500, strong: 1000 },
] as const;
const FIGURE_WIDTH = 16;
const FIGURE_ROOM = 22;
const LONGEST_LABEL = 6;
const ABSOLUTE_ZERO = -273.15;
const REST_VALUE = 3;
const UNNAMED_START = -0.6;
const FIGURE_GAP = 9;
const STAMP_GAP = 26;
const IMPERIAL_TICKS = [78, 40, 30, 22, 14] as const;
const METRIC_TICKS = [74, 62, 40, 28, 16] as const;

export interface Tick {
  readonly at: number;
  readonly rank: number;
  readonly label?: string;
  readonly strong?: boolean;
}

export interface Scale {
  readonly key: string;
  readonly unit: Unit;
  readonly output: Metric;
  readonly value: number;
  readonly step: number;
  readonly reading: boolean;
  readonly named: boolean;
  readonly start: number;
  readonly imperial: readonly Tick[];
  readonly metric: readonly Tick[];
}

function exponentOf(value: number): number {
  if (value === 0) {
    return 0;
  }
  return Number(Math.abs(value).toExponential().split('e')[1]);
}

function labelOf(count: number, exponent: number): string {
  const value = Number(`${count}e${exponent}`);
  const plain = String(value);
  const text = plain.length > LONGEST_LABEL ? value.toExponential().replace('e+', 'e') : plain;
  return text.replaceAll('-', '\u2212');
}

function unlabelledRank(index: number): number {
  if (index % 10 === 0) {
    return 2;
  }
  return index % 5 === 0 ? 3 : 4;
}

function build(unit: Unit, output: Metric, value: number, reading: boolean): Scale {
  const exponent = exponentOf(value);
  const step = 10 ** exponent;
  const toOutput = (imperial: number): number => output.fromBase(convertToMetric(unit, imperial));
  const low = toOutput(value - REACH * step);
  const span = toOutput(value + REACH * step) - low;
  if (!Number.isFinite(span) || span <= 0) {
    throw new ConversionError('range', 'That is too large to be useful.');
  }
  const place = (metric: number): number => ((metric - low) / span) * 2 * REACH - REACH;

  const floor = output.fromBase(unit.property === 'temperature' ? ABSOLUTE_ZERO : 0);
  const edge = place(floor);
  const onBlade = (at: number): boolean => at >= edge - 1e-9;

  const cursor = value / step;
  const imperial: Tick[] = [];
  const first = Math.ceil((cursor - REACH) * SIXTEENTHS);
  const last = Math.floor((cursor + REACH) * SIXTEENTHS);
  for (let index = first; index <= last; index += 1) {
    const at = index / SIXTEENTHS - cursor;
    if (!onBlade(at)) {
      continue;
    }
    const rank = SIXTEENTH_RANKS[Math.abs(index % SIXTEENTHS)]!;
    imperial.push(
      rank === 0 ? { at, rank, label: labelOf(index / SIXTEENTHS, exponent), strong: true } : { at, rank },
    );
  }

  const perMajor = span / (2 * REACH);
  let minorExponent = exponentOf(perMajor * FINEST_GAP);
  if (10 ** minorExponent < perMajor * FINEST_GAP) {
    minorExponent += 1;
  }
  const minor = 10 ** minorExponent;
  const gap = minor / perMajor;
  const marks: { index: number; at: number }[] = [];
  const high = low + span;
  for (let index = Math.ceil(low / minor); index <= Math.floor(high / minor); index += 1) {
    const at = place(index * minor);
    if (onBlade(at)) {
      marks.push({ index, at });
    }
  }
  const fits = (every: number): boolean => {
    const longest = Math.max(
      0,
      ...marks.filter((mark) => mark.index % every === 0).map((mark) => labelOf(mark.index, minorExponent).length),
    );
    return gap * every * MAJOR >= longest * FIGURE_WIDTH + FIGURE_ROOM;
  };
  const labelled = LABEL_STEPS.find((step) => fits(step.every)) ?? LABEL_STEPS[LABEL_STEPS.length - 1]!;
  const metric: Tick[] = marks.map(({ index, at }) => {
    if (index % labelled.every === 0) {
      const strong = index % labelled.strong === 0;
      return { at, rank: strong ? 0 : 1, label: labelOf(index, minorExponent), strong };
    }
    return { at, rank: unlabelledRank(index) };
  });

  return {
    key: `${unit.id}|${output.id}|${value}|${reading}`,
    unit,
    output,
    value,
    step,
    reading,
    named: true,
    start: Math.max(-REACH, edge),
    imperial,
    metric,
  };
}

function atRest(unitId: string): Scale {
  const picked = unitById(unitId);
  if (picked) {
    return build(picked, defaultMetricOf(picked.property), REST_VALUE, false);
  }
  const unnamed = build(unitById('in')!, metricById('length', 'cm')!, REST_VALUE, false);
  const shift = UNNAMED_START - unnamed.start;
  const moved = (ticks: readonly Tick[]): Tick[] =>
    ticks.map((tick) => ({ ...tick, at: tick.at + shift })).filter((tick) => tick.at <= REACH);
  return {
    ...unnamed,
    key: 'unnamed',
    named: false,
    value: unnamed.value - shift * unnamed.step,
    start: UNNAMED_START,
    imperial: moved(unnamed.imperial),
    metric: moved(unnamed.metric),
  };
}

export function scaleFor(result?: Answer, unitId = ''): Scale {
  if (!result) {
    return atRest(unitId);
  }
  try {
    return build(result.unit, result.output, parseValue(result.input), true);
  } catch (error) {
    if (!(error instanceof ConversionError)) {
      throw error;
    }
    return atRest(result.unit.id);
  }
}

const x = (at: number): number => Math.round((WIDTH / 2 + at * MAJOR) * 100) / 100;

function strokes(ticks: readonly Tick[], heights: readonly number[], direction: 1 | -1): string {
  return heights
    .map((height, rank) => {
      const path = ticks
        .filter((tick) => tick.rank === rank)
        .map((tick) => `M${x(tick.at)} ${JOINT}v${direction * height}`)
        .join('');
      return path === '' ? '' : `<path class="tick rank-${rank}" d="${path}"/>`;
    })
    .join('');
}

function figures(ticks: readonly Tick[], baseline: number): string {
  return ticks
    .filter((tick) => tick.label !== undefined)
    .map(
      (tick) =>
        `<text class="${tick.strong ? 'figure strong' : 'figure'}" x="${x(tick.at) + FIGURE_GAP}" y="${baseline}">${tick.label}</text>`,
    )
    .join('');
}

function stamp(scale: Scale, name: string, baseline: number): string {
  if (scale.start <= -REACH) {
    return '';
  }
  return `<text class="stamp" x="${x(scale.start) - STAMP_GAP}" y="${baseline}">${name}</text>`;
}

const imperialName = (scale: Scale): string => (scale.named ? scale.unit.name : 'imperial');
const metricName = (scale: Scale): string => (scale.named ? scale.output.name : 'metric');

export function drawScale(scale: Scale): string {
  return [
    '<g class="blade boxwood">',
    `<rect class="body" x="0" y="0" width="${WIDTH}" height="${JOINT}"/>`,
    stamp(scale, imperialName(scale), 74),
    strokes(scale.imperial, IMPERIAL_TICKS, -1),
    scale.named ? figures(scale.imperial, 46) : '',
    '</g>',
    '<g class="blade steel">',
    `<rect class="body" x="0" y="${JOINT}" width="${WIDTH}" height="${JOINT}"/>`,
    stamp(scale, metricName(scale), 170),
    strokes(scale.metric, METRIC_TICKS, 1),
    scale.named ? figures(scale.metric, 196) : '',
    '</g>',
  ].join('');
}

const withArticle = (name: string): string => `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;

export function describeScale(scale: Scale): string {
  const rules = `${withArticle(imperialName(scale))} rule lying against ${withArticle(metricName(scale))} rule`;
  const sentence = scale.reading ? `${rules}, with a hairline at ${scale.value} ${scale.unit.symbol}.` : `${rules}.`;
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
