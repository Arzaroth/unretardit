import { describe, expect, test } from 'vitest';
import { plainAnswer, plainText, VARY, wantsPlain } from '../src/lib/plain';

const BROWSER = 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0';
const BROWSER_ACCEPT = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8';

function headers(userAgent?: string, accept?: string): Headers {
  const result = new Headers();
  if (userAgent !== undefined) {
    result.set('User-Agent', userAgent);
  }
  if (accept !== undefined) {
    result.set('Accept', accept);
  }
  return result;
}

function ask(path: string, userAgent = 'curl/8.5.0', accept = '*/*'): Request {
  return new Request(`https://retard.arzaroth.com${path}`, { headers: headers(userAgent, accept) });
}

describe('who gets plain text', () => {
  test('a terminal client that asks for anything', () => {
    for (const client of ['curl/8.5.0', 'Wget/1.21.4', 'HTTPie/3.2.2', 'xh/0.22.2']) {
      expect(wantsPlain(headers(client, '*/*'))).toBe(true);
    }
    expect(wantsPlain(headers('curl/8.5.0'))).toBe(true);
    expect(wantsPlain(headers('Mozilla/5.0 (Windows NT 10.0) WindowsPowerShell/5.1.19041.1'))).toBe(true);
    expect(wantsPlain(headers('Mozilla/5.0 (Windows NT 10.0; Microsoft Windows 10.0.19045; en-GB) PowerShell/7.4.0'))).toBe(
      true,
    );
  });

  test('not a browser', () => {
    expect(wantsPlain(headers(BROWSER, BROWSER_ACCEPT))).toBe(false);
  });

  test('not a link preview, which asks for anything under its own name', () => {
    expect(wantsPlain(headers('Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)', '*/*'))).toBe(false);
    expect(wantsPlain(headers('facebookexternalhit/1.1', '*/*'))).toBe(false);
    expect(wantsPlain(headers())).toBe(false);
  });

  test('a name that only contains a terminal client is not one', () => {
    expect(wantsPlain(headers('libcurl-agent/1.0', '*/*'))).toBe(false);
    expect(wantsPlain(headers('pycurl/7.45', '*/*'))).toBe(false);
  });

  test('anyone who asks for text/plain', () => {
    expect(wantsPlain(headers(BROWSER, 'text/plain'))).toBe(true);
    expect(wantsPlain(headers(BROWSER, 'TEXT/PLAIN; charset=utf-8'))).toBe(true);
    expect(wantsPlain(headers(BROWSER, 'text/html;q=0.5, text/plain'))).toBe(true);
    expect(wantsPlain(headers(BROWSER, 'text/plain;q=0.9, text/html;q=0.2'))).toBe(true);
  });

  test('a terminal client that asks for the page gets the page', () => {
    expect(wantsPlain(headers('curl/8.5.0', 'text/html'))).toBe(false);
    expect(wantsPlain(headers('curl/8.5.0', 'text/html, text/plain'))).toBe(false);
    expect(wantsPlain(headers('curl/8.5.0', 'text/plain;q=0.1, text/html'))).toBe(false);
  });

  test('a refused or unreadable weight counts for nothing', () => {
    expect(wantsPlain(headers(BROWSER, 'text/plain;q=0'))).toBe(false);
    expect(wantsPlain(headers(BROWSER, 'text/plain;q=lots'))).toBe(false);
    expect(wantsPlain(headers('curl/8.5.0', 'text/html;q=0'))).toBe(true);
  });
});

describe('the plain line', () => {
  test('is one line of text, and says what it varies on', async () => {
    const response = plainText('1609.344');

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    expect(response.headers.get('Vary')).toBe(VARY);
    expect(await response.text()).toBe('1609.344\n');
  });

  test('carries the status it is given', () => {
    expect(plainText('That is not a number.', 400).status).toBe(400);
  });
});

describe('the plain answer', () => {
  test('is the number and nothing else', async () => {
    const response = plainAnswer(ask('/length/mi/1'), 'length', 'mi', '1');

    expect(response?.status).toBe(200);
    expect(await response?.text()).toBe('1609.344\n');
  });

  test('is in the metric unit the address names', async () => {
    const response = plainAnswer(ask('/length/mi/26.2/km'), 'length', 'mi', '26.2', 'km');

    expect(await response?.text()).toBe('42.1648128\n');
  });

  test('is not grouped, so it can be fed to something else', async () => {
    const response = plainAnswer(ask('/length/mi/1000'), 'length', 'mi', '1000');

    expect(await response?.text()).toBe('1609344\n');
  });

  test('a refusal is the sentence the page would print, with its status', async () => {
    const response = plainAnswer(ask('/length/km/1'), 'length', 'km', '1');

    expect(response?.status).toBe(404);
    expect(await response?.text()).toBe('No such unit here.\n');
  });

  test('missing segments are refused, not answered', async () => {
    const response = plainAnswer(ask('/length'));

    expect(response?.status).toBe(404);
    expect(await response?.text()).toBe('No such unit here.\n');
  });

  test('a browser gets none, and the page is rendered instead', () => {
    expect(plainAnswer(ask('/length/mi/1', BROWSER, BROWSER_ACCEPT), 'length', 'mi', '1')).toBeUndefined();
  });

  test('a failure that is not a refusal is not turned into an answer', () => {
    const value = 1 as unknown as string;

    expect(() => plainAnswer(ask('/length/mi/1'), 'length', 'mi', value)).toThrow(TypeError);
  });
});
