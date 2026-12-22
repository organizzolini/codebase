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

The dev and preview servers listen on port 4401.

The API's address is the `VITE_ENUMERRANS_API_URL` variable, read when the app is built or
served, `http://localhost:1607/graphql` when unset. The image build bakes it in, defaulting to
`https://enumerrans.organizzolini.net/graphql`:

```bash
VITE_ENUMERRANS_API_URL=https://api.example.test/graphql nx run enumerrans-web:build
```

The browser calls the API directly, so the API's `ENUMERRANS_API_CORS_ORIGINS` must allow this
app's origin.

## Results

The results are one table, or nested cards, by the layout. A grouped query draws headings;
opening one draws the next level, or its numbers, inside it. A heading with more than one
page ends with its own pager. Every number is drawn in a box that links to its page;
attribute values are plain text. A heading's caret shows whether it is open: in a table
it takes the first column, and on a card it sits in a box opposite the count's. A card lists its attributes in the selection's order, as
the table's columns do.

Turning a page keeps the last page's rows, dimmed, and the pager until the answer arrives.
A change to the filters, groups, sorts or selection keeps nothing. A failed page offers to
try again.

A query that names no selection shows what its preset view selects, and without one,
divisor count, divisor sum and aliquot sum. No view sets a selection today.

The link keeps the whole query, including which headings are open and their pages (`open`,
keyed by the headings' filters joined by `>`) and which strips are folded (`folded`).
`open` takes at most 6,000 characters of the link: further headings are not opened, which
the page says, and a longer link keeps its first. An empty level says "No results".

The most filters a query holds is the API's to say (`catalog.limits`); picks past it are
disabled.
Defaults are left out of it.

## Select menu

The select menu offers the catalog's fields and tags, which each number shows, and its
metrics, which each heading shows for the numbers under it. Metrics show nothing in a
query without groups, and are sent as the `level` query's own argument. The query bar
draws no display strip while the catalog of displays is empty, as it is today.

## Filter menu

The filter menu lists a group's headings, as the API's `level` query returns them. A
nested tag such as `primality/mersenne-prime` is not a heading, so the menu does not
offer it: the API still filters by it when the link names it, and a number's page
shows it.

## Sort menu

The sort menu offers the catalog's fields, and two sorts that are not fields: `count`,
which orders headings, and `value`, which orders numbers. Numbers are ordered by one
field or `value`, so picking another replaces it. The menu names `value` "Number", and the
strip shows it ascending, the API's own order, until another sort of the numbers replaces
it. A view's own sort is shown too, and removing it is kept in the link as no levels.

## Routes

| Route             | Shows                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| `/`               | The query bar over the results: headings by its grouping (else its view's) with numbers beneath. |
| `/numbers/$value` | One number's page. A value outside 1 to 10,000 is not found.                                     |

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
