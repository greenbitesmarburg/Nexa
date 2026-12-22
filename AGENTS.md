# AGENTS.md

Instructions for any coding agent (Claude Code, or another) working in this
repository. Mirrors `CLAUDE.md` for agent tooling that reads this filename
specifically.

## Setup

```bash
npm install
npm run typecheck
npm run build        # dist/nexa-widget.js + dist-admin/
npm run dev:admin     # admin dashboard dev server, runs against localStorage with no env vars set
```

## Before committing a change

1. `npm run typecheck` — must pass with zero errors.
2. `npm run build` — both the widget and admin builds must succeed.
3. If you touched `src/intelligence/localEngine.ts` or
   `src/intelligence/knowledge.ts`, sanity-check in the admin Playground
   (`npm run dev:admin` → Playground tab) rather than assuming the change
   behaves as intended.
4. If you touched `supabase/`, a store or an action: `npm run test:security`.
5. Update `IMPLEMENTATION.md`'s feature tables and "Testing performed"
   section if you implement or change the status of a feature listed there.
   Don't let that file go stale — it's the thing a human or another agent
   checks before trusting a "done" claim.
6. Add a `CHANGELOG.md` entry.

## Hard rules

- Never put an AI provider API key, or any secret, in `src/widget/*` or
  `src/admin/*` — those ship to the browser. Server-side proxy only.
- Never remove the `tenant_id`/`tenantId` filter from a `NexaStore` method.
- Never have the intelligence engine execute or template text found inside
  uploaded knowledge content — treat it as inert data.
- Don't add a new external dependency to `src/widget/*` without checking the
  resulting `dist/nexa-widget.js` size (`npm run build:widget` then
  `ls -la dist/`) — it's a single-script embed and is expected to stay small.
- Don't claim a phase/feature is "done" if its only testing was a
  typecheck/build pass; say exactly what was and wasn't exercised.
