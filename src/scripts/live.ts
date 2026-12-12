import { answer, ConversionError, type Answer } from '../lib/convert';
import { groupDigits } from '../lib/format';
import { describeScale, drawScale, MAJOR, scaleFor, WIDTH, type Scale } from '../lib/scale';
import { defaultMetricOf, metricsOf, unitById } from '../lib/units';
import { canonicalPath } from '../lib/url';

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

function setText(node: Element | null, text: string): void {
  if (node) {
    node.textContent = text;
  }
}

export function initConverter(form: HTMLFormElement): void {
  const scope = form.closest<HTMLElement>('[data-converter-scope]');
  if (!scope) {
    return;
  }

  const valueInput = form.querySelector<HTMLInputElement>('input[name="value"]');
  const unitSelect = form.querySelector<HTMLSelectElement>('select[name="unit"]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const tape = scope.querySelector<SVGSVGElement>('[data-tape]');
  const tapeBody = scope.querySelector<SVGGElement>('[data-tape-body]');
  const hairline = scope.querySelector<HTMLElement>('[data-hairline]');
  const answerSection = scope.querySelector<HTMLElement>('[data-answer]');
  const from = scope.querySelector<HTMLElement>('[data-from]');
  const to = scope.querySelector<HTMLElement>('[data-to]');
  const resultText = scope.querySelector<HTMLElement>('[data-result]');
  const resultUnit = scope.querySelector<HTMLElement>('[data-result-unit]');
  const outputs = scope.querySelector<HTMLElement>('[data-outputs]');
  const share = scope.querySelector<HTMLElement>('[data-share]');
  const shareLink = scope.querySelector<HTMLAnchorElement>('[data-share-link]');
  const shareText = scope.querySelector<HTMLElement>('[data-share-text]');
  const copy = scope.querySelector<HTMLButtonElement>('[data-copy]');
  const hint = scope.querySelector<HTMLElement>('[data-hint]');
  const error = scope.querySelector<HTMLElement>('[data-error]');

  if (!valueInput || !unitSelect || !tape || !tapeBody || !answerSection || !outputs || !share || !error) {
    return;
  }

  const baseTitle = document.title;
  const canCopy = Boolean(navigator.clipboard);
  const site = scope.dataset.site || window.location.origin;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  let outputId = outputs.querySelector<HTMLElement>('[aria-current="true"]')?.dataset.output ?? '';
  let drawn: Scale | undefined;

  if (submit) {
    submit.hidden = true;
  }

  const fitValue = (): void => {
    if (!CSS.supports('field-sizing', 'content')) {
      valueInput.style.width = `${Math.max(3, valueInput.value.length + 1)}ch`;
    }
  };

  const drawTape = (scale: Scale): void => {
    if (scale.key === (drawn?.key ?? tape.dataset.key)) {
      drawn ??= scale;
      return;
    }
    tape.classList.remove('entering');
    tapeBody.innerHTML = drawScale(scale);
    tape.setAttribute('aria-label', describeScale(scale));
    tape.dataset.key = scale.key;
    if (hairline) {
      hairline.hidden = !scale.reading;
    }

    const before = drawn;
    drawn = scale;
    if (still.matches || !before) {
      return;
    }
    const sameRule =
      before.named === scale.named &&
      before.unit.id === scale.unit.id &&
      before.output.id === scale.output.id &&
      before.step === scale.step;
    if (sameRule) {
      const slide = ((scale.value - before.value) / scale.step) * MAJOR;
      const shift = Math.max(-WIDTH / 2, Math.min(WIDTH / 2, slide));
      tapeBody.animate([{ transform: `translateX(${shift}px)` }, { transform: 'translateX(0)' }], {
        duration: 420,
        easing: EASE,
      });
      return;
    }
    const zoom = Math.max(0.6, Math.min(1.6, scale.step / before.step));
    tapeBody.animate(
      [
        { transform: `scaleX(${zoom})`, opacity: 0.2 },
        { transform: 'scaleX(1)', opacity: 1 },
      ],
      { duration: 360, easing: EASE },
    );
  };

  const drawOutputs = (result: Answer): void => {
    const metrics = metricsOf(result.unit.property);
    const links = [...outputs.querySelectorAll<HTMLAnchorElement>('a[data-output]')];
    const current =
      links.length === metrics.length && links.every((link, index) => link.dataset.output === metrics[index]?.id);
    if (!current) {
      outputs.replaceChildren(
        ...metrics.map((metric) => {
          const link = document.createElement('a');
          link.dataset.output = metric.id;
          link.setAttribute('aria-label', `${metric.name} (${metric.symbol})`);
          link.textContent = metric.symbol;
          return link;
        }),
      );
    }
    for (const link of outputs.querySelectorAll<HTMLAnchorElement>('a[data-output]')) {
      link.href = canonicalPath(result.unit, result.input, link.dataset.output);
      if (link.dataset.output === result.output.id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  };

  const rest = (): void => {
    answerSection.hidden = true;
    outputs.hidden = true;
    share.hidden = true;
    drawTape(scaleFor(undefined, unitSelect.value));
    document.title = baseTitle;
  };

  const idle = (): void => {
    rest();
    error.hidden = true;
    if (hint) {
      hint.hidden = false;
    }
  };

  const render = (showError: boolean): void => {
    fitValue();
    if (unitSelect.value === '' || valueInput.value.trim() === '') {
      idle();
      return;
    }
    try {
      const result = answer(unitSelect.value, valueInput.value, outputId);
      setText(from, `${result.input} ${result.unit.symbol}`);
      resultText?.replaceChildren(
        ...groupDigits(result.text).map((group) => {
          const span = document.createElement('span');
          span.textContent = group;
          return span;
        }),
      );
      setText(resultUnit, result.output.symbol);
      to?.style.setProperty('--length', String(result.text.length + result.output.symbol.length + 1));
      answerSection.hidden = false;
      error.hidden = true;
      if (hint) {
        hint.hidden = true;
      }

      drawOutputs(result);
      outputs.hidden = false;
      drawTape(scaleFor(result));

      const path = canonicalPath(result.unit, result.input, result.output.id);
      const absolute = new URL(path, site).href;
      shareLink?.setAttribute('href', path);
      setText(shareText, absolute);
      if (copy) {
        copy.dataset.copy = absolute;
        copy.hidden = !canCopy;
      }
      share.hidden = false;
      document.title = `${result.input} ${result.unit.symbol} = ${result.text} ${result.output.symbol} - unretardit`;
      window.history.replaceState(null, '', path);
    } catch (caught) {
      if (!(caught instanceof ConversionError)) {
        throw caught;
      }
      rest();
      setText(error, caught.message);
      error.hidden = !showError;
      if (hint) {
        hint.hidden = showError;
      }
    }
  };

  const resetOutput = (): void => {
    const unit = unitById(unitSelect.value);
    const known = unit ? metricsOf(unit.property).some((metric) => metric.id === outputId) : false;
    outputId = unit && !known ? defaultMetricOf(unit.property).id : outputId;
  };

  if (copy) {
    copy.hidden = !canCopy;
  }
  if (unitSelect.value !== '') {
    render(false);
  } else {
    fitValue();
  }

  valueInput.addEventListener('input', () => render(false));
  valueInput.addEventListener('blur', () => render(true));
  unitSelect.addEventListener('change', () => {
    resetOutput();
    render(true);
  });
  outputs.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-output]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    outputId = link.dataset.output ?? '';
    render(true);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    render(true);
  });

  if (copy) {
    copy.addEventListener('click', () => {
      const target = copy.dataset.copy;
      if (!target) {
        return;
      }
      void navigator.clipboard.writeText(target).then(() => {
        copy.textContent = 'Copied';
        window.setTimeout(() => {
          copy.textContent = 'Copy link';
        }, 1500);
      });
    });
  }
}
