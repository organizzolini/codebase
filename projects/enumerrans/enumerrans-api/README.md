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

| Query                     | Answers                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `attributes`              | Every root, attribute and value a query can name (values with their counts of numbers, number attributes with their bucket sets and the buckets that hold numbers), with the query's limits, measures, metrics and OEIS sequences.                                                                                                                                                                                                                                       |
| `numbers(query, metrics)` | Until the path is as deep as the grouping, one page of headings in `groups`: the values of the attribute the path opens, or its buckets, counted within the query, with the metrics asked for, ordered by the attribute's value order or bucket start, or by count when a count sort is asked, `other` last. Then one page of the numbers at the path in `numbers`, in value order or ordered by a number or an attribute on a scale, with the fields and tags selected. |
| `number(value)`           | One number's page: fields, tags, divisors, aliquot and quasi-aliquot sequences, and partners.                                                                                                                                                                                                                                                                                                                                                                            |

`numbers`, and `count`, `isDisabled` and a grouping step's `buckets`, read the DuckLake copy,
which follows a change within about a minute. The rest of `attributes` comes from the
constants, with no database call, so ask only for the fields a page draws.
Selecting a value returns it when a number holds it.

A bucket of whole numbers is named by its inclusive bounds (`10–19`), a fractional one, such
as abundancy, by its `[start, end)` bounds (`1.5–2`), and numbers holding no value or bucket
are `Other`.

`QueryInput` comes from `@codebase/interface`, whose schema caps every list: facets,
selected attributes, path and filter tree at their documented maximums, metrics at eight, and a
sorting at one count facet and one field facet. A bad query fails with `BAD_USER_INPUT`
and an unknown slug with `NOT_FOUND`. A slug the catalog names, used wrongly, is a bad query.
The API keeps no views: a query carrying `viewing` is a `BAD_USER_INPUT`, so a client sends
the grouping, selecting and sorting themselves, as `enumerrans-web` does for its views.

## Example

`attributes` says what a query can name, at three levels: a root groups attributes, an
attribute splits numbers, and a value is one of its splits. `parents` say where each sits,
`operators` what a condition on it takes, and `implies` the wider values a value counts under:

```graphql
{
  attributes {
    attributes {
      slug
      name
      valueType
      operators
      implies
      parents {
        slug
        order
      }
    }
    limits {
      filterNodes
      groupingFacets
      selectingAttributes
      sortingFacets
    }
  }
}
```

Part of the answer:

```json
{
  "attributes": [
    {
      "slug": "abundance",
      "name": "Abundance class",
      "valueType": "CATEGORY",
      "operators": ["IS", "ALL_OF", "ANY"],
      "implies": null,
      "parents": [{ "slug": "aliquot", "order": 21 }]
    },
    {
      "slug": "perfect",
      "name": "Perfect",
      "valueType": null,
      "operators": [],
      "implies": ["multi-perfect", "in-a-loop"],
      "parents": [
        { "slug": "exact-ratio-type", "order": 2 },
        { "slug": "abundance", "order": 2 },
        { "slug": "loop-type", "order": 1 }
      ]
    }
  ],
  "limits": {
    "filterNodes": 64,
    "groupingFacets": 8,
    "selectingAttributes": 128,
    "sortingFacets": 8
  }
}
```

A query names those slugs. A condition's field is an attribute or a bucket set. An attribute
with values takes `IS` (its values, or `other` for numbers holding none), `ALL_OF`, and `ANY`,
whose values are exceptions. A number takes `IS`, `BETWEEN` (both ends included), `AT_LEAST`,
`AT_MOST`, `GREATER_THAN`, `LESS_THAN` and `ANY`. A bucket set takes `IS` with its starts
(`1-5` for 1.5, `2-0` for 2 in steps narrower than 1). `path` names the opened heading as
`group/filter`, and a root as a grouping facet stands for its attributes in order.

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
          {
            "condition": {
              "field": "abundance",
              "operator": "IS",
              "values": ["perfect"]
            }
          },
          {
            "condition": {
              "field": "divisor-sum",
              "operator": "BETWEEN",
              "values": ["1", "100"]
            }
          }
        ]
      }
    },
    "grouping": { "facets": ["primality"] },
    "path": ["primality/composite"],
    "selecting": { "attributes": ["divisor-sum", "perfect"] },
    "sorting": { "facets": [{ "field": "value", "order": "ASCENDING" }] },
    "pagination": { "page": 1, "size": 10 }
  }
}
```

It answers the perfect numbers 6 and 28:

```json
{
  "numbers": [
    {
      "value": 6,
      "fields": [{ "slug": "divisor-sum", "value": 12 }],
      "tags": ["perfect"]
    },
    {
      "value": 28,
      "fields": [{ "slug": "divisor-sum", "value": 56 }],
      "tags": ["perfect"]
    }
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
