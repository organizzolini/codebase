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

The results are one table, or nested cards in a list or a grid, by the layout. A grouped query draws headings;
opening one draws the next facet, or its numbers, inside it. A heading with more than one
page ends with its own pager. Every number is drawn in a box that links to its page;
attribute values are plain text. A heading's caret shows whether it is open: in a table
it takes the first column, and on a card it sits in a box opposite the count's. A card lists its attributes in the selection's order, as
the table's columns do.

A heading or page with no answer yet draws skeletons of what it will hold, and one already
read is drawn at once. Turning a page keeps only the total, and so the pager, which stays
where it was. A failed page offers to try again.

A query that names no selection shows what the API marks with `isSelectingDefault`, in its
order: divisor count, divisor sum and aliquot sum.

The link keeps the whole query, including which headings are open and their pages (`open`,
keyed by the headings' filters joined by `>`).
`open` takes at most 6,000 characters of the link: further headings are not opened, which
the page says, and a longer link keeps its first. An empty facet says "No results".

The most filters a query holds is the API's to say (`attributes.limits`); picks past it are
disabled.
Defaults are left out of it.

## Views

A view is a query already built: what it filters, groups, selects and sorts by, kept in
`numbers-page.constants.ts`. The eight between them use every attribute:

| View                  | Shows                                                                  |
| --------------------- | ---------------------------------------------------------------------- |
| Census                | The primes and composites in each order of magnitude, with their means |
| Perfect family        | The perfect numbers and their relatives                                |
| Divisor-rich numbers  | The numbers with record counts or sums of divisors                     |
| Friendly and solitary | The numbers that share their abundancy, and those that do not          |
| Aliquot fates         | Where each aliquot sequence ends, and how long it takes                |
| Loops and pairs       | The numbers whose aliquot or quasi-aliquot sequence returns to them    |
| Quasi-aliquot fates   | Where each quasi-aliquot sequence ends, and how long it takes          |
| Untouchable numbers   | The numbers that are no number's aliquot sum                           |

The link names the view alone (`viewing`), and the app fills in what the view sets, under
anything the link names itself. Changing any of it makes the query the reader's own: the link
then names every part and no view, and the strip says Custom. The API is never told the view.
A link naming an unknown view shows "Not found" and reads nothing.

## Menus

The menus are `@codebase/presentation`'s shared ones, drawn from one `attributes` request
that also carries the limits, the metrics and every value, so no menu asks for more. The
API's three levels are kept as they are: an attribute sits under its root, and its values
are its children, in its own order. A value several attributes list, such as Perfect,
appears, and is ticked, under each. Each value shows its count of numbers; one no number
holds is greyed and cannot be picked. A number cites its OEIS sequences as links.

On a phone, or with Compact query controls picked under Settings, one sheet holds the
strips, opened from a bar floating at the bottom. A phone's bar names Filter, Sort, Group, View and
Layout, and its ellipsis lists them all; a wider screen's names every strip.

## Select menu

The select menu offers, under each root, its numbers and its attributes' values, then the
metrics, which each heading shows for the numbers under it. Ticking an attribute
picks all its values. Metrics show nothing in a query without groups, and are sent as the
`numbersByPath` query's `metrics` argument.

## Group menu

A facet is an attribute or a root, which stands for each of its groupable attributes, so
the results nest one facet of headings for each. A number groups by one of its grouping steps,
which its facet changes.

## Filter menu

The filter menu lists each attribute with its values: Weird is `abundant-type` IS `weird`.
A number takes every comparison the API lists for it, typed. Under the inputs, a number with
ready-made ranges lists each set as boxes to tick, several sets folding under their names. The
ticked ones match any of them (or none of them), beside a typed comparison, which must match
too. The search box does not find ranges. A filter also offers any value
and no value, the numbers holding none of an attribute's values.

## Sort menu

The sort menu offers the attributes the API says can sort and, under Results, two sorts
that are not attributes: `count`, which orders headings, and `value`, which orders
numbers. Numbers are ordered by one of them, so picking another replaces it. The menu
names `value` "Number", and the strip shows it ascending, the API's own order, until
another sort of the numbers replaces it: it can be reversed, never removed. A view's own
sort is shown too, and removing it is kept in the link as no facets.

A link naming a group, field or value the API lacks shows "Not found", with the way
back to the defaults.

## Routes

| Route             | Shows                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| `/`               | The query bar over the results: headings by its grouping (else its view's) with numbers beneath. |
| `/numbers/$value` | One number's page. A value outside 1 to 1,000,000 is not found.                                  |

The number page reads its own, smaller `attributes` request: each attribute's name and note,
with no count, so it never waits on one.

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
