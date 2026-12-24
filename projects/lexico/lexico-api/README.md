## Start

```bash
nx run lexico-api:start
```

## Test

```bash
nx run lexico-api:vitest
```

## Dictionary queries

Three queries list every Latin lemma, grouped, filtered, sorted and paged:

- `dictionaryCatalog`: what a query may name. Attributes with their operators
  and options, sorts and limits.
- `dictionaryLevel`: one page of headings, such as each part of speech, with
  how many lemmas each holds.
- `dictionaryLemmas`: one page of lemmas, with the selected parts of each and,
  under a `matches` or `is similar to` filter, how it matched.

The last two take the same `QueryInput`. `grouping.levels` names the attributes
to group by, outermost first. `path` names the opened headings from the top, one
`attribute/option` per level: `dictionaryLevel` returns the next level's
headings, and `dictionaryLemmas` the lemmas there, as many as that heading
counted. `grouping.filters` hides headings, never lemmas. `selecting` names the
parts `dictionaryLemmas` returns; without it, all of them.

The nouns that match _amor_, grouped by declension:

```graphql
{
  dictionaryCatalog {
    attributes { slug operators options { slug } }
    sorts { slug }
  }
  dictionaryLevel(
    query: {
      filtering: {
        root: {
          and: [
            { condition: { field: "text", operator: MATCHES, values: ["amor"] } }
            { condition: { field: "part-of-speech", operator: IS, values: ["noun"] } }
          ]
        }
      }
      grouping: { levels: ["declension"] }
      pagination: { page: 1, size: 20 }
    }
  ) {
    headings { filter name count }
    pageInfo { total }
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
      grouping: { levels: ["declension"] }
      path: ["declension/third"]
      selecting: { attributes: ["translations"] }
      pagination: { page: 1, size: 20 }
    }
  ) {
    lemmas { lemma match { source } translations { edges { node { data } } } }
    pageInfo { total }
  }
}
```

Postgres finds text matches; DuckDB does the rest over the
[analytical copies](../lexico-db/documentation/analytical-tables.md). Timings at
full size are in the
[benchmark README](../lexico-db/infrastructure/benchmark/README.md#through-the-api).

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

Resolvers never return an entity. Each module's `*.utilities.ts` maps an
entity to its type, such as `toLexemeType`, copying only the fields the type
declares; a relation the query did not join stays unset. The `Form` and
`Inflection` interfaces resolve by the class a row is mapped to, so their
object types are registered as `ORPHANED_GRAPHQL_TYPES` in
`src/modules/lexemes/lexemes.constants.ts`.

## 👔 Conformetry

This project was generated from the [nestjs-graphql-application](../../../configuration/ic-suite/conformetry-templates/nestjs-graphql-application) conformetry template.
