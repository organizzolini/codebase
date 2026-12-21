# enumerunt-web

## Commands

- `nx run enumerunt-web:start` serves the app on port 3228 against `VITE_ENUMERUNT_API_URL`.
- `nx run enumerunt-web:codegen` regenerates `src/graphql/generated/` from `enumerunt-api/src/schema.gql`.
- `nx run enumerunt-web:vitest` runs the tests.

## Rules

- The app reads the API in the browser only (`ssr: false`); the query lives in the link.
- `MAX_NUMBER` in `number-page.constants.ts` is the not-found bound. It matches `enumerunt-cli`'s default `--max`; change them together.
