import { answer, ConversionError } from '../lib/convert';
import { defaultMetricOf, metricsOf, unitById } from '../lib/units';
import { canonicalPath } from '../lib/url';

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
  const outputSelect = form.querySelector<HTMLSelectElement>('select[name="to"]');
  const outputField = form.querySelector<HTMLElement>('[data-output-field]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const answerSection = scope.querySelector<HTMLElement>('[data-answer]');
  const from = scope.querySelector<HTMLElement>('[data-from]');
  const resultText = scope.querySelector<HTMLElement>('[data-result]');
  const resultUnit = scope.querySelector<HTMLElement>('[data-result-unit]');
  const share = scope.querySelector<HTMLElement>('[data-share]');
  const shareLink = scope.querySelector<HTMLAnchorElement>('[data-share-link]');
  const shareText = scope.querySelector<HTMLElement>('[data-share-text]');
  const copy = scope.querySelector<HTMLButtonElement>('[data-copy]');
  const error = scope.querySelector<HTMLElement>('[data-error]');

  if (!valueInput || !unitSelect || !outputSelect || !outputField || !answerSection || !share || !error) {
    return;
  }

  const baseTitle = document.title;
  const canCopy = Boolean(navigator.clipboard);
  const site = scope.dataset.site || window.location.origin;

  outputField.hidden = false;
  outputSelect.disabled = false;
  if (submit) {
    submit.hidden = true;
  }

  const fillOutputs = (unitId: string, keep: string): void => {
    const unit = unitById(unitId);
    if (!unit) {
      outputSelect.replaceChildren();
      return;
    }
    outputSelect.replaceChildren(
      ...metricsOf(unit.property).map((metric) => {
        const option = document.createElement('option');
        option.value = metric.id;
        option.textContent = `${metric.name} (${metric.symbol})`;
        return option;
      }),
    );
    const valid = metricsOf(unit.property).some((metric) => metric.id === keep);
    outputSelect.value = valid ? keep : defaultMetricOf(unit.property).id;
  };

  const idle = (): void => {
    answerSection.hidden = true;
    share.hidden = true;
    error.hidden = true;
    if (copy) {
      copy.hidden = !canCopy;
    }
    document.title = baseTitle;
  };

  const render = (showError: boolean): void => {
    if (unitSelect.value === '' || valueInput.value.trim() === '') {
      idle();
      return;
    }
    try {
      const result = answer(unitSelect.value, valueInput.value, outputSelect.value);
      setText(from, `${result.input} ${result.unit.symbol}`);
      setText(resultText, result.text);
      setText(resultUnit, result.output.symbol);
      answerSection.hidden = false;
      error.hidden = true;

      const defaultOutput = defaultMetricOf(result.unit.property).id;
      const path = canonicalPath(
        result.unit,
        result.input,
        result.output.id === defaultOutput ? undefined : result.output.id,
      );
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
      answerSection.hidden = true;
      share.hidden = true;
      setText(error, caught.message);
      error.hidden = !showError;
    }
  };

  fillOutputs(unitSelect.value, outputSelect.value);
  if (unitSelect.value !== '') {
    render(false);
  }

  valueInput.addEventListener('input', () => render(false));
  valueInput.addEventListener('blur', () => render(true));
  unitSelect.addEventListener('change', () => {
    fillOutputs(unitSelect.value, outputSelect.value);
    render(true);
  });
  outputSelect.addEventListener('change', () => render(true));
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
