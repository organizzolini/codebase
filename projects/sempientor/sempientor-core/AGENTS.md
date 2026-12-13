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
- Nest a module under the one that imports it: `core/modules/` holds ingestion,
  morphemize, pronunciation-backfill and their shared `resumable-lines`. Modules
  several others use (`model`, `embed-senses`) stay in `src/modules`.
- Keep `src/index.ts` names unchanged when a module moves; the CLI imports only from it.
- Scaffold new files with `conformetry-generate` rather than by hand.
