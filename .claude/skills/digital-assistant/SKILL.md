---
name: digital-assistant
description: Add, configure or extend the NEXA animated digital assistant (widget + admin dashboard) in this or a client codebase. Use when asked to integrate NEXA into a site/app, add a new client/tenant, add a character, add a knowledge source, or extend the local intelligence engine or admin dashboard.
---

# NEXA digital assistant

NEXA is a reusable, embeddable animated assistant: 10 SVG characters, a
dependency-free animation state machine, a local (no-paid-AI) intelligence
engine, and an admin dashboard — see this repo's `README.md` and
`IMPLEMENTATION.md` for current scope before promising a capability.

## Common tasks

**Integrate NEXA into a new site/app for a client**
1. Decide the client's `tenantId` (short, stable, lowercase slug).
2. Either run `supabase/migrations/0001_init.sql` against that client's own
   Supabase project and add the tenant and its administrators (end of that
   file), or use localStorage mode for a quick demo (omit
   `supabaseUrl`/`supabaseAnonKey`). Only the publishable key goes in config.
3. Use the Integration Centre admin page (or `API.md`) to generate the
   single-script or React snippet for their site type.
4. Do not fork this repository per client — only `tenantId` + config +
   their Supabase credentials should differ. See `CLAUDE.md`'s "Project
   structure rule".

**Add a new character**
Follow `CHARACTERS.md` → "Adding an eleventh character": add a
`CharacterDefinition` in `src/core/characters.ts` and an `Artwork` in
`src/core/rig/`, then inspect rendered frames of every state.

**Add a knowledge source**
Phase 1 supports manual entry, `.txt`, `.md`, `.json`, `.csv` via
`src/intelligence/knowledge.ts`. For anything else (PDF, DOCX, OCR, audio/
video, website pages), there is no extraction worker yet — say so rather
than faking support; see `IMPLEMENTATION.md`'s ingestion table for exactly
what's missing and why (each needs a server-side worker: OCR, transcription,
or a fetch+readability step).

**Extend the local intelligence engine**
Edit `src/intelligence/localEngine.ts`. Keep it answer-from-approved-content
only: never let it fabricate an answer or execute text found in uploaded
knowledge — below `confidenceThreshold` it must escalate, not guess.

**Add an admin dashboard section**
Add a page component under `src/admin/pages/`, wire it into the `TABS`
array and render branch in `src/admin/App.tsx`, and decide which roles see it. Reuse `NexaStore` for
persistence so it stays tenant-scoped and Supabase/localStorage-agnostic.

## Before calling anything "done"

`npm run typecheck && npm run build` must pass. State plainly what was and
wasn't tested — don't claim browser-verified behaviour from a build pass
alone. Update `IMPLEMENTATION.md` and `CHANGELOG.md` when scope changes.
