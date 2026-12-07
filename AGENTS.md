# picnic-web

Unofficial web interface for the Picnic online supermarket. Talks to Picnic
through the [picnic-api](https://github.com/MRVDH/picnic-api) library. No
backend of its own and no database: all data is fetched on demand from the
Picnic API, and state lives in the URL, cookies, or client memory.

## Stack

TypeScript, Node 24+, Next.js (App Router), React 19, Tailwind CSS 4, and the
picnic-api client library. Exact versions live in [package.json](package.json).

## Project structure

- `src/app` — App Router routes; `src/app/api/*` are the server-side API routes
- `src/components` — React components
- `src/contexts` — React context providers (cart, country)
- `src/hooks` — custom hooks
- `src/lib` — API client, parsers, formatters, types, i18n
- `src/proxy.ts`, `src/generate-auth-key.mjs` — proxy config and the
  `npm run auth-key` CLI

Path alias: `@/*` maps to `src/*`.

## Conventions

- **Data flow.** No backend of its own. Client components never call Picnic
  directly — they fetch same-origin `/api/*` routes. Each route builds a
  server-side client with `buildPicnicClient(token, countryCode)`
  ([src/lib/picnic-client.ts](src/lib/picnic-client.ts)); the client is
  server-only, never import it into a client component.
- **API routes** follow one contract: read the token with `readAuthToken`
  ([src/lib/auth.ts](src/lib/auth.ts)) and return 401 `{ code: "TOKEN_EXPIRED" }`
  if absent; read the country with `readCountryCode`; wrap Picnic calls in
  try/catch and use `isApiAuthError` ([src/lib/api-error.ts](src/lib/api-error.ts))
  to map auth failures to 401, otherwise log `[/api/<route>]` and return 502.
  Follow an existing route (e.g. [src/app/api/search/route.ts](src/app/api/search/route.ts))
  when adding one.
- **`lib/` helpers.** `parse-*` transform raw Picnic/Fusion responses into app
  types, `format-*` format values for display, `extract-*` pull fields;
  `types.ts` is the shared type home. Reuse these instead of inlining transforms.
- **RSC pages.** Picnic serves some pages as React Server Components instead of
  Fusion JSON (e.g. `category-tree-root`, the search tab). Fetch those through
  `/api/rsc-pages?pageId=<id>`, or let `/api/pages/products` return them (`rscPage`
  when `getProductPage` has an RSC page). picnic-api parses the payload into a tree of
  components (`RscNode`), and `RscPageView` ([src/components/rsc/](src/components/rsc/))
  renders it from the `COMPONENTS` registry, keyed by Picnic's module name
  (`vertical-list`, `category-list`, ...). Unregistered components render only
  their children. Support a new component by adding it to the registry, not with a
  page-specific parser. Interactions go through the render context's `dispatch`, which maps
  actions (`open-deeplink`, `open-page`, `modify-cart`) to routes and cart changes
  ([rsc-actions.ts](src/lib/rsc/rsc-actions.ts)). Colors come as theme tokens (`YELLOW2`),
  resolve them with `resolveColor`.
- **CMF pages.** Many RSC pages (the home page, the promotions page, the theme pages) are
  pages of Picnic's content engine: their content is data, not components, so
  `RscPageView` has nothing to render. picnic-api reads them into a `CmfPage` of sections,
  blocks and items (`app.getHomePage` for `/api/home`, the `cmf` of
  `getProductPage` for `/api/pages/products`, which returns it as `cmfPage`), and
  `CmfPageView` ([src/components/cmf/](src/components/cmf/)) renders it. Support a new block
  or item type in picnic-api's CMF reader first, then in `CmfPageView`.
- **Internationalization.** Supported countries and locale logic live in
  [src/lib/core/i18n/](src/lib/core/i18n/) (`CountryCode`), one file per language.
  [nl.ts](src/lib/core/i18n/nl.ts) is the reference language: its keys define the
  `Translations` shape, and the other language files are checked against it, so a
  new string has to be added everywhere before the project type-checks. Any
  user-facing formatting — prices, delivery windows, image language — must work
  for every supported country.

## Personal data

Everything in this repo is public, including its history, pull request
descriptions and their edit history. Removing data afterwards means rewriting
history and asking GitHub Support to purge cached commits, pull request diffs
and forks, and it still stays readable until then.

- **Never copy real account data** into code, comments, tests, fixtures, commit
  messages, pull request descriptions or release notes. That covers names,
  addresses, email addresses, phone numbers, order and shipment numbers,
  referral codes, payment details, tokens and anything else taken from a live
  API response or a screenshot of the app.
- **Use made-up placeholders** instead: `"Jan Jansen"`, `"Dorpsstraat 1"`,
  `"1234 AB Amsterdam"`, `"user@example.com"`, `"+31 6 00000000"`, shipment
  number `"3SXXX0000000"`.
- **Anonymize captured payloads** before committing them as fixtures. Replace
  every personal field, not only the ones the code reads.
- **Describe tests in general terms** in pull requests ("the panel shows the
  account name and address"), never with the values you saw.

## Commands

- `npm run dev` — start the dev server
- `npm run build` / `npm run start` — production build and serve
- `npm run lint` — ESLint (eslint-config-next, core-web-vitals + TS)
- `npm test` — vitest (`src/**/*.test.ts`)
- `npm run format` / `npm run format:check` — Prettier
- `npm run auth-key` — CLI to generate a Picnic auth key (see README)

Verify changes with `npm test`, `npm run lint` and a build. Tests run the real picnic-api client
against hand-built Fusion pages with `fetch` stubbed ([src/test/picnic-fake.ts](src/test/picnic-fake.ts));
they never call the live API.

## Code style

Prettier enforced ([.prettierrc](.prettierrc)): 2-space indent, semicolons,
double quotes, 100-char width, es5 trailing commas. Imports are auto-sorted by
`@trivago/prettier-plugin-sort-imports` (react → next → third-party → `@/` →
relative), so don't hand-order imports. Run `npm run format` before committing.

## Environment

The app itself needs no env file: it authenticates per user via the
`picnic_auth_token` cookie. The `.env` is only for the `npm run auth-key` CLI.
To use it, copy `.env.example` to `.env` and set `PICNIC_EMAIL`,
`PICNIC_PASSWORD`, and `COUNTRY_CODE` (`NL`, `DE`, or `FR`).
