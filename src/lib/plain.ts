import { ConversionError } from './convert';
import { resolvePath } from './url';

export const VARY = 'Accept, User-Agent';

const TERMINAL = /^(?:curl|wget|httpie|xh)\/|powershell\//i;

function quality(accept: string, type: string): number {
  for (const range of accept.split(',')) {
    const [name, ...parameters] = range.split(';').map((part) => part.trim().toLowerCase());
    if (name !== type) {
      continue;
    }
    const weight = parameters.find((parameter) => parameter.startsWith('q='));
    const value = weight === undefined ? 1 : Number(weight.slice(2));
    return Number.isFinite(value) ? value : 0;
  }
  return 0;
}

export function wantsPlain(headers: Headers): boolean {
  const accept = headers.get('accept') ?? '';
  const plain = quality(accept, 'text/plain');
  const html = quality(accept, 'text/html');
  if (plain !== html) {
    return plain > html;
  }
  if (html > 0) {
    return false;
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
