# SempientorCore: Word Sense Library

## Quick Start

**Type**: NestJS library package (`@codebase/sempientor-core`), not an application.
It has no entry point, no HTTP server, and no `NestFactory` bootstrap.

**Purpose**: All of sempientor's logic: ingesting word senses, then every survey,
assay, and renderer. It assumes no terminal, so a `sempientor-api` and a
`sempientor-web` can import it.

## Development

### Commands

```bash
pnpm exec nx run sempientor-core:vitest:unit
pnpm exec nx run sempientor-core:typecheck-code,lint-code,format-code,deprecate-code,guard-code --configuration=check
pnpm exec nx run sempientor-core:type-coverage
```

### Rules

- Import storage from `@codebase/sempientor-db` and shared persistence helpers from `@codebase/persistence`.
- Name each module folder after the class it holds.
- Keep `private: true`; this package is consumed inside the workspace only.
- Nest a module under the one that calls it, never above its own caller: `core/modules/` holds `file-import`, `ingestion`, `morphemize`, and `pronunciation-backfill`; `survey-phonotactic/modules/` holds `learn-phonotactics` and `score-wordlikeness`; `induce-definitions/modules/` holds `cluster-affix-senses` and `diff-affix-senses`; `model/modules/` holds `deterministic-model`, `model-failures`, `model-replies` and `retrieval-quality`; and `similar-senses/modules/` holds `match-morphemes` and `survey-semantic`. Modules several others use (`model`, `embed-senses`, `similar-senses`, `discover-affixes`, `compose-coinages`) stay in `src/modules`; a helper service several units use nests under its owner instead.
- Write a unit's helpers as methods of its service. A helper several units call
  goes in a small service with no database or model, nested under the unit that
  owns it (`VectorsService` in `embed-senses`, so the published
  `retrieval-quality` needs no `DataSource`).
- Keep `src/index.ts` names unchanged when a module moves; the CLI imports only from it.
- Scaffold new files with `conformetry-generate` rather than by hand.
- Measure a similarity cutoff before choosing it: score true matches and
  wrong-word controls that share the affix, then place the cutoff between the two.
  Glosses of one affix resemble each other, so a guessed value flags nearly
  everything or nothing. Record the measurement beside the constant.
- Before merging a change to a survey, assay, or ingest, run its command through
  `sempientor-cli` against a copy of a full-size database, never the shared one.
  Fixtures of a few rows hide queries that never finish and flags that are
  nearly always set.
