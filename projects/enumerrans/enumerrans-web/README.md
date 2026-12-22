# 🧮 enumerrans-web

**Explore the numbers from 1 to 10,000.**

A TanStack Start app that groups, filters and sorts the numbers `enumerrans-cli`
ingested, and opens one page per number. It holds no data of its own: everything comes
from the `enumerrans-api` GraphQL API, read in the browser.

## Develop

The app holds no data of its own, so fill the database and serve the API first:

```bash
nx run enumerrans-cli:start --args="ingest --max 1000"
nx run enumerrans-api:start
```

Then serve the app:

```bash
nx run enumerrans-web:start
```

The dev and preview servers listen on port 3228.

The API's address is the `VITE_ENUMERRANS_API_URL` variable, read when the app is built or
served, `http://localhost:1607/graphql` when unset. The image build bakes it in, defaulting to
`https://enumerrans.organizzolini.net/graphql`:

```bash
VITE_ENUMERRANS_API_URL=https://api.example.test/graphql nx run enumerrans-web:build
```

The browser calls the API directly, so the API's `ENUMERRANS_API_CORS_ORIGINS` must allow this
app's origin.

## Filter menu

The filter menu lists a group's headings, as the API's `level` query returns them. A
nested tag such as `primality/mersenne-prime` is not a heading, so the menu does not
offer it: the API still filters by it when the link names it, and a number's page
shows it.

## Sort menu

The sort menu offers the catalog's fields, and two sorts that are not fields: `count`,
which orders headings, and `value`, which orders numbers.

## Routes

| Route             | Shows                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| `/`               | The query bar, headings by its grouping (else its view's), and the numbers beneath. The query is in the link.     |
| `/numbers/$value` | One number's page. A value outside 1 to 10,000 is not found.                                                      |

## Generate the API client

`src/graphql/generated/` is committed output of GraphQL Code Generator, from the documents in
`src/graphql/operations/` and the committed schema `enumerrans-api/src/schema.gql`.

```bash
nx run enumerrans-web:codegen          # Regenerate from the API's schema
nx run enumerrans-web:codegen:check    # Fail when a committed file is stale
```

## Test

```bash
nx run enumerrans-web:vitest
```

## 👔 Conformetry

This project was generated from the [tanstack-application](../../../configuration/ic-suite/conformetry-templates/tanstack-application) conformetry template.
