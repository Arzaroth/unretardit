import { ConversionError } from './convert';
import { resolvePath } from './url';

export const VARY = 'Accept, User-Agent';

const TERMINAL = /^(?:curl|wget|httpie|xh)(?:\/|$)|powershell\//i;

function quality(accept: string, type: string): number | undefined {
  const ranges = ['*/*', `${type.slice(0, type.indexOf('/'))}/*`, type];
  let best: number | undefined;
  let closest = -1;
  for (const range of accept.split(',')) {
    const [name = '', ...parameters] = range.split(';').map((part) => part.trim().toLowerCase());
    const closeness = ranges.indexOf(name);
    if (closeness <= closest) {
      continue;
    }
    const weight = parameters.find((parameter) => parameter.startsWith('q='));
    const value = weight === undefined ? 1 : Number(weight.slice(2) || 'none');
    if (!Number.isFinite(value)) {
      continue;
    }
    closest = closeness;
    best = Math.min(1, Math.max(0, value));
  }
  return best;
}

export function wantsPlain(headers: Headers): boolean {
  const accept = headers.get('accept') ?? '';
  const plain = quality(accept, 'text/plain');
  const html = quality(accept, 'text/html');
  if (plain === 0) {
    return false;
  }
  if ((plain ?? 0) !== (html ?? 0)) {
    return (plain ?? 0) > (html ?? 0);
  }
  return TERMINAL.test(headers.get('user-agent') ?? '');
}

export function plainText(line: string, status = 200): Response {
  return new Response(`${line}\n`, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', Vary: VARY },
  });
}

export function plainAnswer(
  request: Request,
  property = '',
  unitId = '',
  raw = '',
  outputId?: string,
): Response | undefined {
  if (!wantsPlain(request.headers)) {
    return undefined;
  }
  try {
    return plainText(resolvePath(property, unitId, raw, outputId).text);
  } catch (error) {
    if (!(error instanceof ConversionError)) {
      throw error;
    }
    return plainText(error.message, 404);
  }
}
