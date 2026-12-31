## Start

```bash
nx run lexico-api:start
```

## Test

```bash
nx run lexico-api:vitest
```

## Deploy

`nx run lexico-api:bundle` writes the application, `lexico-db`'s migrations and
their production packages to `dist/lexico-api`, and
`nx run lexico-api:docker` builds the image from
[infrastructure/docker-compose.yml](infrastructure/docker-compose.yml). A release
pushes the image and writes its tag into
[infrastructure/helm-values.yaml](infrastructure/helm-values.yaml); until then
the tag is empty and nothing is deployed. The deployed API allows only
`https://lexico.organizzolini.net`, and sets no OpenRouter variable, so it does
not offer `means`.

The API applies `lexico-db`'s pending migrations when it starts.

## Dictionary queries

Three queries list every Latin lemma, grouped, filtered, sorted and paged:

- `attributes`: what a query may name, and its limits. It has no metrics.
- `dictionaryFacet`: one page of headings, such as each part of speech, with
  how many lemmas each holds.
- `dictionaryLemmas`: one page of lemmas, with the selected parts of each and,
  under a ranked filter, how it matched. `matches`, `is similar to` and `means`
  rank; the other text operators do only inside an `or`, against each other.

`attributes.attributes` lists every root, then every attribute, then every
value, each with a slug of its own. A root only groups attributes. Each
attribute has one parent, a root, and each value has its attribute as parent;
`order` places it there. A row's `is…` facts, `operators` and `valueType` say
what a query may do with it, and `searchOperator` how the search box looks in a
text.

| Root          | Attributes                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------- |
| `word`        | `first-letter`, `part-of-speech`, `frequency`                                                       |
| `inflections` | `declension`, `conjugation`, `gender`, `degree`, `principal-parts`, `inflection`, `inflected-forms` |
| `usage`       | `adverb-type`, `preposition-case`                                                                   |
| `texts`       | `lemma`, `translation`, `forms`, `text`, `translations`, `etymology`, `pronunciation`               |

The last two queries take the same `QueryInput`. `grouping.facets` names the
attributes to group by, outermost first; a root there stands for its attributes
that group, in order. `path` names the opened headings from the top, one
`attribute/value` per facet: `dictionaryFacet` returns the next facet's
headings, and `dictionaryLemmas` the lemmas there, as many as that heading
counted. `selecting` names the
parts `dictionaryLemmas` returns; without it, all of them.

`dictionaryFacetByPath` and `dictionaryLemmasByPath` answer the same for several
opened headings at once, from one statement: `paths` holds 1 to 32 paths, all
different and equally deep, the query then has no `path`, and the answers come in
the order of the paths. Several paths times the page's size come to at most 25,000
rows.

`sorting` takes `lemma`, the default without a ranked filter and alphabetical,
`frequency`, `relevance` and, for headings, `count`. A root there stands for
its attributes that sort, each in the root's order, and `any` on a root in
`filtering` for `any` on each of its attributes with values, joined by `or`; the
limits count the query as sent. Sorting or grouping by a
slug that cannot be, selecting one that cannot be selected, comparing one with
an operator it does not take, or naming it as a value of an attribute that does
not list it, is `BAD_USER_INPUT`; only an unknown slug is `NOT_FOUND`.

A lemma without an attribute, such as a verb's gender, is under the heading
`other`, listed last. `IS` takes `other` beside the values; `any` matches a
lemma with any value but those it lists, so `not` `any` with none listed is
`IS` `other`.

The nouns that match _amor_, grouped by declension:

```graphql
{
  attributes {
    attributes {
      slug
      operators
      parents {
        slug
        order
      }
    }
  }
  dictionaryFacet(
    query: {
      filtering: {
        root: {
          and: [
            {
              condition: { field: "text", operator: MATCHES, values: ["amor"] }
            }
            {
              condition: {
                field: "part-of-speech"
                operator: IS
                values: ["noun"]
              }
            }
          ]
        }
      }
      grouping: { facets: ["declension"] }
      pagination: { page: 1, size: 20 }
    }
  ) {
    headings {
      filter
      name
      count
    }
    pageInfo {
      total
    }
  }
}
```

The third declension's lemmas, best match first, with only their translations:

```graphql
{
  dictionaryLemmas(
    query: {
      filtering: {
        root: {
          condition: { field: "text", operator: MATCHES, values: ["amor"] }
        }
      }
      grouping: { facets: ["declension"] }
      path: ["declension/third-declension"]
      selecting: { attributes: ["translations"] }
      pagination: { page: 1, size: 20 }
    }
  ) {
    lemmas {
      lemma
      match {
        source
      }
      translations {
        edges {
          node {
            data
          }
        }
      }
    }
    pageInfo {
      total
    }
  }
}
```

Postgres finds text matches. DuckDB does the rest over the
[analytical copies](../lexico-db/documentation/analytical-tables.md), grouping,
filtering, sorting and paging through `@codebase/persistence`'s
[shared query builder](../../common/persistence/README.md). Timings at
full size are in the
[benchmark README](../lexico-db/infrastructure/benchmark/README.md#through-the-api).

### Search by meaning

`means`, on `translation` alone, finds lemmas whose translations are close in
meaning to the words, such as _fire_ for _ignis_. For each value it takes the
200 lemmas with the closest
[meaning vectors](../lexico-db/documentation/analytical-tables.md#meaning-vectors),
before any other filter or path, so headings and totals count from those.
Several values are alternatives. Its matches report `MEANING`, and rank below
every text match.

It is offered only when both of these are set. Without them the API works as
before, and `means` is refused as an operator that does not apply.

| Variable                     | What it is                              |
| ---------------------------- | --------------------------------------- |
| `OPENROUTER_API_KEY`         | The OpenRouter key                      |
| `OPENROUTER_EMBEDDING_MODEL` | The model the lemmas were embedded with |

To set it up:

1. Run `nx run lexico-db:migration:run`, or let either application apply the
   migrations as it starts.
2. Set both variables for `lexico-cli`, and run its `embeddings` command.
3. Set both for the API, with the same model. Where the command has not run,
   `means` finds nothing. Vectors of another model never match; to
   change it, see [`embeddings`](../lexico-cli/README.md#meaning-vectors).

Its limits:

- A query holds at most 8 different meanings, of at most 256 characters each.
- Words that differ only in case, macrons or spacing are one. Their vector is
  saved, and asked for only once.
- New words cost one request, never retried, within 10 seconds. The process
  allows 20 requests a minute and 1,000 a day, counted per replica and reset by
  a restart, and the key's own allowance is shared with everything else using it.
- When a vector cannot be had, the query fails with `MEANING_UNAVAILABLE`, and
  the cause is logged. Queries without `means` are not affected.

## Library queries

The library's readable texts are queried as the lemmas are, with the same
`QueryInput`:

- `libraryAttributes`: what a query may name, its limits and its metrics.
- `libraryFacet`: one page of headings, such as each author, with how many texts
  each holds.
- `libraryTexts`: one page of texts, with the selected attributes of each and
  where a search matched.
- `libraryFacetByPath` and `libraryTextsByPath`: the same for each of several
  opened headings, whose `paths` follow the dictionary's rules.

Beside their `query`, both facet queries take `metrics`, the slugs of what to total
over a heading's texts: `texts`, `works` and `total-words`. They follow the
filter. A heading's `properties`, such as an author's full name, era and years,
do not: they are the selected attributes that the heading fixes, or all of them
without a `selecting`, and each is on the outermost facet that fixes it.

`sorting` orders headings by `count`, by any metric, asked for or not, by the
facet's own attribute when it can be sorted by, or by a property of what they
stand for. Any other sort leaves the facet in its own order.

A text's `slug` is its address in the Reader, and its `title` is always there.
Its `properties` are the selected attributes, written as a heading's are, less
the author, work and their properties that an opened heading fixes. Texts go by
the query's sorts, then by title, numbers in order, so "Book 2" comes before
"Book 10"; a sort by `count` or a metric is ignored.

The search box is one rule, `about-any-field` `CONTAINS`. A text's `matches` are
the places it is found in what the row shows: `field` is `title` or an
attribute's slug, and `start` and `end` are offsets into the title, the value,
or the name of the value of a category such as `work`. A field's matches are in
order and never overlap.

Ovid's texts found by "metamorphoses", which only their work's title holds:

```graphql
{
  libraryTexts(
    query: {
      filtering: {
        root: {
          condition: {
            field: "about-any-field"
            operator: CONTAINS
            values: ["metamorphoses"]
          }
        }
      }
      grouping: { facets: ["author"] }
      path: ["author/ovid"]
      selecting: { attributes: ["work", "word-count"] }
      pagination: { page: 1, size: 20 }
    }
  ) {
    texts {
      slug
      title
      properties {
        slug
        values
      }
      matches {
        field
        start
        end
      }
    }
    pageInfo {
      total
    }
  }
}
```

## GraphQL types

The API's object types are its own, not lexico-db' TypeORM entities.
Each one, such as `LexemeType` in `src/modules/lexemes/modules/lexeme-queries/lexeme.entities.ts`,
implements `GraphQLObjectOf<Entity, Self, DatabaseOnlyField, RelationField>`
from `src/lexico-api.types.ts`, which fails the typecheck when the type and its
entity drift apart:

- **Every entity field is declared or excluded by name.** A column only the
  database needs, such as `Translation.translationFullTextSearch`, is listed
  in the type's `*DatabaseOnlyField` union in the module's `*.types.ts`. A new
  column, or a dropped exclusion, fails until someone decides on it.
- **Every declared field has its column's type.** Retyping a column, or
  making a nullable one non-null in the API, fails.
- **Relations are retyped as GraphQL types.** The fields named in the type's
  `*RelationField` union are declared as GraphQL types, and must keep the
  entity relation's cardinality and nullability.

Resolvers never return an entity. Each module's service maps an entity
to its type, such as `LexemesService.toLexemeType`, copying only the fields the type
declares; a relation the query did not join stays unset. The `Form` and
`Inflection` interfaces resolve by the class a row is mapped to, so their
object types are registered as `ORPHANED_GRAPHQL_TYPES` in
`src/modules/lexemes/lexemes.constants.ts`.

## 👔 Conformetry

This project was generated from the [nestjs-graphql-application](../../../configuration/ic-suite/conformetry-templates/nestjs-graphql-application) conformetry template.
