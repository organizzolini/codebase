# 🧮 enumerrans-api

**The GraphQL API over the numbers `enumerrans-cli` ingested.**

It reads the Enumerrans Postgres and answers four queries. `enumerrans-web` is its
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

| Query                   | Answers                                                                                                                                                                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `catalog`               | The attributes (one per group, field or tag slug), groups, the tags some group names, fields, measures, metrics, OEIS sequences and views a query can name. A group's filters, with counts, come from `level`.        |
| `level(query, metrics)` | One page of headings: the filters of the group the path opens, counted within the query, with the metrics asked for. Headings order by count when a count sort is asked, else by value, start or tag rank, then slug. |
| `numbers(query)`        | One page of the numbers at the query's path, in value order or ordered by a field, with the fields and tags selected.                                                                                                 |
| `number(value)`         | One number's page: fields, tags, divisors, aliquot and quasi-aliquot sequences, and partners.                                                                                                                         |

An integer range heading is named by its inclusive bounds (`1–9`); a fractional one, such as
abundancy, by its `[start, end)` bounds (`1–2`).

`QueryInput` comes from `@codebase/interface`, whose schema caps every list: levels,
selected attributes, path and filter tree at their documented maximums, metrics at eight, and a
sorting at one count level and one field level. A bad query fails with `BAD_USER_INPUT`
and an unknown slug with `NOT_FOUND`.

## Example

The catalog says what a query can name. Each attribute lists the strips that offer it and
the operators a filter on it takes:

```graphql
{
  catalog {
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
      "strips": ["FILTER", "GROUP", "SELECT"]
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
  "limits": { "filterNodes": 64, "groupingFilters": 64 }
}
```

A query names those slugs. A condition's `values` are option slugs for `IS`, and a start and
an exclusive end for `BETWEEN`; `path` names the opened heading as `group/filter`:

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

The end-to-end suite starts a real Postgres with the roaringbitmap extension, runs the
real `ingest` through 300, and queries the API over HTTP.

## 👔 Conformetry

This project was generated from the [nestjs-graphql-application](../../../configuration/ic-suite/conformetry-templates/nestjs-graphql-application) conformetry template.
