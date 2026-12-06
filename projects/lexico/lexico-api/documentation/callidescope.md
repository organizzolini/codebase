<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/lexico/lexico-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 580 |
| Files | 139 |
| Calls traced | 397 |
| Call stacks | 64 |
| Deepest stack | 9 |
| Stacks through recursion | 0 |
| Unfollowable calls | 8 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `LibraryResolver.library`** — depth ≥ 9 · decorated-method

```text
🚀 LibraryResolver.library(arguments_: LibraryArguments): Promise<LibraryPageType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:34]
   ↳ Pages the library's author cards, filtered, sorted, and searched.
  └─> toLibraryPageType(page: LibraryPageRecord): LibraryPageType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:160]
     ↳ Maps a library page to its GraphQL type.
    └─> map(…)(author: LibraryAuthorRecord): LibraryAuthorType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:162]
      └─> toLibraryAuthorType(record: LibraryAuthorRecord): LibraryAuthorType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:194]
         ↳ Maps an author card to its GraphQL type.
        └─> map(…)(text: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:199]
          └─> toLibraryTextType(record: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:204]
             ↳ Maps a Text on an author card to its GraphQL type.
            └─> toTextType(text: Text): TextType [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:151]
               ↳ Maps a text, and each relation it loaded, to its GraphQL type.
              └─> mapNullableRelation(…): Mapped | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:150]
                 ↳ Maps a nullable to-one relation to its GraphQL type, keeping `null`, and leaving one its query did not join unset, as…
                └─> mapRelation(…): Mapped | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:182]
                   ↳ Maps a to-one relation to its GraphQL type.
```

**2. `LibraryResolver.libraryWorks`** — depth ≥ 9 · decorated-method

```text
🚀 LibraryResolver.libraryWorks(arguments_: LibraryWorksArguments): Promise<LibraryTextsPageType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:67]
   ↳ Pages one author's top-level works in scope, as its card lists them.
  └─> LibraryService.listLibraryWorks(…): Promise<LibraryTextsPageRecord> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:424]
     ↳ One page of an author's top-level works in scope, in the order and with the filters and search the library page used.
    └─> LibraryService.countWorks(…): Promise<Map<string, number>> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:138]
       ↳ Counts each author's top-level works in scope, keyed by author id.
      └─> LibraryService.scopedTexts(…): SelectQueryBuilder<Text> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:313]
         ↳ The top-level works of the given authors the request keeps: kept when it or a child is in scope.
        └─> textScopeClause(…): LibrarySqlClause [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:193]
           ↳ The Texts a request keeps: all of a matched author's, else the matching ones, then those the filters keep.
          └─> textFilterClause(alias: string, filters: LibraryFilters): LibrarySqlClause [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:142]
             ↳ The filters on a Text's attributes, on the given alias.
            └─> andClauses(clauses: readonly LibrarySqlClause[]): LibrarySqlClause [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:24]
               ↳ Joins clauses with AND. No clauses keep every row.
              └─> combine(clauses: readonly LibrarySqlClause[], operator: "AND" | "OR"): LibrarySqlClause [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:229]
                 ↳ Joins clauses with one operator, merging their parameters.
                └─> map(…)(clause: LibrarySqlClause): string [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:239]
```

**3. `LexemesResolver.lexemes`** — depth ≥ 8 · decorated-method

```text
🚀 LexemesResolver.lexemes(arguments_: LexemesArguments): Promise<LexemeType[]> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:41]
   ↳ Retrieves multiple dictionary lexemes by ID.
  └─> LexemesResolver.map(…)(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:49]
    └─> toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.utilities.ts:25]
       ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
      └─> mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:160]
         ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
        └─> mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:192]
           ↳ Maps a to-many relation to a Relay connection with stable offset cursors.
          └─> map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:201]
            └─> encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:95]
               ↳ Encodes an offset-based integer cursor.
              └─> toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:254]
                 ↳ Encodes structured data into an opaque Base64 cursor string.
```

<details>
<summary>61 more call stacks</summary>

**4. `LiteratureResolver.searchLiterature`** — depth ≥ 8 · decorated-method

```text
🚀 LiteratureResolver.searchLiterature(arguments_: SearchLiteratureArguments): Promise<LiteratureSearchResult> [projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:26]
   ↳ Searches authors, texts, and lines together.
  └─> LiteratureService.searchLiterature(…): Promise<{ authors: Connection<Author>; lines: Connection<Line>; texts: Connection<Text>; }> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:259]
     ↳ Aggregates author, text, and line search hits into a single response.
    └─> LiteratureService.searchAuthors(query: string, pagination?: PaginationArguments): Promise<Connection<Author>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:202]
       ↳ Searches authors by name or slug with a simple substring filter.
      └─> paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:49]
         ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
        └─> decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:195]
           ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
          └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
             ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
            └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
               ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
              └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
                 ↳ Decodes an opaque Base64 cursor string into structured data.
```

**5. `SearchResolver.searchEnglish`** — depth ≥ 8 · decorated-method

```text
🚀 SearchResolver.searchEnglish(arguments_: SearchEnglishArguments): Promise<Connection<LexemeSearchResult>> [projects/lexico/lexico-api/src/modules/search/search.resolver.ts:34]
   ↳ Searches English definitions and translations using full-text and substring matching.
  └─> SearchService.searchEnglish(…): Promise<Connection<LexemeSearchMatch>> [projects/lexico/lexico-api/src/modules/search/search.service.ts:414]
     ↳ Searches English translations and definitions using full-text and substring matching.
    └─> SearchService.paginateRankedLexemes(…): Promise<Connection<LexemeSearchMatch>> [projects/lexico/lexico-api/src/modules/search/search.service.ts:213]
       ↳ Pages ranked lexemes in SQL, best score then id first, loading and describing only the page's lexemes.
      └─> paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:49]
         ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
        └─> decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:195]
           ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
          └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
             ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
            └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
               ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
              └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
                 ↳ Decodes an opaque Base64 cursor string into structured data.
```

**6. `SearchResolver.searchLatin`** — depth ≥ 8 · decorated-method

```text
🚀 SearchResolver.searchLatin(arguments_: SearchLatinArguments): Promise<Connection<LexemeSearchResult>> [projects/lexico/lexico-api/src/modules/search/search.resolver.ts:50]
   ↳ Searches Latin lemmas and inflected forms with enclitic parsing and fuzzy matching.
  └─> SearchService.searchLatin(…): Promise<Connection<LexemeSearchMatch>> [projects/lexico/lexico-api/src/modules/search/search.service.ts:444]
     ↳ Performs tiered Latin dictionary search with enclitic parsing and fuzzy matching.
    └─> SearchService.paginateRankedLexemes(…)(scored: ScoredLexeme[]): Promise<LexemeSearchMatch[]> [projects/lexico/lexico-api/src/modules/search/search.service.ts:464]
      └─> SearchService.describeLatinMatches(…): Promise<LexemeSearchMatch[]> [projects/lexico/lexico-api/src/modules/search/search.service.ts:104]
         ↳ Describes each Latin match on a page as merging its tiers would: morphological identifiers, plus any split-off enclitic…
        └─> SearchService.map(…)(wordForm: WordForm): string | null [projects/lexico/lexico-api/src/modules/search/search.service.ts:138]
          └─> formatFormIdentifier(form: Form): null | string [projects/lexico/lexico-api/src/modules/search/search.utilities.ts:69]
             ↳ Formats grammatical and morphological description strings from a lexical Form.
            └─> formatDeclinedForm(form: Form): null | string [projects/lexico/lexico-api/src/modules/search/search.utilities.ts:163]
               ↳ Formats nominal, adjectival, and participial declined forms.
              └─> formatNonFiniteForm(form: Form): null | string [projects/lexico/lexico-api/src/modules/search/search.utilities.ts:179]
                 ↳ Formats non-finite verb and uninflected forms like infinitives, gerunds, supines, and adverbs.
```

**7. `LexemesResolver.lexeme`** — depth ≥ 7 · decorated-method

```text
🚀 LexemesResolver.lexeme(arguments_: LexemeArguments): Promise<LexemeType | null> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:26]
   ↳ Retrieves a single dictionary lexeme by ID.
  └─> toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.utilities.ts:25]
     ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
    └─> mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:160]
       ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
      └─> mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:192]
         ↳ Maps a to-many relation to a Relay connection with stable offset cursors.
        └─> map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:201]
          └─> encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:95]
             ↳ Encodes an offset-based integer cursor.
            └─> toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:254]
               ↳ Encodes structured data into an opaque Base64 cursor string.
```

**8. `AuthorsResolver.authors`** — depth ≥ 7 · decorated-method

```text
🚀 AuthorsResolver.authors(arguments_: PaginationArguments): Promise<Connection<AuthorType>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:68]
   ↳ Lists authors with Relay pagination.
  └─> LiteratureService.listAuthorsConnection(pagination?: PaginationArguments): Promise<Connection<Author>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:87]
     ↳ Lists authors by name using Relay pagination.
    └─> paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:49]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:195]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**9. `AuthorsResolver.searchAuthors`** — depth ≥ 7 · decorated-method

```text
🚀 AuthorsResolver.searchAuthors(arguments_: SearchAuthorsArguments): Promise<Connection<AuthorType>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:99]
   ↳ Searches authors by name or slug.
  └─> LiteratureService.searchAuthors(query: string, pagination?: PaginationArguments): Promise<Connection<Author>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:202]
     ↳ Searches authors by name or slug with a simple substring filter.
    └─> paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:49]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:195]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**10. `LibraryResolver.libraryChildren`** — depth ≥ 7 · decorated-method

```text
🚀 LibraryResolver.libraryChildren(arguments_: LibraryChildrenArguments): Promise<LibraryTextsPageType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:46]
   ↳ Pages the Texts under a Text, numbered titles in numeric order.
  └─> toLibraryTextsPageType(page: LibraryTextsPageRecord): LibraryTextsPageType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:169]
     ↳ Maps a page of Texts to its GraphQL type.
    └─> map(…)(text: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:174]
      └─> toLibraryTextType(record: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:204]
         ↳ Maps a Text on an author card to its GraphQL type.
        └─> toTextType(text: Text): TextType [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:151]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> mapNullableRelation(…): Mapped | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:150]
             ↳ Maps a nullable to-one relation to its GraphQL type, keeping `null`, and leaving one its query did not join unset, as…
            └─> mapRelation(…): Mapped | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:182]
               ↳ Maps a to-one relation to its GraphQL type.
```

**11. `LinesResolver.lines`** — depth ≥ 7 · decorated-method

```text
🚀 LinesResolver.lines(arguments_: LinesArguments): Promise<Connection<LineType>> [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:47]
   ↳ Lists lines with optional range bounds.
  └─> LiteratureService.listLinesConnection(…): Promise<Connection<Line>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:103]
     ↳ Retrieves paginated lines for a text with optional range bounds.
    └─> paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:49]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:195]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**12. `LinesResolver.searchLines`** — depth ≥ 7 · decorated-method

```text
🚀 LinesResolver.searchLines(arguments_: SearchLinesArguments): Promise<Connection<LineType>> [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:63]
   ↳ Searches lines by content.
  └─> LiteratureService.searchLines(…): Promise<Connection<Line>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:228]
     ↳ Searches lines by content within a text or globally.
    └─> paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:49]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:195]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**13. `TextsResolver.searchTexts`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.searchTexts(arguments_: SearchTextsArguments): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:131]
   ↳ Searches texts by title or slug.
  └─> LiteratureService.searchTexts(…): Promise<Connection<Text>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:285]
     ↳ Searches texts by title or slug with optional author filter.
    └─> paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:49]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:195]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**14. `TextsResolver.texts`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.texts(arguments_: TextsArguments): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:165]
   ↳ Lists texts with optional author and parent filters.
  └─> LiteratureService.listTextsConnection(…): Promise<Connection<Text>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:147]
     ↳ Lists texts using Relay pagination with the same author and parent text filters.
    └─> paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:49]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:195]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**15. `TokensResolver.tokens`** — depth ≥ 7 · decorated-method

```text
🚀 TokensResolver.tokens(arguments_: TokensArguments): Promise<Connection<TokenType>> [projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.resolver.ts:30]
   ↳ Lists tokens for a line.
  └─> LiteratureService.listTokensForLineConnection(lineId: string, pagination?: PaginationArguments): Promise<Connection<Token>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:180]
     ↳ Lists tokens for a line with Relay pagination.
    └─> paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:49]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:195]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**16. `WordsResolver.words`** — depth ≥ 7 · decorated-method

```text
🚀 WordsResolver.words(arguments_: WordsArguments): Promise<WordType[]> [projects/lexico/lexico-api/src/modules/words/words.resolver.ts:41]
   ↳ Retrieves multiple surface words by a batch of normalized input strings.
  └─> WordsResolver.map(…)(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.resolver.ts:49]
    └─> toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.utilities.ts:52]
       ↳ Maps a word, and each link it loaded, to its GraphQL type.
      └─> mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:192]
         ↳ Maps a to-many relation to a Relay connection with stable offset cursors.
        └─> map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:201]
          └─> encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:95]
             ↳ Encodes an offset-based integer cursor.
            └─> toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:254]
               ↳ Encodes structured data into an opaque Base64 cursor string.
```

**17. `LiteratureRelationsLoader.createConnectionLoader(…)`** — depth ≥ 7 · orphan-root

```text
🚀 LiteratureRelationsLoader.createConnectionLoader(…)(…): Promise<Map<string, Connection<Text>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:42]
  └─> LiteratureRelationsService.listChildTextsByParent(…): Promise<Map<string, Connection<Text>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:165]
     ↳ Pages the child texts of many parent texts at once, in title order.
    └─> paginateQueryByParent(…): Promise<Map<string, Connection<Entity>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:78]
       ↳ Pages each parent's children exactly as `paginateQuery` pages that parent alone, in a fixed number of statements…
      └─> findCursorPositions(…): Promise<PartitionBounds> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:191]
         ↳ Resolves `after` and `before` cursors to the rows they name, in one statement; null when absent, malformed, or unknown.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**18. `LiteratureRelationsLoader.createConnectionLoader(…)`** — depth ≥ 7 · orphan-root

```text
🚀 LiteratureRelationsLoader.createConnectionLoader(…)(…): Promise<Map<string, Connection<Line>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:51]
  └─> LiteratureRelationsService.listLinesByText(…): Promise<Map<string, Connection<Line>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:184]
     ↳ Pages the lines of many texts at once, in index order.
    └─> paginateQueryByParent(…): Promise<Map<string, Connection<Entity>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:78]
       ↳ Pages each parent's children exactly as `paginateQuery` pages that parent alone, in a fixed number of statements…
      └─> findCursorPositions(…): Promise<PartitionBounds> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:191]
         ↳ Resolves `after` and `before` cursors to the rows they name, in one statement; null when absent, malformed, or unknown.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**19. `LiteratureRelationsLoader.createConnectionLoader(…)`** — depth ≥ 7 · orphan-root

```text
🚀 LiteratureRelationsLoader.createConnectionLoader(…)(…): Promise<Map<string, Connection<Text>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:79]
  └─> LiteratureRelationsService.listTextsByAuthor(…): Promise<Map<string, Connection<Text>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:208]
     ↳ Pages the texts of many authors at once, in title order.
    └─> paginateQueryByParent(…): Promise<Map<string, Connection<Entity>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:78]
       ↳ Pages each parent's children exactly as `paginateQuery` pages that parent alone, in a fixed number of statements…
      └─> findCursorPositions(…): Promise<PartitionBounds> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:191]
         ↳ Resolves `after` and `before` cursors to the rows they name, in one statement; null when absent, malformed, or unknown.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**20. `LiteratureRelationsLoader.createConnectionLoader(…)`** — depth ≥ 7 · orphan-root

```text
🚀 LiteratureRelationsLoader.createConnectionLoader(…)(…): Promise<Map<string, Connection<Token>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:85]
  └─> LiteratureRelationsService.listTokensByLine(…): Promise<Map<string, Connection<Token>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:230]
     ↳ Pages the tokens of many lines at once, in index order, joining each token's dictionary word into the same statement.
    └─> paginateQueryByParent(…): Promise<Map<string, Connection<Entity>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:78]
       ↳ Pages each parent's children exactly as `paginateQuery` pages that parent alone, in a fixed number of statements…
      └─> findCursorPositions(…): Promise<PartitionBounds> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:191]
         ↳ Resolves `after` and `before` cursors to the rows they name, in one statement; null when absent, malformed, or unknown.
        └─> readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
             ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
            └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**21. `toLexemeSearchResult`** — depth ≥ 7 · orphan-root

```text
🚀 toLexemeSearchResult(match: LexemeSearchMatch): LexemeSearchResult [projects/lexico/lexico-api/src/modules/search/search.utilities.ts:139]
   ↳ Maps a search match, and the lexeme it matched, to the result the API returns.
  └─> toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.utilities.ts:25]
     ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
    └─> mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:160]
       ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
      └─> mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:192]
         ↳ Maps a to-many relation to a Relay connection with stable offset cursors.
        └─> map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:201]
          └─> encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:95]
             ↳ Encodes an offset-based integer cursor.
            └─> toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:254]
               ↳ Encodes structured data into an opaque Base64 cursor string.
```

**22. `WordFormResolver.word`** — depth ≥ 6 · decorated-method

```text
🚀 WordFormResolver.word(wordForm: WordFormType): Promise<WordType> [projects/lexico/lexico-api/src/modules/words/modules/word-forms/word-form.resolver.ts:29]
   ↳ Resolves the word side of a word-form link, batched per request.
  └─> toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.utilities.ts:52]
     ↳ Maps a word, and each link it loaded, to its GraphQL type.
    └─> mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:192]
       ↳ Maps a to-many relation to a Relay connection with stable offset cursors.
      └─> map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:201]
        └─> encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:95]
           ↳ Encodes an offset-based integer cursor.
          └─> toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:254]
             ↳ Encodes structured data into an opaque Base64 cursor string.
```

**23. `WordLexemeResolver.word`** — depth ≥ 6 · decorated-method

```text
🚀 WordLexemeResolver.word(wordLexeme: WordLexemeType): Promise<WordType> [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexeme.resolver.ts:30]
   ↳ Resolves the word side of a word-lexeme link, batched per request.
  └─> toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.utilities.ts:52]
     ↳ Maps a word, and each link it loaded, to its GraphQL type.
    └─> mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:192]
       ↳ Maps a to-many relation to a Relay connection with stable offset cursors.
      └─> map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:201]
        └─> encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:95]
           ↳ Encodes an offset-based integer cursor.
          └─> toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:254]
             ↳ Encodes structured data into an opaque Base64 cursor string.
```

**24. `WordsResolver.word`** — depth ≥ 6 · decorated-method

```text
🚀 WordsResolver.word(arguments_: WordArguments): Promise<null | WordType> [projects/lexico/lexico-api/src/modules/words/words.resolver.ts:26]
   ↳ Retrieves a single surface word by normalized input string.
  └─> toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.utilities.ts:52]
     ↳ Maps a word, and each link it loaded, to its GraphQL type.
    └─> mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:192]
       ↳ Maps a to-many relation to a Relay connection with stable offset cursors.
      └─> map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:201]
        └─> encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:95]
           ↳ Encodes an offset-based integer cursor.
          └─> toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:254]
             ↳ Encodes structured data into an opaque Base64 cursor string.
```

**25. `TextsResolver.ancestors`** — depth ≥ 5 · decorated-method

```text
🚀 TextsResolver.ancestors(text: TextType): Promise<TextType[]> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:46]
   ↳ Resolves a text's ancestors, root first: empty for a top-level text.
  └─> TextsResolver.map(…)(ancestor: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:51]
    └─> toTextType(text: Text): TextType [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:151]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> mapNullableRelation(…): Mapped | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:150]
         ↳ Maps a nullable to-one relation to its GraphQL type, keeping `null`, and leaving one its query did not join unset, as…
        └─> mapRelation(…): Mapped | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:182]
           ↳ Maps a to-one relation to its GraphQL type.
```

**26. `WordCandidatesResolver.wordCandidates`** — depth 5 · decorated-method

```text
🚀 WordCandidatesResolver.wordCandidates(arguments_: WordCandidatesArguments): Promise<WordCandidateType[]> [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.resolver.ts:27]
   ↳ Lists every reading of a token's word, forms first and then headwords, or none when it has no word.
  └─> toWordCandidates(wordForms: readonly WordForm[]): WordCandidateType[] [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.utilities.ts:61]
     ↳ Maps the word-form links of one word to candidates, one per link, each with its lexeme's headword, part of speech, and…
    └─> map(…)(…): WordCandidateType & { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: PartOfSpeech; translations: string[]; } [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.utilities.ts:64]
      └─> describeForm(form: Form): string [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.utilities.ts:21]
         ↳ Describes a form the way a grammar book words it, such as "ablative singular" or "present indicative active third…
        └─> describeVerbalForm(form: Form): string [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.utilities.ts:77]
           ↳ Describes the non-finite verb forms, gerunds, supines, and adverbs.
```

**27. `LexemeWordFormResolver.wordForms`** — depth ≥ 5 · decorated-method

```text
🚀 LexemeWordFormResolver.wordForms(lexeme: LexemeType): Promise<Connection<LexemeWordFormType>> [projects/lexico/lexico-api/src/modules/words/modules/word-forms/lexeme-word-form.resolver.ts:39]
   ↳ Resolves every written word that surfaces as one of this lexeme's forms, batched into one query per request however…
  └─> mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:192]
     ↳ Maps a to-many relation to a Relay connection with stable offset cursors.
    └─> map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:201]
      └─> encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:95]
         ↳ Encodes an offset-based integer cursor.
        └─> toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:254]
           ↳ Encodes structured data into an opaque Base64 cursor string.
```

**28. `createConnectionLoader`** — depth ≥ 5 · orphan-root

```text
🚀 createConnectionLoader(…): DataLoader<ConnectionRequest, Connection<Node>, string> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:31]
   ↳ Batches relation connection requests in one tick into a single call paging all parents together.
  └─> anonymous(requests: readonly ConnectionRequest[]): Promise<Connection<Node>[]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:38]
    └─> map(…)(…): Promise<void> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:58]
      └─> createEmptyConnection<T>(): Connection<T> [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:37]
         ↳ Returns a connection holding no edges and counting nothing.
        └─> createConnection(…): Connection<T> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:16]
           ↳ Creates a Relay Connection containing edges, page info, and total count.
```

**29. `AuthorsResolver.resolveAuthorTexts`** — depth ≥ 4 · decorated-method

```text
🚀 AuthorsResolver.resolveAuthorTexts(…): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:82]
   ↳ Pages an author's texts in title order. The texts of every author in a response are loaded together.
  └─> mapConnection(…): Connection<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:133]
     ↳ Maps each node of a connection, keeping its cursors and page information.
    └─> map(…)(edge: Edge<Node>): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:138]
      └─> createEdge<T>(node: T, cursor: string): Edge<T> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:40]
         ↳ Creates a Relay Edge from a node and an encoded cursor string.
```

**30. `LibraryResolver.libraryFacets`** — depth 4 · decorated-method

```text
🚀 LibraryResolver.libraryFacets(): Promise<LibraryFacetsType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:58]
   ↳ The distinct provinces, inscription types, and materials in the data.
  └─> LibraryService.listLibraryFacets(): Promise<LibraryFacetsRecord> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:365]
     ↳ The values present in the data for the province, type, and material filters.
    └─> LibraryService.facetValues(…): Promise<LibraryFacetValueRecord[]> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:177]
       ↳ The distinct non-null values of one indexed Text column with their counts, sorted by value.
      └─> LibraryService.map(…)(row: { count: string; value: string; }): { count: number; value: string; } [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:188]
```

**31. `LinesResolver.tokensForLine`** — depth ≥ 4 · decorated-method

```text
🚀 LinesResolver.tokensForLine(…): Promise<Connection<TokenType>> [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:82]
   ↳ Pages a line's tokens in index order, loading every line's tokens on a page together.
  └─> mapConnection(…): Connection<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:133]
     ↳ Maps each node of a connection, keeping its cursors and page information.
    └─> map(…)(edge: Edge<Node>): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:138]
      └─> createEdge<T>(node: T, cursor: string): Edge<T> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:40]
         ↳ Creates a Relay Edge from a node and an encoded cursor string.
```

**32. `TextsResolver.childTexts`** — depth ≥ 4 · decorated-method

```text
🚀 TextsResolver.childTexts(text: TextType, arguments_: PaginationArguments): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:58]
   ↳ Pages the child texts under the current text, ordered like the `texts` query.
  └─> mapConnection(…): Connection<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:133]
     ↳ Maps each node of a connection, keeping its cursors and page information.
    └─> map(…)(edge: Edge<Node>): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:138]
      └─> createEdge<T>(node: T, cursor: string): Edge<T> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:40]
         ↳ Creates a Relay Edge from a node and an encoded cursor string.
```

**33. `TextsResolver.linesForText`** — depth ≥ 4 · decorated-method

```text
🚀 TextsResolver.linesForText(text: TextType, arguments_: PaginationArguments): Promise<Connection<LineType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:74]
   ↳ Pages a text's lines in index order, loading every text's lines in a response together.
  └─> mapConnection(…): Connection<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:133]
     ↳ Maps each node of a connection, keeping its cursors and page information.
    └─> map(…)(edge: Edge<Node>): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:138]
      └─> createEdge<T>(node: T, cursor: string): Edge<T> [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:40]
         ↳ Creates a Relay Edge from a node and an encoded cursor string.
```

**34. `TextsResolver.text`** — depth ≥ 4 · decorated-method

```text
🚀 TextsResolver.text(arguments_: TextArguments): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:146]
   ↳ Finds a text by ID or slug.
  └─> toTextType(text: Text): TextType [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:151]
     ↳ Maps a text, and each relation it loaded, to its GraphQL type.
    └─> mapNullableRelation(…): Mapped | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:150]
       ↳ Maps a nullable to-one relation to its GraphQL type, keeping `null`, and leaving one its query did not join unset, as…
      └─> mapRelation(…): Mapped | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:182]
         ↳ Maps a to-one relation to its GraphQL type.
```

**35. `toLexemeWordFormType`** — depth 4 · orphan-root

```text
🚀 toLexemeWordFormType(wordForm: WordForm): LexemeWordFormType [projects/lexico/lexico-api/src/modules/words/words.utilities.ts:27]
   ↳ Maps a word-form link, with its form and word joined, to the type a lexeme exposes it as.
  └─> toFormType(form: Form): FormType [projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.utilities.ts:29]
     ↳ Maps a form entity to the GraphQL type of its own kind, the class the `Form` interface resolves a returned form by.
    └─> toNonFiniteFormType(form: Form): FormType [projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.utilities.ts:59]
       ↳ Maps the verbal-noun, participle, infinitive, and adverb forms.
      └─> toVerbalNounFormType(form: Form): FormType [projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.utilities.ts:78]
         ↳ Maps the gerund, supine, and adverb forms, the last of the kinds.
```

**36. `AuthorsResolver.author`** — depth 3 · decorated-method

```text
🚀 AuthorsResolver.author(arguments_: AuthorArguments): Promise<AuthorType | null> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:47]
   ↳ Finds an author by ID or slug.
  └─> toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:126]
     ↳ Maps an author to its GraphQL type.
    └─> toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:261]
       ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**37. `TextsResolver.nextText`** — depth ≥ 3 · decorated-method

```text
🚀 TextsResolver.nextText(text: TextType): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:90]
   ↳ Resolves a text's next sibling under the same parent, null at the last sibling and for a top-level text.
  └─> mapNullableRelation(…): Mapped | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:150]
     ↳ Maps a nullable to-one relation to its GraphQL type, keeping `null`, and leaving one its query did not join unset, as…
    └─> mapRelation(…): Mapped | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:182]
       ↳ Maps a to-one relation to its GraphQL type.
```

**38. `TextsResolver.parentText`** — depth ≥ 3 · decorated-method

```text
🚀 TextsResolver.parentText(text: TextType): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:101]
   ↳ Resolves a nested text's parent: a joined parent, even null, is used as is; otherwise it is loaded with the response's…
  └─> mapNullableRelation(…): Mapped | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:150]
     ↳ Maps a nullable to-one relation to its GraphQL type, keeping `null`, and leaving one its query did not join unset, as…
    └─> mapRelation(…): Mapped | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:182]
       ↳ Maps a to-one relation to its GraphQL type.
```

**39. `TextsResolver.previousText`** — depth ≥ 3 · decorated-method

```text
🚀 TextsResolver.previousText(text: TextType): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:117]
   ↳ Resolves a text's previous sibling under the same parent, null at the first sibling and for a top-level text.
  └─> mapNullableRelation(…): Mapped | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:150]
     ↳ Maps a nullable to-one relation to its GraphQL type, keeping `null`, and leaving one its query did not join unset, as…
    └─> mapRelation(…): Mapped | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:182]
       ↳ Maps a to-one relation to its GraphQL type.
```

**40. `toTokenType`** — depth ≥ 3 · orphan-root

```text
🚀 toTokenType(token: Token): TokenType [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:178]
   ↳ Maps a token, and each relation it loaded, to its GraphQL type.
  └─> mapNullableRelation(…): Mapped | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:150]
     ↳ Maps a nullable to-one relation to its GraphQL type, keeping `null`, and leaving one its query did not join unset, as…
    └─> mapRelation(…): Mapped | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:182]
       ↳ Maps a to-one relation to its GraphQL type.
```

**41. `LiteratureRelationsLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsLoader.anonymous(textIds: readonly string[]): Promise<Text[][]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:32]
  └─> LiteratureRelationsService.findAncestorTexts(textIds: readonly string[]): Promise<Map<string, Text[]>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:61]
     ↳ Finds each text's ancestors, root first, with authors, in two statements; a parent cycle stops the chain.
    └─> LiteratureRelationsService.map(…)(link: AncestorLink): string [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:84]
```

**42. `LiteratureRelationsLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsLoader.anonymous(textIds: readonly string[]): Promise<(Text | null)[]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:57]
  └─> LiteratureRelationsService.findParentTexts(textIds: readonly string[]): Promise<Map<string, null | Text>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:105]
     ↳ Finds each text's parent text, with that parent's author, in one statement: null for a top-level text, and absent for…
    └─> LiteratureRelationsService.map(…)(text: Text): [string, Text | null] [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:116]
```

**43. `LiteratureRelationsLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsLoader.anonymous(textIds: readonly string[]): Promise<TextSiblings[]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:67]
  └─> LiteratureRelationsService.findSiblingTexts(textIds: readonly string[]): Promise<Map<string, TextSiblings>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:120]
     ↳ Finds each text's previous and next sibling in two statements; null at either end and for top-level texts.
    └─> LiteratureRelationsService.flatMap(…)(this: undefined, neighbor: SiblingNeighbors): (string | null)[] [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:142]
```

**44. `readSearchCursor`** — depth ≥ 3 · orphan-root

```text
🚀 readSearchCursor(cursor: string): CursorClaim | null [projects/lexico/lexico-api/src/modules/search/search.utilities.ts:105]
   ↳ Reads the lexeme and score a search cursor claims, keyed by negated score. Null for anything not canonical.
  └─> fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:116]
     ↳ Safely decodes a cursor string, returning null if invalid, null, or undefined.
    └─> fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:102]
       ↳ Decodes an opaque Base64 cursor string into structured data.
```

**45. `SearchService.load`** — depth ≥ 3 · orphan-root

```text
🚀 SearchService.load(…): Promise<{ id: string; distance: null | number; enclitic: null | string; identifiers: string[]; lexeme: Lexeme; score: number; source: SearchMatchSource; }[]> [projects/lexico/lexico-api/src/modules/search/search.service.ts:239]
  └─> SearchService.map(…)(lexeme: Lexeme): { lexeme: Lexeme; score: number; } [projects/lexico/lexico-api/src/modules/search/search.service.ts:244]
    └─> toRankedScore(key: unknown): number [projects/lexico/lexico-api/src/modules/search/search.utilities.ts:156]
       ↳ Reads a ranked row's score back from the sort key it pages by, which is the score negated so the best score sorts first.
```

**46. `WordLinkLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 WordLinkLoader.anonymous(wordFormIds: readonly string[]): Promise<(Error | Word)[]> [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:28]
  └─> WordLinkLoader.loadWords(…): (Error | Word)[] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:48]
     ↳ Orders a batch's words by requested link ID, with an error for any link that no longer resolves.
    └─> WordLinkLoader.map(…)(link: { readonly id: string; readonly word: Word; }): [string, Word] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:52]
```

**47. `WordLinkLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 WordLinkLoader.anonymous(wordLexemeIds: readonly string[]): Promise<(Error | Word)[]> [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:36]
  └─> WordLinkLoader.loadWords(…): (Error | Word)[] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:48]
     ↳ Orders a batch's words by requested link ID, with an error for any link that no longer resolves.
    └─> WordLinkLoader.map(…)(link: { readonly id: string; readonly word: Word; }): [string, Word] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:52]
```

**48. `HealthResolver.health`** — depth 2 · decorated-method

```text
🚀 HealthResolver.health(): boolean [projects/lexico/lexico-api/src/modules/health/health.resolver.ts:22]
   ↳ Health check query.
  └─> HealthService.isHealthy(): boolean [projects/lexico/lexico-api/src/modules/health/health.service.ts:23]
     ↳ Returns true if the service is operational.
```

**49. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/lexico/lexico-api/src/lexico-api.constants.ts:11]
  └─> filter(…)(origin: string): boolean [projects/lexico/lexico-api/src/lexico-api.constants.ts:15]
```

**50. `toInflectionType`** — depth 2 · orphan-root

```text
🚀 toInflectionType(inflection: Inflection): InflectionType [projects/lexico/lexico-api/src/modules/lexemes/modules/inflections/inflections.utilities.ts:25]
   ↳ Maps an inflection entity to the GraphQL type of its own part of speech, the class the `Inflection` interface resolves…
  └─> toInvariableInflectionType(inflection: Inflection): InflectionType [projects/lexico/lexico-api/src/modules/lexemes/modules/inflections/inflections.utilities.ts:51]
     ↳ Maps the adverb, preposition, and uninflected inflections.
```

**51. `toPrincipalPartType`** — depth 2 · orphan-root

```text
🚀 toPrincipalPartType(principalPart: PrincipalPart): PrincipalPartType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.utilities.ts:50]
   ↳ Maps a principal part entity to its GraphQL type.
  └─> toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:261]
     ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**52. `toPronunciationType`** — depth 2 · orphan-root

```text
🚀 toPronunciationType(pronunciation: Pronunciation): PronunciationType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.utilities.ts:61]
   ↳ Maps a pronunciation entity to its GraphQL type.
  └─> toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:261]
     ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**53. `toTranslationType`** — depth 2 · orphan-root

```text
🚀 toTranslationType(translation: Translation): TranslationType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.utilities.ts:74]
   ↳ Maps a translation entity to its GraphQL type.
  └─> toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:261]
     ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**54. `toWordFormType`** — depth ≥ 2 · orphan-root

```text
🚀 toWordFormType(wordForm: WordForm): WordFormType [projects/lexico/lexico-api/src/modules/words/words.utilities.ts:36]
   ↳ Maps a word-form link, and the form it loaded, to its GraphQL type.
  └─> toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:261]
     ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**55. `toWordLexemeType`** — depth ≥ 2 · orphan-root

```text
🚀 toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.utilities.ts:44]
   ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
  └─> toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:261]
     ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**56. `toLineType`** — depth ≥ 2 · orphan-root

```text
🚀 toLineType(line: Line): LineType [projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:139]
   ↳ Maps a line, and each relation it loaded, to its GraphQL type.
  └─> toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:261]
     ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**57. `toRequestKey`** — depth 2 · orphan-root

```text
🚀 toRequestKey(request: ConnectionRequest): string [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:291]
   ↳ Keys one parent's page request, which the loader caches its answer under.
  └─> toPaginationKey(pagination: PaginationArguments): string [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:281]
     ↳ Keys one page's arguments, so requests asking the same page share a batch.
```

**58. `LiteratureRelationsService.load`** — depth 2 · orphan-root

```text
🚀 LiteratureRelationsService.load(): SelectQueryBuilder<Text> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:172]
  └─> LiteratureRelationsService.selectTexts(): ReturnType<Repository<Text>["createQueryBuilder"]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:50]
     ↳ Selects texts with their author and parent's author joined in, avoiding per-row lookups.
```

**59. `LiteratureRelationsService.load`** — depth 2 · orphan-root

```text
🚀 LiteratureRelationsService.load(): SelectQueryBuilder<Text> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:215]
  └─> LiteratureRelationsService.selectTexts(): ReturnType<Repository<Text>["createQueryBuilder"]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:50]
     ↳ Selects texts with their author and parent's author joined in, avoiding per-row lookups.
```

**60. `SearchService.encode`** — depth 2 · orphan-root

```text
🚀 SearchService.encode(position: CursorPosition): string [projects/lexico/lexico-api/src/modules/search/search.service.ts:224]
  └─> toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.utilities.ts:254]
     ↳ Encodes structured data into an opaque Base64 cursor string.
```

**61. `WordsService.findFormsByData`** — depth 2 · orphan-root

```text
🚀 WordsService.findFormsByData(data: string): Promise<WordForm[]> [projects/lexico/lexico-api/src/modules/words/words.service.ts:93]
   ↳ Returns every morphological form linked to the given word surface.
  └─> WordsService.findByData(data: string): Promise<null | Word> [projects/lexico/lexico-api/src/modules/words/words.service.ts:41]
     ↳ Returns a single surface word and all of its morphological and lexical links.
```

**62. `WordsService.findLexemeLinksByData`** — depth 2 · orphan-root

```text
🚀 WordsService.findLexemeLinksByData(data: string): Promise<WordLexeme[]> [projects/lexico/lexico-api/src/modules/words/words.service.ts:101]
   ↳ Returns the word-lexeme junction rows for the given surface word.
  └─> WordsService.findByData(data: string): Promise<null | Word> [projects/lexico/lexico-api/src/modules/words/words.service.ts:41]
     ↳ Returns a single surface word and all of its morphological and lexical links.
```

**63. `LexemeWordFormLoader.anonymous`** — depth 2 · orphan-root

```text
🚀 LexemeWordFormLoader.anonymous(lexemeIds: readonly string[]): Promise<WordForm[][]> [projects/lexico/lexico-api/src/modules/words/modules/word-forms/lexeme-word-form.loader.ts:28]
  └─> WordsService.findWordFormsByLexemeIds(lexemeIds: readonly string[]): Promise<WordForm[]> [projects/lexico/lexico-api/src/modules/words/words.service.ts:130]
     ↳ Finds the word-form links of the given lexemes in one query, skipping soft-deleted words and forms.
```

**64. `bootstrap`** — depth 2 · orphan-root

```text
🚀 bootstrap(): Promise<void> [projects/lexico/lexico-api/src/lexico-api.ts:17]
   ↳ Boots the GraphQL API with its CORS options and health probes.
  └─> CorsService.getOptions(origins: string[]): CorsOptions [projects/lexico/lexico-api/src/modules/cors/cors.service.ts:26]
     ↳ CORS options for the allowed origins: `*` allows all, an empty list none, otherwise only the listed ones.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `SearchService.describeLatinMatches` | 11 | `SearchService.map(…)`, `SearchService.filter(…)`, `SearchService.filter(…)`, `SearchService.map(…)`, `SearchService.filter(…)`, `SearchService.forEach(…)`, `SearchService.map(…)`, `SearchService.filter(…)`, `SearchService.flatMap(…)`, `SearchService.filter(…)`, `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:104` |
| `paginateQuery` | 8 | `readCount`, `readPage`, `decodeCursor`, `slicePage`, `loadInOrder`, `map(…)`, `createConnection`, `map(…)` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:49` |
| `LibraryService.authorScope` | 8 | `authorFilterClause`, `orClauses`, `matchAuthorClause`, `LibraryService.existsText`, `matchTextClause`, `hasTextFilters`, `textScopeClause`, `andClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:104` |

<details>
<summary>178 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LibraryService.listLibraryPage` | 8 | `searchPatternsOf`, `LibraryService.authorScope`, `LibraryService.authorQuery`, `LibraryService.orderedAuthors`, `LibraryService.map(…)`, `LibraryService.countWorks`, `LibraryService.loadWorks`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:375` |
| `SearchService.searchLatin` | 7 | `MacronsService.removeMacrons`, `createEmptyConnection`, `decomposeEnclitic`, `SearchService.paginateRankedLexemes(…)`, `SearchService.paginateRankedLexemes`, `SearchService.rankLatinMatches`, `SearchService.logSearch` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:444` |
| `SearchService.rankLatinMatches` | 6 | `SearchService.lemmaOrWordMatches`, `SearchService.translatedCondition`, `SearchService.rankLemmaPattern`, `maximumFuzzyDistance`, `SearchService.rankFuzzyMatches`, `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:333` |
| `paginateQueryByParent` | 5 | `readCount`, `findCursorPositions`, `countPartitions`, `loadPartitionPages`, `assembleConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:78` |
| `textFilterClause` | 5 | `hasValues`, `sqlClause`, `overlapClauses`, `boundedClauses`, `andClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:142` |
| `textScopeClause` | 5 | `orClauses`, `matchAuthorClause`, `matchTextClause`, `andClauses`, `textFilterClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:193` |
| `LibraryService.loadWorks` | 5 | `searchPatternsOf`, `LibraryService.scopedTexts`, `textOrderSql`, `LibraryService.loadRecords`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:238` |
| `SearchService.searchEnglish` | 5 | `createEmptyConnection`, `SearchService.paginateRankedLexemes(…)`, `SearchService.paginateRankedLexemes`, `SearchService.rankEnglishMatches`, `SearchService.logSearch` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:414` |
| `toLexemeType` | 4 | `toDeletableFields`, `mapRelationConnection`, `mapNullableRelation`, `mapNullableRelationConnection` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.utilities.ts:25` |
| `LiteratureService.searchLiterature` | 4 | `createEmptyConnection`, `LiteratureService.searchAuthors`, `LiteratureService.searchTexts`, `LiteratureService.searchLines` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:259` |
| `LiteratureRelationsService.findSiblingTexts` | 4 | `LiteratureRelationsService.flatMap(…)`, `LiteratureRelationsService.filter(…)`, `LiteratureRelationsService.map(…)`, `LiteratureRelationsService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:120` |
| `authorFilterClause` | 4 | `hasValues`, `sqlClause`, `overlapClauses`, `andClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:34` |
| `LibraryService.authorOrderKey` | 4 | `sqlClause`, `sortColumnSql`, `textScopeClause`, `firstTextAggregate` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:73` |
| `LibraryService.orderedAuthors` | 4 | `LibraryService.authorQuery`, `LibraryService.authorOrderKey`, `orderDirection`, `LibraryService.some(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:281` |
| `LibraryService.listLibraryChildren` | 4 | `searchPatternsOf`, `LibraryService.base`, `LibraryService.loadRecords`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:332` |
| `WordCandidatesResolver.wordCandidates` | 4 | `WordCandidatesService.findWordFormsForToken`, `WordCandidatesService.findWordLexemesForToken`, `toWordCandidates`, `toHeadwordCandidates` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.resolver.ts:27` |
| `toTextType` | 3 | `toDeletableFields`, `mapRelation`, `mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:151` |
| `toTokenType` | 3 | `toDeletableFields`, `mapRelation`, `mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:178` |
| `loadInOrder` | 3 | `map(…)`, `map(…)`, `flatMap(…)` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:222` |
| `countPartitions` | 3 | `windowCondition`, `toRowKey`, `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:153` |
| `findCursorPositions` | 3 | `readCursorId`, `filter(…)`, `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:191` |
| `LiteratureRelationsService.findAncestorTexts` | 3 | `LiteratureRelationsService.map(…)`, `LiteratureRelationsService.map(…)`, `LiteratureRelationsService.toSorted(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:61` |
| `rootScopeClause` | 3 | `andClauses`, `sqlClause`, `orClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:106` |
| `parseLibraryArguments` | 3 | `badInput`, `normalizeSearch`, `normalizeSorts` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:109` |
| `toLibraryAuthorType` | 3 | `toAuthorType`, `map(…)`, `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:194` |
| `LibraryService.loadRecords` | 3 | `LibraryService.countChildren`, `LibraryService.map(…)`, `matchRangesOf` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:195` |
| `LibraryService.scopedTexts` | 3 | `rootScopeClause`, `textScopeClause`, `LibraryService.existsChild` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:313` |
| `LibraryService.listLibraryWorks` | 3 | `searchPatternsOf`, `LibraryService.countWorks`, `LibraryService.loadWorks` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:424` |
| `LibraryResolver.library` | 3 | `toLibraryPageType`, `LibraryService.listLibraryPage`, `parseLibraryArguments` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:34` |
| `LibraryResolver.libraryChildren` | 3 | `toLibraryTextsPageType`, `LibraryService.listLibraryChildren`, `parseLibraryChildrenArguments` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:46` |
| `LibraryResolver.libraryWorks` | 3 | `toLibraryTextsPageType`, `LibraryService.listLibraryWorks`, `parseLibraryArguments` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:67` |
| `toHeadwordCandidates` | 3 | `map(…)`, `map(…)`, `filter(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.utilities.ts:38` |
| `SearchService.paginateRankedLexemes` | 3 | `paginateQuery`, `SearchService.mapConnection(…)`, `mapConnection` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:213` |
| `SearchService.load` | 3 | `SearchService.createLexemeQuery`, `SearchService.map(…)`, `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:239` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/lexico/lexico-api/src/lexico-api.constants.ts:11` |
| `LexemesResolver.lexeme` | 2 | `LexemesService.findById`, `toLexemeType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:26` |
| `LexemesResolver.lexemes` | 2 | `LexemesService.findByIds`, `LexemesResolver.map(…)` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:41` |
| `toWordFormType` | 2 | `toDeletableFields`, `mapRelation` | `projects/lexico/lexico-api/src/modules/words/words.utilities.ts:36` |
| `toWordLexemeType` | 2 | `toDeletableFields`, `mapRelation` | `projects/lexico/lexico-api/src/modules/words/words.utilities.ts:44` |
| `toWordType` | 2 | `toDeletableFields`, `mapRelationConnection` | `projects/lexico/lexico-api/src/modules/words/words.utilities.ts:52` |
| `map(…)` | 2 | `createEdge`, `encodeCursor` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:72` |
| `readCursorId` | 2 | `fromCursorSafe`, `toCursor` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:92` |
| `toLineType` | 2 | `toDeletableFields`, `mapRelation` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:139` |
| `map(…)` | 2 | `map(…)`, `map(…)` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:238` |
| `LiteratureService.listLinesConnection` | 2 | `createEmptyConnection`, `paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:103` |
| `LiteratureService.searchAuthors` | 2 | `createEmptyConnection`, `paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:202` |
| `LiteratureService.searchLines` | 2 | `createEmptyConnection`, `paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:228` |
| `LiteratureService.searchTexts` | 2 | `createEmptyConnection`, `paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:285` |
| `LiteratureResolver.searchLiterature` | 2 | `LiteratureService.searchLiterature`, `mapConnection` | `projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:26` |
| `anonymous` | 2 | `toPaginationKey`, `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:38` |
| `map(…)` | 2 | `map(…)`, `createEmptyConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:58` |
| `assembleConnection` | 2 | `createConnection`, `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:123` |
| `map(…)` | 2 | `createEdge`, `toCursor` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:139` |
| `loadPartitionPages` | 2 | `windowCondition`, `pageCondition` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:226` |
| `LiteratureRelationsLoader.anonymous` | 2 | `LiteratureRelationsService.findAncestorTexts`, `LiteratureRelationsLoader.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:32` |
| `LiteratureRelationsLoader.anonymous` | 2 | `LiteratureRelationsService.findParentTexts`, `LiteratureRelationsLoader.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:57` |
| `LiteratureRelationsLoader.anonymous` | 2 | `LiteratureRelationsService.findSiblingTexts`, `LiteratureRelationsLoader.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:67` |
| `AuthorsResolver.author` | 2 | `LiteratureService.findAuthorByLookup`, `toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:47` |
| `AuthorsResolver.authors` | 2 | `mapConnection`, `LiteratureService.listAuthorsConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:68` |
| `AuthorsResolver.searchAuthors` | 2 | `mapConnection`, `LiteratureService.searchAuthors` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:99` |
| `hasTextFilters` | 2 | `hasValues`, `hasRange` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:57` |
| `matchTextClause` | 2 | `map(…)`, `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:78` |
| `textOrderSql` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:182` |
| `map(…)` | 2 | `sortColumnSql`, `orderDirection` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:186` |
| `overlapClauses` | 2 | `hasRange`, `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:254` |
| `parseLibraryChildrenArguments` | 2 | `badInput`, `normalizeSearch` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:129` |
| `toLibraryTextType` | 2 | `map(…)`, `toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:204` |
| `LibraryService.countWorks` | 2 | `LibraryService.scopedTexts`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:138` |
| `LinesResolver.lines` | 2 | `LiteratureService.listLinesConnection`, `mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:47` |
| `LinesResolver.searchLines` | 2 | `LiteratureService.searchLines`, `mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:63` |
| `TextsResolver.searchTexts` | 2 | `LiteratureService.searchTexts`, `mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:131` |
| `TextsResolver.text` | 2 | `LiteratureService.findTextByLookup`, `toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:146` |
| `TextsResolver.texts` | 2 | `LiteratureService.listTextsConnection`, `mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:165` |
| `TokensResolver.tokens` | 2 | `LiteratureService.listTokensForLineConnection`, `mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.resolver.ts:30` |
| `map(…)` | 2 | `describeForm`, `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.utilities.ts:64` |
| `readSearchCursor` | 2 | `fromCursorSafe`, `toCursor` | `projects/lexico/lexico-api/src/modules/search/search.utilities.ts:105` |
| `SearchService.map(…)` | 2 | `toLatinMatchSource`, `fuzzyScoreToDistance` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:155` |
| `SearchService.encode` | 2 | `toCursor`, `toRankedScore` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:224` |
| `SearchResolver.searchEnglish` | 2 | `mapConnection`, `SearchService.searchEnglish` | `projects/lexico/lexico-api/src/modules/search/search.resolver.ts:34` |
| `SearchResolver.searchLatin` | 2 | `mapConnection`, `SearchService.searchLatin` | `projects/lexico/lexico-api/src/modules/search/search.resolver.ts:50` |
| `WordsService.findByDataList` | 2 | `WordsService.map(…)`, `WordsService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:52` |
| `LexemeWordFormLoader.anonymous` | 2 | `WordsService.findWordFormsByLexemeIds`, `LexemeWordFormLoader.map(…)` | `projects/lexico/lexico-api/src/modules/words/modules/word-forms/lexeme-word-form.loader.ts:28` |
| `WordLinkLoader.anonymous` | 2 | `WordLinkLoader.loadWords`, `WordsService.findWordFormsByIds` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:28` |
| `WordLinkLoader.anonymous` | 2 | `WordLinkLoader.loadWords`, `WordsService.findWordLexemesByIds` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:36` |
| `WordLinkLoader.loadWords` | 2 | `WordLinkLoader.map(…)`, `WordLinkLoader.map(…)` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:48` |
| `WordsResolver.word` | 2 | `WordsService.findByData`, `toWordType` | `projects/lexico/lexico-api/src/modules/words/words.resolver.ts:26` |
| `WordsResolver.words` | 2 | `WordsService.findByDataList`, `WordsResolver.map(…)` | `projects/lexico/lexico-api/src/modules/words/words.resolver.ts:41` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/lexico/lexico-api/src/lexico-api.ts:17` |
| `toFormType` | 1 | `toNonFiniteFormType` | `projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.utilities.ts:29` |
| `toNonFiniteFormType` | 1 | `toVerbalNounFormType` | `projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.utilities.ts:59` |
| `toInflectionType` | 1 | `toInvariableInflectionType` | `projects/lexico/lexico-api/src/modules/lexemes/modules/inflections/inflections.utilities.ts:25` |
| `toPrincipalPartType` | 1 | `toDeletableFields` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.utilities.ts:50` |
| `toPronunciationType` | 1 | `toDeletableFields` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.utilities.ts:61` |
| `toTranslationType` | 1 | `toDeletableFields` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.utilities.ts:74` |
| `LexemesResolver.map(…)` | 1 | `toLexemeType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:49` |
| `toLexemeWordFormType` | 1 | `toFormType` | `projects/lexico/lexico-api/src/modules/words/words.utilities.ts:27` |
| `createEmptyConnection` | 1 | `createConnection` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:37` |
| `toAuthorType` | 1 | `toDeletableFields` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:126` |
| `decodeCursor` | 1 | `readCursorId` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:195` |
| `encodeCursor` | 1 | `toCursor` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:210` |
| `readPage` | 1 | `selectClaimedRow` | `projects/lexico/lexico-api/src/modules/literature/literature.utilities.ts:255` |
| `LiteratureService.listAuthorsConnection` | 1 | `paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:87` |
| `LiteratureService.listTextsConnection` | 1 | `paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:147` |
| `LiteratureService.listTokensForLineConnection` | 1 | `paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:180` |
| `createConnectionLoader` | 1 | `anonymous` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:31` |
| `toRequestKey` | 1 | `toPaginationKey` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:291` |
| `windowCondition` | 1 | `toRowKey` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.utilities.ts:306` |
| `LiteratureRelationsService.findParentTexts` | 1 | `LiteratureRelationsService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:105` |
| `LiteratureRelationsService.listChildTextsByParent` | 1 | `paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:165` |
| `LiteratureRelationsService.load` | 1 | `LiteratureRelationsService.selectTexts` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:172` |
| `LiteratureRelationsService.listLinesByText` | 1 | `paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:184` |
| `LiteratureRelationsService.listTextsByAuthor` | 1 | `paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:208` |
| `LiteratureRelationsService.load` | 1 | `LiteratureRelationsService.selectTexts` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:215` |
| `LiteratureRelationsService.listTokensByLine` | 1 | `paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:230` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listChildTextsByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:42` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listLinesByText` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:51` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listTextsByAuthor` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:79` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listTokensByLine` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:85` |
| `AuthorsResolver.resolveAuthorTexts` | 1 | `mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:82` |
| `andClauses` | 1 | `combine` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:24` |
| `matchAuthorClause` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:70` |
| `orClauses` | 1 | `combine` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:92` |
| `sortColumnSql` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:118` |
| `boundedClauses` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:209` |
| `combine` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:229` |
| `escapeLikePattern` | 1 | `replaceAll(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:42` |
| `findMatchRanges` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:47` |
| `matchRangesOf` | 1 | `flatMap(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:67` |
| `flatMap(…)` | 1 | `findMatchRanges` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:71` |
| `normalizeSorts` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:77` |
| `map(…)` | 1 | `find(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:84` |
| `searchPatternsOf` | 1 | `escapeLikePattern` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:148` |
| `toLibraryPageType` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:160` |
| `map(…)` | 1 | `toLibraryAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:162` |
| `toLibraryTextsPageType` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:169` |
| `map(…)` | 1 | `toLibraryTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:174` |
| `badInput` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:180` |
| `map(…)` | 1 | `toMatchType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:197` |
| `map(…)` | 1 | `toLibraryTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:199` |
| `map(…)` | 1 | `toMatchType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.utilities.ts:207` |
| `LibraryService.countChildren` | 1 | `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:126` |
| `LibraryService.existsChild` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:152` |
| `LibraryService.existsText` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:163` |
| `LibraryService.facetValues` | 1 | `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:177` |
| `LibraryService.listLibraryFacets` | 1 | `LibraryService.facetValues` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:365` |
| `LibraryService.map(…)` | 1 | `matchRangesOf` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:403` |
| `LibraryResolver.libraryFacets` | 1 | `LibraryService.listLibraryFacets` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:58` |
| `LinesResolver.tokensForLine` | 1 | `mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:82` |
| `TextsResolver.ancestors` | 1 | `TextsResolver.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:46` |
| `TextsResolver.map(…)` | 1 | `toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:51` |
| `TextsResolver.childTexts` | 1 | `mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:58` |
| `TextsResolver.linesForText` | 1 | `mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:74` |
| `TextsResolver.nextText` | 1 | `mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:90` |
| `TextsResolver.parentText` | 1 | `mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:101` |
| `TextsResolver.previousText` | 1 | `mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:117` |
| `WordCandidatesService.findWordFormsForToken` | 1 | `WordCandidatesService.findWordForToken` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:46` |
| `WordCandidatesService.findWordLexemesForToken` | 1 | `WordCandidatesService.findWordForToken` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:58` |
| `describeForm` | 1 | `describeVerbalForm` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.utilities.ts:21` |
| `map(…)` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.utilities.ts:45` |
| `toWordCandidates` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.utilities.ts:61` |
| `formatFormIdentifier` | 1 | `formatDeclinedForm` | `projects/lexico/lexico-api/src/modules/search/search.utilities.ts:69` |
| `toLexemeSearchResult` | 1 | `toLexemeType` | `projects/lexico/lexico-api/src/modules/search/search.utilities.ts:139` |
| `formatDeclinedForm` | 1 | `formatNonFiniteForm` | `projects/lexico/lexico-api/src/modules/search/search.utilities.ts:163` |
| `SearchService.map(…)` | 1 | `formatFormIdentifier` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:138` |
| `SearchService.flatMap(…)` | 1 | `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:152` |
| `SearchService.logSearch` | 1 | `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:195` |
| `SearchService.map(…)` | 1 | `toRankedScore` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:244` |
| `SearchService.rankFuzzyMatches` | 1 | `SearchService.distance` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:309` |
| `SearchService.paginateRankedLexemes(…)` | 1 | `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:427` |
| `SearchService.map(…)` | 1 | `toEnglishMatchSource` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:428` |
| `SearchService.paginateRankedLexemes(…)` | 1 | `SearchService.describeLatinMatches` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:464` |
| `WordsService.findFormsByData` | 1 | `WordsService.findByData` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:93` |
| `WordsService.findLexemeLinksByData` | 1 | `WordsService.findByData` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:101` |
| `LexemeWordFormResolver.wordForms` | 1 | `mapRelationConnection` | `projects/lexico/lexico-api/src/modules/words/modules/word-forms/lexeme-word-form.resolver.ts:39` |
| `WordFormResolver.word` | 1 | `toWordType` | `projects/lexico/lexico-api/src/modules/words/modules/word-forms/word-form.resolver.ts:29` |
| `WordLexemeResolver.word` | 1 | `toWordType` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexeme.resolver.ts:30` |
| `WordsResolver.map(…)` | 1 | `toWordType` | `projects/lexico/lexico-api/src/modules/words/words.resolver.ts:49` |
| `HealthResolver.health` | 1 | `HealthService.isHealthy` | `projects/lexico/lexico-api/src/modules/health/health.resolver.ts:22` |

</details>
<!-- callidescope:end -->
