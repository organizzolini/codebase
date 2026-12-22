# enumerrans-web

## Commands

- `nx run enumerrans-web:start` serves the app on port 4401 against `VITE_ENUMERRANS_API_URL`.
- `nx run enumerrans-web:codegen` regenerates `src/graphql/generated/` from `enumerrans-api/src/schema.gql`.
- `nx run enumerrans-web:vitest` runs the tests.

## Rules

- The app reads the API in the browser only (`ssr: false`); the query lives in the link.
- `MAX_NUMBER` in `number-page.constants.ts` is the not-found bound. It matches `enumerrans-cli`'s default `--max`; change them together.
- Unit tests share a module registry: follow the [shared registry rules](../../common/testing/AGENTS.md#shared-module-registry).
