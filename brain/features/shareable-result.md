# Shareable result (Planned)

An answer is a link. The URL carries the property, the unit and the value, so
sharing an answer means copying the address bar, with no storage, no cookie and no
session behind it: the URL is the entire state of the site.

The shape is a path rather than a query string, because a path reads like a
sentence in a message: `/<property>/<unit>/<value>`, so a mile becomes
`/length/mile/1`, which prints 1609.344 m when it is opened. A query string would
work the same and look worse.

Because the page is rendered server-side, this URL works in a browser with
JavaScript off and with `curl`, which is the same route as the form's post target,
so there is one implementation and not two.

Nothing is remembered between visits: no history, no favourites, no last unit. A
shareable result is a link, not an account.

Planned in [ROADMAP.md](../../ROADMAP.md) M3; the print-to-terminal answer is in
Later.

## Sources

- Planned at `src/pages/` as the route, with the conversion from
  [converter.md](../architecture/converter.md)
- `ROADMAP.md` M3, Later
