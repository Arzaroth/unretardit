# Shareable result

An answer is a link. The URL carries the property, the unit and the value, so
sharing an answer means copying the address bar, with no storage, no cookie and no
session behind it: the URL is the entire state of the site.

The shape is a path rather than a query string, because a path reads like a
sentence in a message: `/<property>/<unit>/<value>`, so a mile becomes
`/length/mi/1`, which prints 1609.344 m when it is opened. A query string would
work the same and look worse. The unit id is the short one the model uses (`mi`,
`ft`, `gal`), so the path stays typable.

Because the page is rendered server-side, this URL works in a browser with
JavaScript off and with `curl`, which is the same route the form submission
redirects to, so there is one implementation and not two. `canonicalPath()` builds
the path from the unit and the trimmed input; `resolvePath()` reads it back and
refuses a unit filed under the wrong property, so a hand-typed address fails the
same way the model would.

The answer page prints the absolute link (built from `Astro.site`, so it follows the
configured domain) and, when the browser can copy, a copy button. The button is
enhancement: it is hidden until the script finds `navigator.clipboard`, so with
JavaScript off the link is still there to select.

Nothing is remembered between visits: no history, no favourites, no last unit. A
shareable result is a link, not an account.

## Sources

- `src/pages/[property]/[unit]/[value].astro`, `src/lib/url.ts`
- `src/lib/lookup.ts` builds the table's links the same way
- `test/url.test.ts`, `test/e2e/converter.spec.ts`
- `ROADMAP.md` M3
