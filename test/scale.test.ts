import { describe, expect, test } from 'vitest';
import { answer } from '../src/lib/convert';
import { describeScale, drawScale, HEIGHT, MAJOR, REACH, scaleFor, WIDTH } from '../src/lib/scale';
import { metricsOf, UNITS } from '../src/lib/units';

const labels = (ticks: readonly { label?: string }[]): string[] =>
  ticks.flatMap((tick) => (tick.label === undefined ? [] : [tick.label]));

describe('the scale under a reading', () => {
  test('the hairline sits on the value, and both rules agree there', () => {
    const scale = scaleFor(answer('mi', '2', 'km'));

    expect(scale.reading).toBe(true);
    expect(scale.step).toBe(1);
    expect(scale.imperial.find((tick) => tick.label === '2')?.at).toBeCloseTo(0, 9);
    const three = scale.metric.find((tick) => tick.label === '3');
    expect(three?.at).toBeCloseTo(3 / 1.609344 - 2, 9);
  });

  test('the imperial rule is cut in sixteenths and labelled on the whole steps', () => {
    const scale = scaleFor(answer('ft', '6'));
    const between = scale.imperial.filter((tick) => tick.at > 0 && tick.at < 1);

    expect(between).toHaveLength(15);
    expect(between.map((tick) => tick.rank)).toEqual([4, 3, 4, 2, 4, 3, 4, 1, 4, 3, 4, 2, 4, 3, 4]);
    expect(labels(scale.imperial)).toContain('7');
    expect(scale.imperial.every((tick) => (tick.label === undefined) === (tick.rank !== 0))).toBe(true);
  });

  test('the metric rule is cut in tens', () => {
    const scale = scaleFor(answer('in', '1', 'cm'));
    const firstCentimetre = scale.metric.filter((tick) => tick.at > -1 + 1e-9 && tick.at < -1 + 1 / 2.54 - 1e-9);

    expect(firstCentimetre).toHaveLength(9);
    expect(firstCentimetre.map((tick) => tick.rank)).toEqual([4, 4, 4, 4, 3, 4, 4, 4, 4]);
    expect(labels(scale.metric)).toEqual(expect.arrayContaining(['0', '1', '2', '10', '20']));
    expect(scale.metric.find((tick) => tick.label === '10')?.strong).toBe(true);
    expect(scale.metric.find((tick) => tick.label === '7')?.strong).toBe(false);
  });

  test('the step follows the size of the value', () => {
    expect(scaleFor(answer('mph', '60')).step).toBe(10);
    expect(scaleFor(answer('in', '0.25')).step).toBeCloseTo(0.1, 12);
    expect(scaleFor(answer('f', '0')).step).toBe(1);
    expect(scaleFor(answer('mi', '26.2')).step).toBe(10);
  });

  test('a measurement starts at nothing, so the rules do too', () => {
    const scale = scaleFor(answer('mi', '1'));

    expect(scale.start).toBeCloseTo(-1, 9);
    expect(Math.min(...scale.imperial.map((tick) => tick.at))).toBeCloseTo(-1, 9);
    expect(Math.min(...scale.metric.map((tick) => tick.at))).toBeCloseTo(-1, 9);
    expect(labels(scale.imperial)[0]).toBe('0');
  });

  test('a temperature rule runs below zero and stops at absolute zero', () => {
    const cold = scaleFor(answer('f', '-40'));
    expect(labels(cold.imperial)).toContain('−50');
    expect(cold.metric.find((tick) => tick.label === '−40')?.at).toBeCloseTo(0, 9);
    expect(cold.start).toBe(-REACH);

    const coldest = scaleFor(answer('f', '-459', 'k'));
    expect(coldest.start).toBeCloseTo(-0.0067, 4);
    expect(labels(coldest.metric)[0]).toBe('0');
  });

  test('however cold the value, the end of the rule stays in the window', () => {
    const scale = scaleFor(answer('f', '-9000'));

    expect(scale.start).toBeGreaterThan(0);
    expect(scale.start).toBeLessThan(REACH);
  });

  test('long labels fall back to an exponent', () => {
    expect(labels(scaleFor(answer('mi', '3e9')).imperial)).toContain('4e9');
    expect(labels(scaleFor(answer('in', '0.000002')).imperial)).toContain('3e\u22126');
    expect(labels(scaleFor(answer('in', '2e-9')).imperial)).toContain('3e\u22129');
  });
});

describe('the figures', () => {
  const values = ['0.003', '0.25', '1', '2.5', '9.99', '26.2', '60', '98.6', '459', '1234.5', '70000', '3e9'];
  const widthOf = (label: string): number => label.length * 16;

  test('no figure on the metric rule runs into the next one', () => {
    for (const unit of UNITS) {
      for (const output of metricsOf(unit.property)) {
        for (const raw of values) {
          const figures = scaleFor(answer(unit.id, raw, output.id)).metric.filter((tick) => tick.label !== undefined);
          expect(figures.length, `${raw} ${unit.id} in ${output.id}`).toBeGreaterThan(2);
          for (let index = 1; index < figures.length; index += 1) {
            const room = (figures[index]!.at - figures[index - 1]!.at) * MAJOR;
            expect(room, `${raw} ${unit.id} in ${output.id}`).toBeGreaterThan(widthOf(figures[index - 1]!.label!));
          }
        }
      }
    }
  });

  test('no figure on the imperial rule runs into the next one', () => {
    for (const unit of UNITS) {
      for (const raw of [...values, '5e-7', '-40', '0']) {
        if (raw === '-40' && unit.property !== 'temperature') {
          continue;
        }
        for (const tick of scaleFor(answer(unit.id, raw)).imperial) {
          expect((tick.label ?? '').length, `${raw} ${unit.id}`).toBeLessThanOrEqual(6);
        }
      }
    }
  });

  test('an inch read in kilometres is labelled every five ten-thousandths', () => {
    const scale = scaleFor(answer('in', '26.2', 'km'));
    const figures = scale.metric.flatMap((tick) => (tick.label === undefined ? [] : [tick.label]));

    expect(figures.slice(0, 4)).toEqual(['0', '0.0005', '0.001', '0.0015']);
    expect(scale.metric.find((tick) => tick.label === '0.001')?.strong).toBe(true);
    expect(scale.metric.find((tick) => tick.label === '0.0005')?.strong).toBe(false);
  });
});

describe('the scale at rest', () => {
  test('with nothing picked the rules name no unit and carry no figures', () => {
    const scale = scaleFor();
    const markup = drawScale(scale);

    expect(scale.reading).toBe(false);
    expect(scale.named).toBe(false);
    expect(markup).toMatch(/<text class="stamp"[^>]*>imperial<\/text>/);
    expect(markup).toMatch(/<text class="stamp"[^>]*>metric<\/text>/);
    expect(markup).not.toContain('class="figure');
    expect(markup).not.toContain('inch');
    expect(markup).toContain('class="tick rank-0"');
  });

  test('with nothing picked the rules begin near the middle, where a phone still shows the stamps', () => {
    const scale = scaleFor();
    const phone = (320 / 150) * HEIGHT;
    const [, edge] = /<text class="stamp" x="([\d.]+)"/.exec(drawScale(scale)) ?? [];

    expect(scale.key).toBe('unnamed');
    expect(scale.start).toBeGreaterThan(-1);
    expect(scale.start).toBeLessThan(0);
    expect(Number(edge)).toBeGreaterThan(WIDTH / 2 - phone / 2 + 100);
    expect(Number(edge)).toBeLessThan(WIDTH / 2);
    expect(Math.min(...scale.imperial.map((tick) => tick.at))).toBeCloseTo(scale.start);
    expect(Math.max(...scale.imperial.map((tick) => tick.at))).toBeLessThanOrEqual(REACH);
    expect(Math.max(...scale.metric.map((tick) => tick.at))).toBeLessThanOrEqual(REACH);
    expect(scale.imperial.some((tick) => tick.at > REACH - 0.1)).toBe(true);
  });

  test('an unknown unit is the rules with nothing picked', () => {
    expect(scaleFor(undefined, 'smoot').key).toBe('unnamed');
  });

  test('the inch picked is not the rules with nothing picked', () => {
    const picked = scaleFor(undefined, 'in');

    expect(picked.named).toBe(true);
    expect(picked.key).not.toBe(scaleFor().key);
    expect(drawScale(picked)).toMatch(/<text class="stamp"[^>]*>inch<\/text>/);
    expect(drawScale(picked)).toContain('class="figure');
  });

  test('with a unit picked it is that unit against its SI one', () => {
    const scale = scaleFor(undefined, 'gal');

    expect(scale.reading).toBe(false);
    expect(scale.unit.id).toBe('gal');
    expect(scale.output.id).toBe('l');
  });

  test('a value too small or too large to lay out falls back to the rule at rest', () => {
    for (const raw of ['5e-324', '1e308']) {
      const scale = scaleFor(answer('ft', raw));
      expect(scale.reading).toBe(false);
      expect(scale.named).toBe(true);
      expect(scale.unit.id).toBe('ft');
      expect(scale.key).toBe(scaleFor(undefined, 'ft').key);
    }
  });

  test('the key changes with what is drawn', () => {
    const keys = [
      scaleFor().key,
      scaleFor(undefined, 'mi').key,
      scaleFor(answer('mi', '1')).key,
      scaleFor(answer('mi', '2')).key,
      scaleFor(answer('mi', '2', 'km')).key,
    ];
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('the drawing', () => {
  test('it draws both blades inside the frame', () => {
    const markup = drawScale(scaleFor(answer('mi', '26.2', 'km')));

    expect(WIDTH).toBe(2 * REACH * MAJOR);
    expect(markup).toContain('<g class="blade boxwood">');
    expect(markup).toContain('<g class="blade steel">');
    expect(markup).toContain(`height="${HEIGHT / 2}"`);
    expect(markup).toContain('class="tick rank-0"');
    expect(markup).toMatch(/<text class="figure strong" x="[\d.]+" y="46">20<\/text>/);
    expect(markup).not.toContain('NaN');
  });

  test('the blank lead before the first mark carries the name of each rule', () => {
    const lead = drawScale(scaleFor(answer('mi', '1', 'km')));
    expect(lead).toMatch(/<text class="stamp" x="1414" y="74">mile<\/text>/);
    expect(lead).toMatch(/<text class="stamp" x="1414" y="170">kilometre<\/text>/);

    expect(drawScale(scaleFor(answer('f', '70')))).not.toContain('class="stamp"');
  });

  test('the blades run the whole width whatever the value', () => {
    for (const raw of ['1', '70', '5000000']) {
      const markup = drawScale(scaleFor(answer('mi', raw)));
      expect(markup.match(new RegExp(`<rect class="body" x="0" y="\\d+" width="${WIDTH}"`, 'g'))).toHaveLength(2);
    }
  });

  test('it says what it shows', () => {
    expect(describeScale(scaleFor())).toBe('An imperial rule lying against a metric rule.');
    expect(describeScale(scaleFor(undefined, 'in'))).toBe('An inch rule lying against a metre rule.');
    expect(describeScale(scaleFor(answer('mi', '2', 'km')))).toBe(
      'A mile rule lying against a kilometre rule, with a hairline at 2 mi.',
    );
  });
});
