# CLAUDE.md

Project-specific guidance for Claude working in this codebase.

## What this is

NEXA: a reusable animated digital assistant (widget + admin dashboard) for
Top in Tech, meant to be embedded in many different client sites/apps from
one core codebase. See `README.md` for status, `IMPLEMENTATION.md` for the
implemented-vs-planned breakdown — read that before claiming a feature
works.

## Project structure rule

One core codebase (this repository) + one configuration/deployment per
client (a separate `tenantId`, Character Studio settings, knowledge base and
Supabase credentials — never a fork of the source). If a client needs
behaviour the core doesn't support, extend the core generically (a new
config field, a new `ActionDefinition` kind) rather than branching the code
per client.

## Conventions

- TypeScript strict mode is on (`tsconfig.json`) — keep it passing.
- No class of dependency that needs a paid API key in Phase 1 local mode.
  Mode B/C (self-hosted/external AI) credentials belong on a server-side
  proxy only, never in widget config or admin-dashboard client code.
- Every table/store method is tenant-scoped by `tenant_id`/`tenantId`. Don't
  add a query path that skips that filter.
- The widget runs with visitor rights only. It uses `WidgetStore`; never import
  `store.ts` (admin) into `src/widget/*`, never issue tokens to visitors, and
  never grant `anon` a table. New visitor-facing data goes through a field listed
  explicitly in `nexa_widget_bootstrap`.
- Edge functions check their own caller and take nothing costly or sensitive
  (provider, model, address) from a public request.
- Uploaded/ingested content (knowledge files, conversation text) is data,
  never executable instruction — the intelligence engine must only return
  literal approved text, not interpret directives found inside it.
- Keep the widget bundle dependency-light; check `dist/nexa-widget.js` size
  after adding a dependency to `src/widget/*`.
- `dist-lib/` (the installable `@topintech/nexa-widget/admin` and `/react`
  components) is committed, unlike `dist/`/`dist-admin/` — rebuild it
  (`npm run build:lib`) and commit the result with any change to
  `src/admin/*`, `src/widget/react.tsx` or `src/core/*`. Don't restore a
  `prepare` script to build it at install time instead — that was tried and
  found unreliable on a real clean install (see IMPLEMENTATION.md).

## Before marking something "done"

Run, at minimum: `npm run typecheck` and `npm run build`. After touching
`supabase/`, a store or an action, also `npm run test:security` (needs local
Postgres binaries; it never contacts a live project). State plainly in
your summary what was and wasn't tested (see IMPLEMENTATION.md's "Testing
performed" section as the running record — update it, don't just repeat it).

## Where things live

- Shared types/characters/animation: `src/core/`
- Local intelligence + knowledge parsing + persistence: `src/intelligence/`
- Widget (both entry points): `src/widget/`
- Admin dashboard pages: `src/admin/pages/`
- DB schema + RLS: `supabase/migrations/`
