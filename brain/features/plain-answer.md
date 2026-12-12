# The plain answer

A terminal that asks for an answer gets the number, not the page.

```
$ curl https://retard.arzaroth.com/length/mi/26.2/km
42.1648128
```

The reply is one line of `text/plain`: the answer as the converter prints it, then a newline. It
is not spaced in groups of three and it carries no unit, so it can be fed straight to something
else. The unit is the one the address names, or the SI unit of the property when it names none
([shareable result](shareable-result.md)).

## Who gets it

`wantsPlain` in `src/lib/plain.ts` decides from two request headers.

| The request | The reply |
| --- | --- |
| `Accept` names `text/html` at least as strongly as `text/plain` | the page |
| `Accept` names `text/plain` more strongly than `text/html` | the plain answer |
| `Accept` names neither, and the `User-Agent` is curl, Wget, HTTPie, xh or PowerShell | the plain answer |
| anything else | the page |

So a browser gets the page, `curl` gets the number, `curl -H 'Accept: text/html'` gets the page, and
anything at all can ask for `text/plain`. A link preview asks for anything under its own name, and
it gets the page, since it wants the title ([why](../decisions.md#the-plain-answer)).

Both replies carry `Vary: Accept, User-Agent`, so a cache between the site and the reader keeps the
two apart.

## What is refused

A refused address prints the sentence the page would print, with the same status: `No such unit
here.` with a 404, and so on. The form address `/convert` redirects a terminal to the answer like
anyone else (`curl -L` follows it), and prints the refusal with its 400 when the value does not
convert.

The home page and the 404 page are prerendered files, so they are HTML for everyone.

## Sources

- `src/lib/plain.ts`, who gets plain text and the one-line reply
- `src/pages/[property]/[unit]/[value].astro`, `src/pages/[property]/[unit]/[value]/[output].astro`,
  `src/pages/convert.astro`, the routes that branch on it
- `test/plain.test.ts`, `test/e2e/plain.spec.ts`
