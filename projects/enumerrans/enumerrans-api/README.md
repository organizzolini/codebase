# 🧮 enumerrans-api

**The GraphQL API over the numbers `enumerrans-cli` ingested.**

It reads the Enumerrans Postgres and its DuckLake copy, and answers three queries. `enumerrans-web` is its
client. It never writes the numbers.

## Start

Fill the database first with `nx run enumerrans-cli:start --args="ingest --max 1000"`. Then
start the API, which starts the local Postgres, creates `configuration/.env` from the
defaults, migrates the schema, and serves on port 1607:

```bash
nx run enumerrans-api:start
```

`nx run enumerrans-api:stop` frees the port.

## Operations

| Query | Answers |
| --- | --- |
| `attributes` | Every tag with its count of numbers, bucket set with the buckets that hold numbers, and field a query can name, with the query's limits, measures, metrics and OEIS sequences. |
| `numbers(query, metrics)` | Until the path is as deep as the grouping, one page of headings in `groups`: the children of the branch the path opens (chosen headings may lie deeper), or its buckets, counted within the query, with the metrics asked for, ordered by catalog rank or bucket start, or by count when a count sort is asked, `other` last. Then one page of the numbers at the path in `numbers`, in value order or ordered by a field or a sortable branch, with the fields and tags selected. |
| `number(value)` | One number's page: fields, tags, divisors, aliquot and quasi-aliquot sequences, and partners. |

`numbers`, and an attribute's `count`, `isDisabled` and `buckets`, read the DuckLake copy,
which follows a change within about a minute. The rest of `attributes` comes from the
constants, with no database call, so ask only for the fields a page draws.
Selecting a tag returns it when a number carries it; selecting a branch also returns which of
its children the number is under.

A bucket of whole numbers is named by its inclusive bounds (`10–19`), a fractional one, such
as abundancy, by its `[start, end)` bounds (`1.5–2`), and numbers fitting no child or bucket
are `Other`.

`QueryInput` comes from `@codebase/interface`, whose schema caps every list: levels,
selected attributes, path and filter tree at their documented maximums, metrics at eight, and a
sorting at one count level and one field level. A bad query fails with `BAD_USER_INPUT`
and an unknown slug with `NOT_FOUND`.
The API keeps no views: a query carrying `viewing` is a `BAD_USER_INPUT`, so a client sends
the grouping, selecting and sorting themselves, as `enumerrans-web` does for its views.

## Example

`attributes` says what a query can name. Each attribute lists the strips that offer it and
the operators a filter on it takes:

```graphql
{
  attributes {
    attributes {
      slug
      name
      isDiscrete
      isNumeric
      operators
      strips
    }
    limits {
      filterNodes
      groupingFilters
      groupingLevels
      selectingAttributes
      sortingLevels
    }
  }
}
```

Part of the answer, ingested through 300:

```json
{
  "attributes": [
    {
      "slug": "abundance",
      "name": "Abundance",
      "isDiscrete": true,
      "isNumeric": false,
      "operators": ["IS"],
      "strips": ["FILTER", "GROUP", "SELECT", "SORT"]
    },
    {
      "slug": "divisor-sum",
      "name": "Sum of divisors",
      "isDiscrete": false,
      "isNumeric": true,
      "operators": ["BETWEEN"],
      "strips": ["FILTER", "SELECT", "SORT"]
    }
  ],
  "limits": {
    "filterNodes": 64,
    "groupingFilters": 64,
    "groupingLevels": 8,
    "selectingAttributes": 128,
    "sortingLevels": 8
  }
}
```

A query names those slugs. A condition's `values` are tags below a branch or a bucket set's
starts for `IS` (`1-5` for 1.5, `2-0` for 2 in steps narrower than 1), and a start and an end, both included, for `BETWEEN`; `path` names
the opened heading as `group/filter`.

A tag may be named under any branch above it, not only its parent: `abundance IS [deficient,
weird]` is valid, and so are the heading `primality/mersenne-prime` and the path
`aliquot-fate/amicable`. A level with no chosen headings lists the branch's direct children.

```graphql
query Open($query: QueryInput!) {
  numbers(query: $query) {
    numbers {
      value
      fields {
        slug
        value
      }
      tags
    }
    pageInfo {
      total
    }
  }
}
```

```json
{
  "query": {
    "filtering": {
      "root": {
        "and": [
          { "condition": { "field": "abundance", "operator": "IS", "values": ["perfect"] } },
          { "condition": { "field": "divisor-sum", "operator": "BETWEEN", "values": ["1", "100"] } }
        ]
      }
    },
    "grouping": { "levels": ["primality"] },
    "path": ["primality/composite"],
    "selecting": { "attributes": ["divisor-sum", "perfect"] },
    "sorting": { "levels": [{ "field": "value", "order": "ASCENDING" }] },
    "pagination": { "page": 1, "size": 10 }
  }
}
```

It answers the perfect numbers 6 and 28:

```json
{
  "numbers": [
    { "value": 6, "fields": [{ "slug": "divisor-sum", "value": 12 }], "tags": ["perfect"] },
    { "value": 28, "fields": [{ "slug": "divisor-sum", "value": 56 }], "tags": ["perfect"] }
  ],
  "pageInfo": { "total": 2 }
}
```

## Environment

| Variable                        | Default                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------- |
| `ENUMERRANS_API_PORT`           | `3000`; the local `.env.default` sets 1607                                            |
| `ENUMERRANS_API_LIGHTSHIP_PORT` | `9000`; the local file sets 9001                                                      |
| `ENUMERRANS_API_CORS_ORIGINS`   | Empty, which allows no browser origin; the local file allows the web app on port 4401 |
| `ENUMERRANS_POSTGRES_*`         | The local Docker Postgres, as `.env.default` lists                                    |

The file lists each port twice, a generator default and then the local override, and the
last value wins. The deployed API reads `enumerrans_production`.

## Test

```bash
nx run enumerrans-api:vitest
```

The end-to-end suite starts a real Postgres, runs the
real `ingest` through 300 and the analytical ingest, and queries the API over HTTP.

## 👔 Conformetry

This project was generated from the [nestjs-graphql-application](../../../configuration/ic-suite/conformetry-templates/nestjs-graphql-application) conformetry template.
