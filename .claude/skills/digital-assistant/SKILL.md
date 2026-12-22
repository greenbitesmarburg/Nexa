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
Follow `IMPLEMENTATION.md`'s "Add NEXA to a new client project" checklist:
`tenantId`, Supabase (or localStorage demo), the widget on their site, and
an admin tab in their own dashboard: for React/Next.js, `npm install` the
pre-compiled `@topintech/nexa-widget/admin` component (real JS+types+CSS,
no bundler config needed, see IMPLEMENTATION.md) sharing the host's own
Supabase session; for any other stack, an iframe at `dist-admin/`'s hosted
URL. Do not fork this repository per client — only `tenantId` + config +
their Supabase credentials should differ. See `CLAUDE.md`'s "Project
structure rule".

**Add a new character**
Follow `CHARACTERS.md` → "Adding an eleventh character": add a
`CharacterDefinition` in `src/core/characters.ts` and an `Artwork` in
`src/core/rig/`, then inspect rendered frames of every state.

**Add a knowledge source**
All of manual entry, `.txt`/`.md`/`.json`/`.csv`, PDF, DOCX, Excel, image
OCR, audio/video transcription and website pages are implemented — see
`src/intelligence/knowledge.ts`, `src/intelligence/fileExtract.ts` and
`IMPLEMENTATION.md`'s ingestion section for each one's real caveats before
promising more than it does (e.g. PDF/DOCX/website land as one reviewable
item per file, not auto-split; Whisper transcription isn't reliably
verbatim). For a genuinely new source type, add its extractor there and
update that section honestly rather than leaving it to drift stale again.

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
