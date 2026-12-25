# 🧮 enumerrans-web

**Explore the numbers from 1 to 1,000,000.**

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

The public host `enumerrans.organizzolini.net`, its DNS record and tunnel routes, come from [infrastructure/terraform/address](infrastructure/terraform/address/main.tf), which the one Terraform root in [infrastructure](../../../infrastructure/README.md) calls.

## Results

The results are one table, or nested cards, by the layout. A grouped query draws headings;
opening one draws the next level, or its numbers, inside it. A heading with more than one
page ends with its own pager. Every number is drawn in a box that links to its page;
attribute values are plain text. A heading's caret shows whether it is open: in a table
it takes the first column, and on a card it sits in a box opposite the count's. A card lists its attributes in the selection's order, as
the table's columns do.

A heading or page with no answer yet draws skeletons of what it will hold, and one already
read is drawn at once. Turning a page keeps only the total, and so the pager, which stays
where it was. A failed page offers to try again.

A query that names no selection shows divisor count, divisor sum and aliquot sum.

The link keeps the whole query, including which headings are open and their pages (`open`,
keyed by the headings' filters joined by `>`) and which strips are folded (`folded`).
`open` takes at most 6,000 characters of the link: further headings are not opened, which
the page says, and a longer link keeps its first. An empty level says "No results".

The most filters a query holds is the API's to say (`attributes.limits`); picks past it are
disabled.
Defaults are left out of it.

## Views

A view is a link with a query already built: Perfect family and Aliquot fates, kept in
`numbers-page.constants.ts`. The link names the view (`viewing`), and the app asks the API for
the grouping and sort the view sets, never for the view, under anything the link names itself.
A link naming an unknown view shows "Not found" and reads nothing.

## Menus

The menus draw the API's tag graph, built from one `attributes` request that also carries the
limits, the metrics and every option, so no menu asks for more. Every menu lists tags in the
API's order, then bucket sets, then fields.

A branch is listed with the branches under it, and each branch's filters and chosen
headings are every tag below it, so a tag with several parents appears under each:
Perfect is under Multi-perfect, Abundance and In a loop. Each tag shows its count of numbers.
A tag no number holds is greyed and cannot be picked. Aliquot and Quasi aliquot are folders,
which only open.

## Select menu

The select menu offers the tags as a tree under "Tags", then the fields under "Fields",
and the metrics, which each heading shows for the numbers under it. Metrics show
nothing in a query without groups, and are sent as the `numbers` query's `metrics` argument. A
tag the menu does not list, such as Weird, is listed while a link selects it. The query
bar draws no display strip while the catalog of displays is empty, as it is today.

## Filter menu

The filter menu lists each top branch, and each branch directly under Aliquot and Quasi
aliquot. Deeper branches are reached inside their top branch, so picking there filters
by the top one: Weird is `abundance` IS `weird`. A link filtering by any branch is named
and read all the same. Bucket sets sit under "Values in ranges", and their filters are
the buckets that hold numbers, from `attributes`.

A branch that can be filtered by also ends its own options in Other, the numbers in none
of its tags, which no ellipsis menu's bulk pick takes.

## Sort menu

The sort menu offers the branches and fields the API says can sort, and two sorts
that are not attributes: `count`, which orders headings, and `value`, which orders
numbers. Numbers are ordered by one of them, so picking another replaces it. The menu
names `value` "Number", and the strip shows it ascending, the API's own order, until
another sort of the numbers replaces it. A view's own sort is shown too, and removing it
is kept in the link as no levels.

A link naming a group, field or tag the API lacks shows "Not found", with the way
back to the defaults.

## Routes

| Route             | Shows                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| `/`               | The query bar over the results: headings by its grouping (else its view's) with numbers beneath. |
| `/numbers/$value` | One number's page. A value outside 1 to 1,000,000 is not found.                                  |

The number page reads its own, smaller `attributes` request: each attribute's name and note,
with no count and no bucket, so it never waits on one.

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
