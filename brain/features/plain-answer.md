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

`wantsPlain` in `src/lib/plain.ts` decides from two request headers. It weighs `text/plain` against
`text/html` in `Accept`, each by the closest range that covers it (the type itself, then `text/*`,
then `*/*`), and takes the first row that fits.

| The request | The reply |
| --- | --- |
| `Accept` refuses `text/plain` (`q=0`) | the page |
| `Accept` weighs `text/plain` above `text/html` | the plain answer |
| `Accept` weighs `text/html` above `text/plain` | the page |
| They weigh the same, or there is no `Accept`, and the `User-Agent` is curl, Wget, HTTPie, xh or PowerShell | the plain answer |
| anything else | the page |

So a browser gets the page, `curl` gets the number, `curl -H 'Accept: text/html'` gets the page, and
anything at all can ask for `text/plain`. A link preview asks for anything under its own name, and
it gets the page, since it wants the title. So does a library that lists `text/plain` beside `*/*`
([why](../decisions.md#the-plain-answer)). A weight that cannot be read is ignored with its range,
and one outside 0 to 1 is held to it.

Both replies carry `Vary: Accept, User-Agent`, so a cache between the site and the reader keeps the
two apart.

## What is refused

A refused address prints the sentence the page would print, with the same status: `No such unit
here.` with a 404, and so on. The form address `/convert` treats a terminal like
anyone else: it redirects to the answer, or to the home page when no unit is given. Only its refusal
differs, which is printed as a line with its 400.

The home page and the 404 page are prerendered files, so they are HTML for everyone.

## Sources

- `src/lib/plain.ts`, who gets plain text and the one-line reply
- `src/pages/[property]/[unit]/[value].astro`, `src/pages/[property]/[unit]/[value]/[output].astro`,
  `src/pages/convert.astro`, the routes that branch on it
- `test/plain.test.ts`, `test/e2e/plain.spec.ts`
