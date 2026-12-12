# TODO

The next concrete work, in the order it should happen, with the reasoning behind
it. The long view is in [ROADMAP.md](ROADMAP.md). Effort is S / M / L and
deliberately pessimistic.

## Now: more properties

Energy, force, power and time, then the fuel-economy reciprocal case, which is not
a factor and needs its own property type. Only the ones with a joke worth telling;
see [ROADMAP.md](ROADMAP.md) (M each).

## Later

- A print stylesheet for the answer page.

## Open decisions

- **The domain, settled for now.** `retard.arzaroth.com`, on the existing
  Cloudflare zone: it is the joke in one word and it costs nothing. `unretard.it`
  is the name to buy when the site earns it; changing it means the `site` in
  `astro.config.mjs` and the route in `wrangler.jsonc`, nothing else.
- **The deploy secret.** Set: `CLOUDFLARE_API_TOKEN` is a repository secret,
  created from `~/.config/cloudflare/marcdown-ci.token` (the no-expiry CI token;
  the `marcdown-sites.token` variant expires 2026-12-16), and the first manual
  deploy created the `retard.arzaroth.com` route. Rotate it on the Cloudflare
  account and re-set the secret when the token is rotated (S).
- **The social preview.** The icon was redrawn with the page, so the Forgejo
  repository avatar needs uploading again (S);
  GitHub's social preview has no API, so it is set by hand in the repository
  settings (S).
- **Tipping.** The original site asked for a BTC tip. Nothing here asks for
  anything; if a line stays, it points at the project, not at a wallet (S).
