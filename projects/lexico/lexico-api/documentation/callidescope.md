<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/lexico/lexico-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 625 |
| Files | 132 |
| Calls traced | 482 |
| Call stacks | 50 |
| Deepest stack | 14 |
| Stacks through recursion | 14 |
| Unfollowable calls | 8 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `LinesResolver.tokensForLine`** — depth ≥ 14 · decorated-method

```text
🚀 LinesResolver.tokensForLine(…): Promise<Connection<TokenType>> [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:90]
   ↳ Pages a line's tokens in index order, loading every line's tokens on a page together.
  └─> LinesResolver.mapConnection(…)(value: Token): TokenType [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:99]
    └─> LiteratureMappingService.toTokenType(token: Token): TokenType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:96]
       ↳ Maps a token, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Word): WordType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:111]
        └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:212]
           ↳ Maps a word, and each link it loaded, to its GraphQL type.
          └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:222]
            └─> WordsService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:201]
               ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
              └─> WordsService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:206]
                └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86]
                   ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
                  └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128]
                     ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
                    └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                       ↳ Maps a to-many relation to a Relay connection with offset cursors.
                      └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166]
                        └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71]
                           ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                          └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
                             ↳ Encodes structured data into an opaque Base64 cursor string.
```

**2. `TokensResolver.tokens`** — depth ≥ 14 · decorated-method

```text
🚀 TokensResolver.tokens(arguments_: TokensArguments): Promise<Connection<TokenType>> [projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.resolver.ts:34]
   ↳ Lists tokens for a line.
  └─> TokensResolver.mapConnection(…)(value: Token): TokenType [projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.resolver.ts:42]
    └─> LiteratureMappingService.toTokenType(token: Token): TokenType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:96]
       ↳ Maps a token, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Word): WordType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:111]
        └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:212]
           ↳ Maps a word, and each link it loaded, to its GraphQL type.
          └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:222]
            └─> WordsService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:201]
               ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
              └─> WordsService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:206]
                └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86]
                   ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
                  └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128]
                     ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
                    └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                       ↳ Maps a to-many relation to a Relay connection with offset cursors.
                      └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166]
                        └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71]
                           ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                          └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
                             ↳ Encodes structured data into an opaque Base64 cursor string.
```

**3. `WordsResolver.words`** — depth ≥ 12 · decorated-method

```text
🚀 WordsResolver.words(arguments_: WordsArguments): Promise<WordType[]> [projects/lexico/lexico-api/src/modules/words/words.resolver.ts:40]
   ↳ Retrieves multiple surface words by a batch of normalized input strings.
  └─> WordsResolver.map(…)(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.resolver.ts:48]
    └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:212]
       ↳ Maps a word, and each link it loaded, to its GraphQL type.
      └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:222]
        └─> WordsService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:201]
           ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
          └─> WordsService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:206]
            └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86]
               ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
              └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128]
                 ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
                └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                   ↳ Maps a to-many relation to a Relay connection with offset cursors.
                  └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166]
                    └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71]
                       ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                      └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
                         ↳ Encodes structured data into an opaque Base64 cursor string.
```

<details>
<summary>47 more call stacks</summary>

**4. `WordFormResolver.word`** — depth ≥ 11 · decorated-method

```text
🚀 WordFormResolver.word(wordForm: WordFormType): Promise<WordType> [projects/lexico/lexico-api/src/modules/words/modules/word-forms/word-form.resolver.ts:30]
   ↳ Resolves the word side of a word-form link, batched per request.
  └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:212]
     ↳ Maps a word, and each link it loaded, to its GraphQL type.
    └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:222]
      └─> WordsService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:201]
         ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
        └─> WordsService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:206]
          └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86]
             ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
            └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128]
               ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
              └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                 ↳ Maps a to-many relation to a Relay connection with offset cursors.
                └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166]
                  └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71]
                     ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                    └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
                       ↳ Encodes structured data into an opaque Base64 cursor string.
```

**5. `WordLexemeResolver.word`** — depth ≥ 11 · decorated-method

```text
🚀 WordLexemeResolver.word(wordLexeme: WordLexemeType): Promise<WordType> [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexeme.resolver.ts:31]
   ↳ Resolves the word side of a word-lexeme link, batched per request.
  └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:212]
     ↳ Maps a word, and each link it loaded, to its GraphQL type.
    └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:222]
      └─> WordsService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:201]
         ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
        └─> WordsService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:206]
          └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86]
             ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
            └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128]
               ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
              └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                 ↳ Maps a to-many relation to a Relay connection with offset cursors.
                └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166]
                  └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71]
                     ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                    └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
                       ↳ Encodes structured data into an opaque Base64 cursor string.
```

**6. `WordsResolver.word`** — depth ≥ 11 · decorated-method

```text
🚀 WordsResolver.word(arguments_: WordArguments): Promise<null | WordType> [projects/lexico/lexico-api/src/modules/words/words.resolver.ts:25]
   ↳ Retrieves a single surface word by normalized input string.
  └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:212]
     ↳ Maps a word, and each link it loaded, to its GraphQL type.
    └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:222]
      └─> WordsService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:201]
         ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
        └─> WordsService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:206]
          └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86]
             ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
            └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128]
               ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
              └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                 ↳ Maps a to-many relation to a Relay connection with offset cursors.
                └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166]
                  └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71]
                     ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                    └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
                       ↳ Encodes structured data into an opaque Base64 cursor string.
```

**7. `LibraryResolver.library`** — depth ≥ 11 · decorated-method

```text
🚀 LibraryResolver.library(arguments_: LibraryArguments): Promise<LibraryPageType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:31]
   ↳ Pages the library's author cards, filtered, sorted, and searched.
  └─> LibraryQueryService.toLibraryPageType(page: LibraryPageRecord): LibraryPageType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:219]
     ↳ Maps a library page to its GraphQL type.
    └─> LibraryQueryService.map(…)(author: LibraryAuthorRecord): LibraryAuthorType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:221]
      └─> LibraryQueryService.toLibraryAuthorType(record: LibraryAuthorRecord): LibraryAuthorType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:68]
         ↳ Maps an author card to its GraphQL type.
        └─> LibraryQueryService.map(…)(text: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:73]
          └─> LibraryQueryService.toLibraryTextType(record: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:78]
             ↳ Maps a Text on an author card to its GraphQL type.
            └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
               ↳ Maps a text, and each relation it loaded, to its GraphQL type.
              └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
                └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
                  └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
                     ↳ Maps an author to its GraphQL type.
                    └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
                       ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**8. `LiteratureResolver.searchLiterature`** — depth ≥ 9 · decorated-method

```text
🚀 LiteratureResolver.searchLiterature(arguments_: SearchLiteratureArguments): Promise<LiteratureSearchResult> [projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:30]
   ↳ Searches authors, texts, and lines together.
  └─> LiteratureResolver.mapConnection(…)(value: Line): LineType [projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:43]
    └─> LiteratureMappingService.toLineType(line: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:48]
       ↳ Maps a line, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:57]
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**9. `LibraryResolver.libraryChildren`** — depth ≥ 9 · decorated-method

```text
🚀 LibraryResolver.libraryChildren(arguments_: LibraryChildrenArguments): Promise<LibraryTextsPageType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:43]
   ↳ Pages the Texts under a Text, numbered titles in numeric order.
  └─> LibraryQueryService.toLibraryTextsPageType(page: LibraryTextsPageRecord): LibraryTextsPageType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:228]
     ↳ Maps a page of Texts to its GraphQL type.
    └─> LibraryQueryService.map(…)(text: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:233]
      └─> LibraryQueryService.toLibraryTextType(record: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:78]
         ↳ Maps a Text on an author card to its GraphQL type.
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**10. `LibraryResolver.libraryWorks`** — depth ≥ 9 · decorated-method

```text
🚀 LibraryResolver.libraryWorks(arguments_: LibraryWorksArguments): Promise<LibraryTextsPageType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:64]
   ↳ Pages one author's top-level works in scope, as its card lists them.
  └─> LibraryQueryService.toLibraryTextsPageType(page: LibraryTextsPageRecord): LibraryTextsPageType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:228]
     ↳ Maps a page of Texts to its GraphQL type.
    └─> LibraryQueryService.map(…)(text: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:233]
      └─> LibraryQueryService.toLibraryTextType(record: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:78]
         ↳ Maps a Text on an author card to its GraphQL type.
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**11. `LinesResolver.lines`** — depth ≥ 9 · decorated-method

```text
🚀 LinesResolver.lines(arguments_: LinesArguments): Promise<Connection<LineType>> [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:51]
   ↳ Lists lines with optional range bounds.
  └─> LinesResolver.mapConnection(…)(value: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:63]
    └─> LiteratureMappingService.toLineType(line: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:48]
       ↳ Maps a line, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:57]
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**12. `LinesResolver.searchLines`** — depth ≥ 9 · decorated-method

```text
🚀 LinesResolver.searchLines(arguments_: SearchLinesArguments): Promise<Connection<LineType>> [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:69]
   ↳ Searches lines by content.
  └─> LinesResolver.mapConnection(…)(value: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:78]
    └─> LiteratureMappingService.toLineType(line: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:48]
       ↳ Maps a line, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:57]
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**13. `TextsResolver.linesForText`** — depth ≥ 9 · decorated-method

```text
🚀 TextsResolver.linesForText(text: TextType, arguments_: PaginationArguments): Promise<Connection<LineType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:82]
   ↳ Pages a text's lines in index order, loading every text's lines in a response together.
  └─> TextsResolver.mapConnection(…)(value: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:91]
    └─> LiteratureMappingService.toLineType(line: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:48]
       ↳ Maps a line, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:57]
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**14. `SearchResolver.searchEnglish`** — depth ≥ 9 · decorated-method

```text
🚀 SearchResolver.searchEnglish(arguments_: SearchEnglishArguments): Promise<Connection<LexemeSearchResult>> [projects/lexico/lexico-api/src/modules/search/search.resolver.ts:38]
   ↳ Searches English definitions and translations using full-text and substring matching.
  └─> SearchResolver.mapConnection(…)(value: LexemeSearchMatch): LexemeSearchResult [projects/lexico/lexico-api/src/modules/search/search.resolver.ts:47]
    └─> SearchMatchingService.toLexemeSearchResult(match: LexemeSearchMatch): LexemeSearchResult [projects/lexico/lexico-api/src/modules/search/modules/matching/search-matching.service.ts:194]
       ↳ Maps a search match, and the lexeme it matched, to the result the API returns.
      └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86]
         ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
        └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128]
           ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
          └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
             ↳ Maps a to-many relation to a Relay connection with offset cursors.
            └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166]
              └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71]
                 ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
                   ↳ Encodes structured data into an opaque Base64 cursor string.
```

**15. `SearchResolver.searchLatin`** — depth ≥ 9 · decorated-method

```text
🚀 SearchResolver.searchLatin(arguments_: SearchLatinArguments): Promise<Connection<LexemeSearchResult>> [projects/lexico/lexico-api/src/modules/search/search.resolver.ts:54]
   ↳ Searches Latin lemmas and inflected forms with enclitic parsing and fuzzy matching.
  └─> SearchResolver.mapConnection(…)(value: LexemeSearchMatch): LexemeSearchResult [projects/lexico/lexico-api/src/modules/search/search.resolver.ts:64]
    └─> SearchMatchingService.toLexemeSearchResult(match: LexemeSearchMatch): LexemeSearchResult [projects/lexico/lexico-api/src/modules/search/modules/matching/search-matching.service.ts:194]
       ↳ Maps a search match, and the lexeme it matched, to the result the API returns.
      └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86]
         ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
        └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128]
           ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
          └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
             ↳ Maps a to-many relation to a Relay connection with offset cursors.
            └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166]
              └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71]
                 ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
                   ↳ Encodes structured data into an opaque Base64 cursor string.
```

**16. `LexemesResolver.lexemes`** — depth ≥ 8 · decorated-method

```text
🚀 LexemesResolver.lexemes(arguments_: LexemesArguments): Promise<LexemeType[]> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:40]
   ↳ Retrieves multiple dictionary lexemes by ID.
  └─> LexemesResolver.map(…)(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:48]
    └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86]
       ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
      └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128]
         ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
        └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
           ↳ Maps a to-many relation to a Relay connection with offset cursors.
          └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166]
            └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71]
               ↳ Encodes an offset as an opaque cursor, clamping it at zero.
              └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
                 ↳ Encodes structured data into an opaque Base64 cursor string.
```

**17. `LiteratureRelationsLoader.constructor`** — depth ≥ 8 · orphan-root

```text
🚀 LiteratureRelationsLoader.constructor(…): LiteratureRelationsLoader [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:22]
  └─> LiteratureRelationsLoader.createConnectionLoader(…)(…): Promise<Map<string, Connection<Text>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:29]
    └─> LiteratureRelationsService.listChildTextsByParent(…): Promise<Map<string, Connection<Text>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:167]
       ↳ Pages the child texts of many parent texts at once, in title order.
      └─> LiteratureRelationsPagingService.paginateQueryByParent(…): Promise<Map<string, Connection<Entity>>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:322]
         ↳ Pages each parent's children exactly as `paginateQuery` pages that parent alone, in a fixed number of statements…
        └─> LiteratureRelationsPagingService.findCursorPositions(…): Promise<PartitionBounds> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:117]
           ↳ Resolves `after` and `before` cursors to the rows they name, in one statement; null when absent, malformed, or unknown.
          └─> LiteraturePaginationService.readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:237]
             ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
            └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:88]
               ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
              └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:76]
                 ↳ Decodes an opaque Base64 cursor string into structured data.
```

**18. `LexemesResolver.lexeme`** — depth ≥ 7 · decorated-method

```text
🚀 LexemesResolver.lexeme(arguments_: LexemeArguments): Promise<LexemeType | null> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:25]
   ↳ Retrieves a single dictionary lexeme by ID.
  └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86]
     ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
    └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:128]
       ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
      └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
         ↳ Maps a to-many relation to a Relay connection with offset cursors.
        └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:166]
          └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:71]
             ↳ Encodes an offset as an opaque cursor, clamping it at zero.
            └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
               ↳ Encodes structured data into an opaque Base64 cursor string.
```

**19. `AuthorsResolver.authors`** — depth ≥ 7 · decorated-method

```text
🚀 AuthorsResolver.authors(arguments_: PaginationArguments): Promise<Connection<AuthorType>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:72]
   ↳ Lists authors with Relay pagination.
  └─> LiteratureService.listAuthorsConnection(pagination?: PaginationArguments): Promise<Connection<Author>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:89]
     ↳ Lists authors by name using Relay pagination.
    └─> LiteraturePaginationService.paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:192]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> LiteraturePaginationService.decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:38]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> LiteraturePaginationService.readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:237]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:88]
             ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
            └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:76]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**20. `AuthorsResolver.resolveAuthorTexts`** — depth ≥ 7 · decorated-method

```text
🚀 AuthorsResolver.resolveAuthorTexts(…): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:86]
   ↳ Pages an author's texts in title order. The texts of every author in a response are loaded together.
  └─> AuthorsResolver.mapConnection(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:95]
    └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
        └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
          └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
             ↳ Maps an author to its GraphQL type.
            └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
               ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**21. `AuthorsResolver.searchAuthors`** — depth ≥ 7 · decorated-method

```text
🚀 AuthorsResolver.searchAuthors(arguments_: SearchAuthorsArguments): Promise<Connection<AuthorType>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:105]
   ↳ Searches authors by name or slug.
  └─> LiteratureService.searchAuthors(query: string, pagination?: PaginationArguments): Promise<Connection<Author>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:204]
     ↳ Searches authors by name or slug with a simple substring filter.
    └─> LiteraturePaginationService.paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:192]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> LiteraturePaginationService.decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:38]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> LiteraturePaginationService.readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:237]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:88]
             ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
            └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:76]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**22. `TextsResolver.ancestors`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.ancestors(text: TextType): Promise<TextType[]> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:50]
   ↳ Resolves a text's ancestors, root first: empty for a top-level text.
  └─> TextsResolver.map(…)(ancestor: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:55]
    └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
        └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
          └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
             ↳ Maps an author to its GraphQL type.
            └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
               ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**23. `TextsResolver.childTexts`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.childTexts(text: TextType, arguments_: PaginationArguments): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:64]
   ↳ Pages the child texts under the current text, ordered like the `texts` query.
  └─> TextsResolver.mapConnection(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:74]
    └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
        └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
          └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
             ↳ Maps an author to its GraphQL type.
            └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
               ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**24. `TextsResolver.nextText`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.nextText(text: TextType): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:100]
   ↳ Resolves a text's next sibling under the same parent, null at the last sibling and for a top-level text.
  └─> TextsResolver.mapNullableRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:106]
    └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
        └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
          └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
             ↳ Maps an author to its GraphQL type.
            └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
               ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**25. `TextsResolver.parentText`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.parentText(text: TextType): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:115]
   ↳ Resolves a nested text's parent: a joined parent, even null, is used as is; otherwise it is loaded with the response's…
  └─> TextsResolver.mapNullableRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:125]
    └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
        └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
          └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
             ↳ Maps an author to its GraphQL type.
            └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
               ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**26. `TextsResolver.previousText`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.previousText(text: TextType): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:135]
   ↳ Resolves a text's previous sibling under the same parent, null at the first sibling and for a top-level text.
  └─> TextsResolver.mapNullableRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:142]
    └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
        └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
          └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
             ↳ Maps an author to its GraphQL type.
            └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
               ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**27. `TextsResolver.searchTexts`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.searchTexts(arguments_: SearchTextsArguments): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:153]
   ↳ Searches texts by title or slug.
  └─> LiteratureService.searchTexts(…): Promise<Connection<Text>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:287]
     ↳ Searches texts by title or slug with optional author filter.
    └─> LiteraturePaginationService.paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:192]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> LiteraturePaginationService.decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:38]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> LiteraturePaginationService.readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:237]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:88]
             ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
            └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:76]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**28. `TextsResolver.texts`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.texts(arguments_: TextsArguments): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:189]
   ↳ Lists texts with optional author and parent filters.
  └─> LiteratureService.listTextsConnection(…): Promise<Connection<Text>> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:149]
     ↳ Lists texts using Relay pagination with the same author and parent text filters.
    └─> LiteraturePaginationService.paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:192]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> LiteraturePaginationService.decodeCursor(…): CursorClaim | null [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:38]
         ↳ Reads the row a cursor claims to name, or null when the cursor is absent or not one the connection hands out.
        └─> LiteraturePaginationService.readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:237]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:88]
             ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
            └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:76]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**29. `LexemeWordFormResolver.wordForms`** — depth ≥ 6 · decorated-method

```text
🚀 LexemeWordFormResolver.wordForms(lexeme: LexemeType): Promise<Connection<LexemeWordFormType>> [projects/lexico/lexico-api/src/modules/words/modules/word-forms/lexeme-word-form.resolver.ts:42]
   ↳ Resolves every written word that surfaces as one of this lexeme's forms, batched into one query per request however…
  └─> LexemeWordFormResolver.mapRelationConnection(…)(value: WordForm): LexemeWordFormType [projects/lexico/lexico-api/src/modules/words/modules/word-forms/lexeme-word-form.resolver.ts:55]
    └─> WordsService.toLexemeWordFormType(wordForm: WordForm): LexemeWordFormType [projects/lexico/lexico-api/src/modules/words/words.service.ts:182]
       ↳ Maps a word-form link, with its form and word joined, to the type a lexeme exposes it as.
      └─> FormsService.toFormType(form: Form): FormType [projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.service.ts:84]
         ↳ Maps a form entity to the GraphQL type of its own kind, the class the `Form` interface resolves a returned form by.
        └─> FormsService.toNonFiniteFormType(form: Form): FormType [projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.service.ts:35]
           ↳ Maps the verbal-noun, participle, infinitive, and adverb forms.
          └─> FormsService.toVerbalNounFormType(form: Form): FormType [projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.service.ts:54]
             ↳ Maps the gerund, supine, and adverb forms, the last of the kinds.
```

**30. `TextsResolver.text`** — depth ≥ 6 · decorated-method

```text
🚀 TextsResolver.text(arguments_: TextArguments): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:170]
   ↳ Finds a text by ID or slug.
  └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64]
     ↳ Maps a text, and each relation it loaded, to its GraphQL type.
    └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80]
      └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67]
        └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
           ↳ Maps an author to its GraphQL type.
          └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
             ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**31. `WordCandidatesResolver.wordCandidates`** — depth 6 · decorated-method

```text
🚀 WordCandidatesResolver.wordCandidates(arguments_: WordCandidatesArguments): Promise<WordCandidateType[]> [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.resolver.ts:23]
   ↳ Lists every reading of a token's word, forms first and then headwords, or none when it has no word.
  └─> WordCandidatesService.findCandidatesForToken(tokenId: string): Promise<WordCandidateType[]> [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:94]
     ↳ Lists every reading of a token's word, forms first and then headwords, or none when it has no word.
    └─> WordCandidatesService.toWordCandidates(wordForms: readonly WordForm[]): WordCandidateType[] [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:156]
       ↳ Maps the word-form links of one word to candidates, one per link, each with its lexeme's headword, part of speech, and…
      └─> WordCandidatesService.map(…)(…): WordCandidateType & { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: PartOfSpeech; translations: string[]; } [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:157]
        └─> WordCandidatesService.describeForm(form: Form): string [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:49]
           ↳ Describes a form the way a grammar book words it, such as "ablative singular" or "present indicative active third…
          └─> WordCandidatesService.describeVerbalForm(form: Form): string [projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:63]
             ↳ Describes the non-finite verb forms, gerunds, supines, and adverbs.
```

**32. `LibraryResolver.libraryFacets`** — depth 4 · decorated-method

```text
🚀 LibraryResolver.libraryFacets(): Promise<LibraryFacetsType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:55]
   ↳ The distinct provinces, inscription types, and materials in the data.
  └─> LibraryService.listLibraryFacets(): Promise<LibraryFacetsRecord> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:364]
     ↳ The values present in the data for the province, type, and material filters.
    └─> LibraryService.facetValues(…): Promise<LibraryFacetValueRecord[]> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:176]
       ↳ The distinct non-null values of one indexed Text column with their counts, sorted by value.
      └─> LibraryService.map(…)(row: { count: string; value: string; }): { count: number; value: string; } [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:187]
```

**33. `SearchService.decode`** — depth ≥ 4 · orphan-root

```text
🚀 SearchService.decode(value: string): CursorClaim | null [projects/lexico/lexico-api/src/modules/search/search.service.ts:222]
  └─> SearchMatchingService.readSearchCursor(cursor: string): CursorClaim | null [projects/lexico/lexico-api/src/modules/search/modules/matching/search-matching.service.ts:156]
     ↳ Reads the lexeme and score a search cursor claims, keyed by negated score. Null for anything not canonical.
    └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:88]
       ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
      └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:76]
         ↳ Decodes an opaque Base64 cursor string into structured data.
```

**34. `AuthorsResolver.author`** — depth 3 · decorated-method

```text
🚀 AuthorsResolver.author(arguments_: AuthorArguments): Promise<AuthorType | null> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:51]
   ↳ Finds an author by ID or slug.
  └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35]
     ↳ Maps an author to its GraphQL type.
    └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:189]
       ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**35. `WordLinkLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 WordLinkLoader.anonymous(wordFormIds: readonly string[]): Promise<(Error | Word)[]> [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:28]
  └─> WordLinkLoader.loadWords(…): (Error | Word)[] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:48]
     ↳ Orders a batch's words by requested link ID, with an error for any link that no longer resolves.
    └─> WordLinkLoader.map(…)(link: { readonly id: string; readonly word: Word; }): [string, Word] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:52]
```

**36. `WordLinkLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 WordLinkLoader.anonymous(wordLexemeIds: readonly string[]): Promise<(Error | Word)[]> [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:36]
  └─> WordLinkLoader.loadWords(…): (Error | Word)[] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:48]
     ↳ Orders a batch's words by requested link ID, with an error for any link that no longer resolves.
    └─> WordLinkLoader.map(…)(link: { readonly id: string; readonly word: Word; }): [string, Word] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:52]
```

**37. `LiteratureRelationsPagingService.cacheKeyFn`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsPagingService.cacheKeyFn(request: ConnectionRequest): string [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:313]
  └─> LiteratureRelationsPagingService.toRequestKey(request: ConnectionRequest): string [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:217]
     ↳ Keys one parent's page request, which the loader caches its answer under.
    └─> LiteratureRelationsPagingService.toPaginationKey(pagination: PaginationArguments): string [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:207]
       ↳ Keys one page's arguments, so requests asking the same page share a batch.
```

**38. `LiteratureRelationsLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsLoader.anonymous(textIds: readonly string[]): Promise<Text[][]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:58]
  └─> LiteratureRelationsService.findAncestorTexts(textIds: readonly string[]): Promise<Map<string, Text[]>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:63]
     ↳ Finds each text's ancestors, root first, with authors, in two statements; a parent cycle stops the chain.
    └─> LiteratureRelationsService.map(…)(link: AncestorLink): string [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:86]
```

**39. `LiteratureRelationsLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsLoader.anonymous(textIds: readonly string[]): Promise<(Text | null)[]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:82]
  └─> LiteratureRelationsService.findParentTexts(textIds: readonly string[]): Promise<Map<string, null | Text>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:107]
     ↳ Finds each text's parent text, with that parent's author, in one statement: null for a top-level text, and absent for…
    └─> LiteratureRelationsService.map(…)(text: Text): [string, Text | null] [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:118]
```

**40. `LiteratureRelationsLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsLoader.anonymous(textIds: readonly string[]): Promise<TextSiblings[]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:92]
  └─> LiteratureRelationsService.findSiblingTexts(textIds: readonly string[]): Promise<Map<string, TextSiblings>> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:122]
     ↳ Finds each text's previous and next sibling in two statements; null at either end and for top-level texts.
    └─> LiteratureRelationsService.flatMap(…)(this: undefined, neighbor: SiblingNeighbors): (string | null)[] [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:144]
```

**41. `SearchService.load`** — depth ≥ 3 · orphan-root

```text
🚀 SearchService.load(…): Promise<{ id: string; distance: null | number; enclitic: null | string; identifiers: string[]; lexeme: Lexeme; score: number; source: SearchMatchSource; }[]> [projects/lexico/lexico-api/src/modules/search/search.service.ts:238]
  └─> SearchService.map(…)(lexeme: Lexeme): { lexeme: Lexeme; score: number; } [projects/lexico/lexico-api/src/modules/search/search.service.ts:243]
    └─> SearchMatchingService.toRankedScore(key: unknown): number [projects/lexico/lexico-api/src/modules/search/modules/matching/search-matching.service.ts:209]
       ↳ Reads a ranked row's score back from the sort key it pages by, which is the score negated so the best score sorts first.
```

**42. `HealthResolver.health`** — depth 2 · decorated-method

```text
🚀 HealthResolver.health(): boolean [projects/lexico/lexico-api/src/modules/health/health.resolver.ts:22]
   ↳ Health check query.
  └─> HealthService.isHealthy(): boolean [projects/lexico/lexico-api/src/modules/health/health.service.ts:23]
     ↳ Returns true if the service is operational.
```

**43. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/lexico/lexico-api/src/lexico-api.constants.ts:15]
  └─> filter(…)(origin: string): boolean [projects/lexico/lexico-api/src/lexico-api.constants.ts:19]
```

**44. `WordsService.findFormsByData`** — depth 2 · orphan-root

```text
🚀 WordsService.findFormsByData(data: string): Promise<WordForm[]> [projects/lexico/lexico-api/src/modules/words/words.service.ts:112]
   ↳ Returns every morphological form linked to the given word surface.
  └─> WordsService.findByData(data: string): Promise<null | Word> [projects/lexico/lexico-api/src/modules/words/words.service.ts:60]
     ↳ Returns a single surface word and all of its morphological and lexical links.
```

**45. `WordsService.findLexemeLinksByData`** — depth 2 · orphan-root

```text
🚀 WordsService.findLexemeLinksByData(data: string): Promise<WordLexeme[]> [projects/lexico/lexico-api/src/modules/words/words.service.ts:120]
   ↳ Returns the word-lexeme junction rows for the given surface word.
  └─> WordsService.findByData(data: string): Promise<null | Word> [projects/lexico/lexico-api/src/modules/words/words.service.ts:60]
     ↳ Returns a single surface word and all of its morphological and lexical links.
```

**46. `LexemeWordFormLoader.anonymous`** — depth 2 · orphan-root

```text
🚀 LexemeWordFormLoader.anonymous(lexemeIds: readonly string[]): Promise<WordForm[][]> [projects/lexico/lexico-api/src/modules/words/modules/word-forms/lexeme-word-form.loader.ts:28]
  └─> WordsService.findWordFormsByLexemeIds(lexemeIds: readonly string[]): Promise<WordForm[]> [projects/lexico/lexico-api/src/modules/words/words.service.ts:149]
     ↳ Finds the word-form links of the given lexemes in one query, skipping soft-deleted words and forms.
```

**47. `LiteratureRelationsService.load`** — depth 2 · orphan-root

```text
🚀 LiteratureRelationsService.load(): SelectQueryBuilder<Text> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:174]
  └─> LiteratureRelationsService.selectTexts(): ReturnType<Repository<Text>["createQueryBuilder"]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:52]
     ↳ Selects texts with their author and parent's author joined in, avoiding per-row lookups.
```

**48. `LiteratureRelationsService.load`** — depth 2 · orphan-root

```text
🚀 LiteratureRelationsService.load(): SelectQueryBuilder<Text> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:217]
  └─> LiteratureRelationsService.selectTexts(): ReturnType<Repository<Text>["createQueryBuilder"]> [projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:52]
     ↳ Selects texts with their author and parent's author joined in, avoiding per-row lookups.
```

**49. `SearchService.encode`** — depth 2 · orphan-root

```text
🚀 SearchService.encode(position: CursorPosition): string [projects/lexico/lexico-api/src/modules/search/search.service.ts:223]
  └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:184]
     ↳ Encodes structured data into an opaque Base64 cursor string.
```

**50. `bootstrap`** — depth 2 · orphan-root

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
| `SearchService.describeLatinMatches` | 11 | `SearchService.map(…)`, `SearchService.filter(…)`, `SearchService.filter(…)`, `SearchService.map(…)`, `SearchService.filter(…)`, `SearchService.forEach(…)`, `SearchService.map(…)`, `SearchService.filter(…)`, `SearchService.flatMap(…)`, `SearchService.filter(…)`, `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:98` |
| `LexemesService.toLexemeType` | 9 | `GraphqlServerService.toDeletableFields`, `LexemesService.mapRelationConnection(…)`, `GraphqlServerService.mapRelationConnection`, `LexemesService.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation`, `LexemesService.mapRelationConnection(…)`, `LexemesService.mapNullableRelationConnection(…)`, `GraphqlServerService.mapNullableRelationConnection`, `LexemesService.mapNullableRelationConnection(…)` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:86` |
| `LiteraturePaginationService.paginateQuery` | 8 | `LiteraturePaginationService.readCount`, `LiteraturePaginationService.readPage`, `LiteraturePaginationService.decodeCursor`, `LiteraturePaginationService.slicePage`, `LiteraturePaginationService.loadInOrder`, `LiteraturePaginationService.map(…)`, `GraphqlServerService.createConnection`, `LiteraturePaginationService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:192` |

<details>
<summary>219 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LibraryService.authorScope` | 8 | `authorFilterClause`, `orClauses`, `matchAuthorClause`, `LibraryService.existsText`, `matchTextClause`, `hasTextFilters`, `textScopeClause`, `andClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:103` |
| `LibraryService.listLibraryPage` | 8 | `LibraryQueryService.searchPatternsOf`, `LibraryService.authorScope`, `LibraryService.authorQuery`, `LibraryService.orderedAuthors`, `LibraryService.map(…)`, `LibraryService.countWorks`, `LibraryService.loadWorks`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:374` |
| `LiteratureMappingService.toTokenType` | 7 | `GraphqlServerService.toDeletableFields`, `LiteratureMappingService.mapRelation(…)`, `GraphqlServerService.mapRelation`, `LiteratureMappingService.mapRelation(…)`, `LiteratureMappingService.mapRelation(…)`, `LiteratureMappingService.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:96` |
| `SearchService.searchLatin` | 7 | `MacronsService.removeMacrons`, `LiteraturePaginationService.createEmptyConnection`, `SearchMatchingService.decomposeEnclitic`, `SearchService.paginateRankedLexemes(…)`, `SearchService.paginateRankedLexemes`, `SearchService.rankLatinMatches`, `SearchService.logSearch` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:443` |
| `SearchService.rankLatinMatches` | 6 | `SearchService.lemmaOrWordMatches`, `SearchService.translatedCondition`, `SearchService.rankLemmaPattern`, `SearchMatchingService.maximumFuzzyDistance`, `SearchService.rankFuzzyMatches`, `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:332` |
| `LiteratureMappingService.toTextType` | 5 | `GraphqlServerService.toDeletableFields`, `LiteratureMappingService.mapRelation(…)`, `GraphqlServerService.mapRelation`, `LiteratureMappingService.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:64` |
| `LiteratureResolver.searchLiterature` | 5 | `LiteratureService.searchLiterature`, `LiteratureResolver.mapConnection(…)`, `GraphqlServerService.mapConnection`, `LiteratureResolver.mapConnection(…)`, `LiteratureResolver.mapConnection(…)` | `projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:30` |
| `LiteratureRelationsPagingService.paginateQueryByParent` | 5 | `LiteraturePaginationService.readCount`, `LiteratureRelationsPagingService.findCursorPositions`, `LiteratureRelationsPagingService.countPartitions`, `LiteratureRelationsPagingService.loadPartitionPages`, `LiteratureRelationsPagingService.assembleConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:322` |
| `LiteratureRelationsLoader.constructor` | 5 | `LiteratureRelationsLoader.createConnectionLoader(…)`, `LiteratureRelationsPagingService.createConnectionLoader`, `LiteratureRelationsLoader.createConnectionLoader(…)`, `LiteratureRelationsLoader.createConnectionLoader(…)`, `LiteratureRelationsLoader.createConnectionLoader(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:22` |
| `textFilterClause` | 5 | `hasValues`, `sqlClause`, `overlapClauses`, `boundedClauses`, `andClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:142` |
| `textScopeClause` | 5 | `orClauses`, `matchAuthorClause`, `matchTextClause`, `andClauses`, `textFilterClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:193` |
| `LibraryService.loadWorks` | 5 | `LibraryQueryService.searchPatternsOf`, `LibraryService.scopedTexts`, `textOrderSql`, `LibraryService.loadRecords`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:237` |
| `SearchService.searchEnglish` | 5 | `LiteraturePaginationService.createEmptyConnection`, `SearchService.paginateRankedLexemes(…)`, `SearchService.paginateRankedLexemes`, `SearchService.rankEnglishMatches`, `SearchService.logSearch` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:413` |
| `WordsService.toWordType` | 4 | `GraphqlServerService.toDeletableFields`, `WordsService.mapRelationConnection(…)`, `GraphqlServerService.mapRelationConnection`, `WordsService.mapRelationConnection(…)` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:212` |
| `LiteratureService.searchLiterature` | 4 | `LiteraturePaginationService.createEmptyConnection`, `LiteratureService.searchAuthors`, `LiteratureService.searchTexts`, `LiteratureService.searchLines` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:261` |
| `LiteratureMappingService.toLineType` | 4 | `GraphqlServerService.toDeletableFields`, `LiteratureMappingService.mapRelation(…)`, `GraphqlServerService.mapRelation`, `LiteratureMappingService.mapRelation(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:48` |
| `LiteratureRelationsService.findSiblingTexts` | 4 | `LiteratureRelationsService.flatMap(…)`, `LiteratureRelationsService.filter(…)`, `LiteratureRelationsService.map(…)`, `LiteratureRelationsService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:122` |
| `authorFilterClause` | 4 | `hasValues`, `sqlClause`, `overlapClauses`, `andClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:34` |
| `LibraryService.authorOrderKey` | 4 | `sqlClause`, `sortColumnSql`, `textScopeClause`, `firstTextAggregate` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:72` |
| `LibraryService.orderedAuthors` | 4 | `LibraryService.authorQuery`, `LibraryService.authorOrderKey`, `orderDirection`, `LibraryService.some(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:280` |
| `LibraryService.listLibraryChildren` | 4 | `LibraryQueryService.searchPatternsOf`, `LibraryService.base`, `LibraryService.loadRecords`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:331` |
| `WordCandidatesService.findCandidatesForToken` | 4 | `WordCandidatesService.findWordFormsForToken`, `WordCandidatesService.findWordLexemesForToken`, `WordCandidatesService.toWordCandidates`, `WordCandidatesService.toHeadwordCandidates` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:94` |
| `WordsService.toWordFormType` | 3 | `GraphqlServerService.toDeletableFields`, `WordsService.mapRelation(…)`, `GraphqlServerService.mapRelation` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:191` |
| `WordsService.toWordLexemeType` | 3 | `GraphqlServerService.toDeletableFields`, `WordsService.mapRelation(…)`, `GraphqlServerService.mapRelation` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:201` |
| `LiteraturePaginationService.loadInOrder` | 3 | `LiteraturePaginationService.map(…)`, `LiteraturePaginationService.map(…)`, `LiteraturePaginationService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:65` |
| `LiteratureRelationsPagingService.countPartitions` | 3 | `LiteratureRelationsPagingService.windowCondition`, `LiteratureRelationsPagingService.toRowKey`, `LiteratureRelationsPagingService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:79` |
| `LiteratureRelationsPagingService.findCursorPositions` | 3 | `LiteraturePaginationService.readCursorId`, `LiteratureRelationsPagingService.filter(…)`, `LiteratureRelationsPagingService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:117` |
| `LiteratureRelationsService.findAncestorTexts` | 3 | `LiteratureRelationsService.map(…)`, `LiteratureRelationsService.map(…)`, `LiteratureRelationsService.toSorted(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:63` |
| `AuthorsResolver.authors` | 3 | `AuthorsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection`, `LiteratureService.listAuthorsConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:72` |
| `AuthorsResolver.searchAuthors` | 3 | `AuthorsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection`, `LiteratureService.searchAuthors` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:105` |
| `LibraryQueryService.toLibraryAuthorType` | 3 | `LiteratureMappingService.toAuthorType`, `LibraryQueryService.map(…)`, `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:68` |
| `LibraryQueryService.parseLibraryArguments` | 3 | `LibraryQueryService.badInput`, `LibraryQueryService.normalizeSearch`, `LibraryQueryService.normalizeSorts` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:168` |
| `rootScopeClause` | 3 | `andClauses`, `sqlClause`, `orClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:106` |
| `LibraryService.loadRecords` | 3 | `LibraryService.countChildren`, `LibraryService.map(…)`, `LibraryQueryService.matchRangesOf` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:194` |
| `LibraryService.scopedTexts` | 3 | `rootScopeClause`, `textScopeClause`, `LibraryService.existsChild` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:312` |
| `LibraryService.listLibraryWorks` | 3 | `LibraryQueryService.searchPatternsOf`, `LibraryService.countWorks`, `LibraryService.loadWorks` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:423` |
| `LibraryResolver.library` | 3 | `LibraryQueryService.toLibraryPageType`, `LibraryService.listLibraryPage`, `LibraryQueryService.parseLibraryArguments` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:31` |
| `LibraryResolver.libraryChildren` | 3 | `LibraryQueryService.toLibraryTextsPageType`, `LibraryService.listLibraryChildren`, `LibraryQueryService.parseLibraryChildrenArguments` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:43` |
| `LibraryResolver.libraryWorks` | 3 | `LibraryQueryService.toLibraryTextsPageType`, `LibraryService.listLibraryWorks`, `LibraryQueryService.parseLibraryArguments` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:64` |
| `LinesResolver.lines` | 3 | `LiteratureService.listLinesConnection`, `LinesResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:51` |
| `LinesResolver.searchLines` | 3 | `LiteratureService.searchLines`, `LinesResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:69` |
| `TextsResolver.searchTexts` | 3 | `LiteratureService.searchTexts`, `TextsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:153` |
| `TextsResolver.texts` | 3 | `LiteratureService.listTextsConnection`, `TextsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:189` |
| `TokensResolver.tokens` | 3 | `LiteratureService.listTokensForLineConnection`, `TokensResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.resolver.ts:34` |
| `WordCandidatesService.toHeadwordCandidates` | 3 | `WordCandidatesService.map(…)`, `WordCandidatesService.map(…)`, `WordCandidatesService.filter(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:133` |
| `SearchService.paginateRankedLexemes` | 3 | `LiteraturePaginationService.paginateQuery`, `SearchService.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:209` |
| `SearchService.load` | 3 | `SearchService.createLexemeQuery`, `SearchService.map(…)`, `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:238` |
| `SearchResolver.searchEnglish` | 3 | `SearchResolver.mapConnection(…)`, `GraphqlServerService.mapConnection`, `SearchService.searchEnglish` | `projects/lexico/lexico-api/src/modules/search/search.resolver.ts:38` |
| `SearchResolver.searchLatin` | 3 | `SearchResolver.mapConnection(…)`, `GraphqlServerService.mapConnection`, `SearchService.searchLatin` | `projects/lexico/lexico-api/src/modules/search/search.resolver.ts:54` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/lexico/lexico-api/src/lexico-api.constants.ts:15` |
| `LexemesResolver.lexeme` | 2 | `LexemesService.findById`, `LexemesService.toLexemeType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:25` |
| `LexemesResolver.lexemes` | 2 | `LexemesService.findByIds`, `LexemesResolver.map(…)` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:40` |
| `WordsService.findByDataList` | 2 | `WordsService.map(…)`, `WordsService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:71` |
| `LexemeWordFormLoader.anonymous` | 2 | `WordsService.findWordFormsByLexemeIds`, `LexemeWordFormLoader.map(…)` | `projects/lexico/lexico-api/src/modules/words/modules/word-forms/lexeme-word-form.loader.ts:28` |
| `LexemeWordFormResolver.wordForms` | 2 | `LexemeWordFormResolver.mapRelationConnection(…)`, `GraphqlServerService.mapRelationConnection` | `projects/lexico/lexico-api/src/modules/words/modules/word-forms/lexeme-word-form.resolver.ts:42` |
| `WordLinkLoader.anonymous` | 2 | `WordLinkLoader.loadWords`, `WordsService.findWordFormsByIds` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:28` |
| `WordLinkLoader.anonymous` | 2 | `WordLinkLoader.loadWords`, `WordsService.findWordLexemesByIds` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:36` |
| `WordLinkLoader.loadWords` | 2 | `WordLinkLoader.map(…)`, `WordLinkLoader.map(…)` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:48` |
| `WordsResolver.word` | 2 | `WordsService.findByData`, `WordsService.toWordType` | `projects/lexico/lexico-api/src/modules/words/words.resolver.ts:25` |
| `WordsResolver.words` | 2 | `WordsService.findByDataList`, `WordsResolver.map(…)` | `projects/lexico/lexico-api/src/modules/words/words.resolver.ts:40` |
| `LiteraturePaginationService.map(…)` | 2 | `LiteraturePaginationService.map(…)`, `LiteraturePaginationService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:81` |
| `LiteraturePaginationService.map(…)` | 2 | `GraphqlServerService.createEdge`, `LiteraturePaginationService.encodeCursor` | `projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:217` |
| `LiteraturePaginationService.readCursorId` | 2 | `GraphqlServerService.fromCursorSafe`, `GraphqlServerService.toCursor` | `projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:237` |
| `LiteratureService.listLinesConnection` | 2 | `LiteraturePaginationService.createEmptyConnection`, `LiteraturePaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:105` |
| `LiteratureService.searchAuthors` | 2 | `LiteraturePaginationService.createEmptyConnection`, `LiteraturePaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:204` |
| `LiteratureService.searchLines` | 2 | `LiteraturePaginationService.createEmptyConnection`, `LiteraturePaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:230` |
| `LiteratureService.searchTexts` | 2 | `LiteraturePaginationService.createEmptyConnection`, `LiteraturePaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:287` |
| `LiteratureRelationsPagingService.assembleConnection` | 2 | `GraphqlServerService.createConnection`, `LiteratureRelationsPagingService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:44` |
| `LiteratureRelationsPagingService.map(…)` | 2 | `GraphqlServerService.createEdge`, `GraphqlServerService.toCursor` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:60` |
| `LiteratureRelationsPagingService.loadPartitionPages` | 2 | `LiteratureRelationsPagingService.windowCondition`, `LiteratureRelationsPagingService.pageCondition` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:152` |
| `LiteratureRelationsPagingService.anonymous` | 2 | `LiteratureRelationsPagingService.toPaginationKey`, `LiteratureRelationsPagingService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:278` |
| `LiteratureRelationsPagingService.map(…)` | 2 | `LiteratureRelationsPagingService.map(…)`, `LiteraturePaginationService.createEmptyConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:298` |
| `LiteratureRelationsLoader.anonymous` | 2 | `LiteratureRelationsService.findAncestorTexts`, `LiteratureRelationsLoader.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:58` |
| `LiteratureRelationsLoader.anonymous` | 2 | `LiteratureRelationsService.findParentTexts`, `LiteratureRelationsLoader.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:82` |
| `LiteratureRelationsLoader.anonymous` | 2 | `LiteratureRelationsService.findSiblingTexts`, `LiteratureRelationsLoader.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:92` |
| `AuthorsResolver.author` | 2 | `LiteratureService.findAuthorByLookup`, `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:51` |
| `AuthorsResolver.resolveAuthorTexts` | 2 | `AuthorsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:86` |
| `LibraryQueryService.toLibraryTextType` | 2 | `LibraryQueryService.map(…)`, `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:78` |
| `LibraryQueryService.parseLibraryChildrenArguments` | 2 | `LibraryQueryService.badInput`, `LibraryQueryService.normalizeSearch` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:188` |
| `hasTextFilters` | 2 | `hasValues`, `hasRange` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:57` |
| `matchTextClause` | 2 | `map(…)`, `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:78` |
| `textOrderSql` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:182` |
| `map(…)` | 2 | `sortColumnSql`, `orderDirection` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:186` |
| `overlapClauses` | 2 | `hasRange`, `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:254` |
| `LibraryService.countWorks` | 2 | `LibraryService.scopedTexts`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:137` |
| `LinesResolver.tokensForLine` | 2 | `LinesResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:90` |
| `TextsResolver.childTexts` | 2 | `TextsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:64` |
| `TextsResolver.linesForText` | 2 | `TextsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:82` |
| `TextsResolver.nextText` | 2 | `TextsResolver.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:100` |
| `TextsResolver.parentText` | 2 | `TextsResolver.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:115` |
| `TextsResolver.previousText` | 2 | `TextsResolver.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:135` |
| `TextsResolver.text` | 2 | `LiteratureService.findTextByLookup`, `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:170` |
| `WordCandidatesService.map(…)` | 2 | `WordCandidatesService.describeForm`, `WordCandidatesService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:157` |
| `SearchMatchingService.readSearchCursor` | 2 | `GraphqlServerService.fromCursorSafe`, `GraphqlServerService.toCursor` | `projects/lexico/lexico-api/src/modules/search/modules/matching/search-matching.service.ts:156` |
| `SearchService.map(…)` | 2 | `SearchMatchingService.toLatinMatchSource`, `SearchMatchingService.fuzzyScoreToDistance` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:151` |
| `SearchService.encode` | 2 | `GraphqlServerService.toCursor`, `SearchMatchingService.toRankedScore` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:223` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/lexico/lexico-api/src/lexico-api.ts:17` |
| `FormsService.toNonFiniteFormType` | 1 | `FormsService.toVerbalNounFormType` | `projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.service.ts:35` |
| `FormsService.toFormType` | 1 | `FormsService.toNonFiniteFormType` | `projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.service.ts:84` |
| `InflectionsService.toInflectionType` | 1 | `InflectionsService.toInvariableInflectionType` | `projects/lexico/lexico-api/src/modules/lexemes/modules/inflections/inflections.service.ts:62` |
| `LexemesService.mapRelationConnection(…)` | 1 | `FormsService.toFormType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:93` |
| `LexemesService.mapNullableRelation(…)` | 1 | `InflectionsService.toInflectionType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:97` |
| `LexemesService.mapRelationConnection(…)` | 1 | `LexemesService.toPrincipalPartType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:103` |
| `LexemesService.mapNullableRelationConnection(…)` | 1 | `LexemesService.toPronunciationType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:107` |
| `LexemesService.mapNullableRelationConnection(…)` | 1 | `LexemesService.toTranslationType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:111` |
| `LexemesService.toPrincipalPartType` | 1 | `GraphqlServerService.toDeletableFields` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:117` |
| `LexemesService.toPronunciationType` | 1 | `GraphqlServerService.toDeletableFields` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:126` |
| `LexemesService.toTranslationType` | 1 | `GraphqlServerService.toDeletableFields` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:137` |
| `LexemesResolver.map(…)` | 1 | `LexemesService.toLexemeType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:48` |
| `WordsService.findFormsByData` | 1 | `WordsService.findByData` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:112` |
| `WordsService.findLexemeLinksByData` | 1 | `WordsService.findByData` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:120` |
| `WordsService.toLexemeWordFormType` | 1 | `FormsService.toFormType` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:182` |
| `WordsService.mapRelation(…)` | 1 | `FormsService.toFormType` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:194` |
| `WordsService.mapRelation(…)` | 1 | `LexemesService.toLexemeType` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:206` |
| `WordsService.mapRelationConnection(…)` | 1 | `WordsService.toWordFormType` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:218` |
| `WordsService.mapRelationConnection(…)` | 1 | `WordsService.toWordLexemeType` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:222` |
| `LexemeWordFormResolver.mapRelationConnection(…)` | 1 | `WordsService.toLexemeWordFormType` | `projects/lexico/lexico-api/src/modules/words/modules/word-forms/lexeme-word-form.resolver.ts:55` |
| `WordFormResolver.word` | 1 | `WordsService.toWordType` | `projects/lexico/lexico-api/src/modules/words/modules/word-forms/word-form.resolver.ts:30` |
| `WordLexemeResolver.word` | 1 | `WordsService.toWordType` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexeme.resolver.ts:31` |
| `WordsResolver.map(…)` | 1 | `WordsService.toWordType` | `projects/lexico/lexico-api/src/modules/words/words.resolver.ts:48` |
| `LiteraturePaginationService.decodeCursor` | 1 | `LiteraturePaginationService.readCursorId` | `projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:38` |
| `LiteraturePaginationService.encodeCursor` | 1 | `GraphqlServerService.toCursor` | `projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:53` |
| `LiteraturePaginationService.readPage` | 1 | `LiteraturePaginationService.selectClaimedRow` | `projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:98` |
| `LiteraturePaginationService.createEmptyConnection` | 1 | `GraphqlServerService.createConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/pagination/literature-pagination.service.ts:180` |
| `LiteratureService.listAuthorsConnection` | 1 | `LiteraturePaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:89` |
| `LiteratureService.listTextsConnection` | 1 | `LiteraturePaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:149` |
| `LiteratureService.listTokensForLineConnection` | 1 | `LiteraturePaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:182` |
| `LiteratureMappingService.toAuthorType` | 1 | `GraphqlServerService.toDeletableFields` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:35` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:51` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:57` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:67` |
| `LiteratureMappingService.mapNullableRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:80` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:99` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toLineType` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:105` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:108` |
| `LiteratureMappingService.mapNullableRelation(…)` | 1 | `WordsService.toWordType` | `projects/lexico/lexico-api/src/modules/literature/modules/mapping/literature-mapping.service.ts:111` |
| `LiteratureResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:41` |
| `LiteratureResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toLineType` | `projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:43` |
| `LiteratureResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:46` |
| `LiteratureRelationsPagingService.toRequestKey` | 1 | `LiteratureRelationsPagingService.toPaginationKey` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:217` |
| `LiteratureRelationsPagingService.windowCondition` | 1 | `LiteratureRelationsPagingService.toRowKey` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:232` |
| `LiteratureRelationsPagingService.createConnectionLoader` | 1 | `LiteratureRelationsPagingService.anonymous` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:271` |
| `LiteratureRelationsPagingService.cacheKeyFn` | 1 | `LiteratureRelationsPagingService.toRequestKey` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations-paging.service.ts:313` |
| `LiteratureRelationsService.findParentTexts` | 1 | `LiteratureRelationsService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:107` |
| `LiteratureRelationsService.listChildTextsByParent` | 1 | `LiteratureRelationsPagingService.paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:167` |
| `LiteratureRelationsService.load` | 1 | `LiteratureRelationsService.selectTexts` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:174` |
| `LiteratureRelationsService.listLinesByText` | 1 | `LiteratureRelationsPagingService.paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:186` |
| `LiteratureRelationsService.listTextsByAuthor` | 1 | `LiteratureRelationsPagingService.paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:210` |
| `LiteratureRelationsService.load` | 1 | `LiteratureRelationsService.selectTexts` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:217` |
| `LiteratureRelationsService.listTokensByLine` | 1 | `LiteratureRelationsPagingService.paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.service.ts:232` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listChildTextsByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:29` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listLinesByText` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:36` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listTextsByAuthor` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:40` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listTokensByLine` | `projects/lexico/lexico-api/src/modules/literature/modules/relations/literature-relations.loader.ts:47` |
| `AuthorsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:78` |
| `AuthorsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:95` |
| `AuthorsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:111` |
| `LibraryQueryService.badInput` | 1 | `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:54` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.toMatchType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:71` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.toLibraryTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:73` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.toMatchType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:81` |
| `LibraryQueryService.escapeLikePattern` | 1 | `LibraryQueryService.replaceAll(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:101` |
| `LibraryQueryService.findMatchRanges` | 1 | `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:106` |
| `LibraryQueryService.matchRangesOf` | 1 | `LibraryQueryService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:126` |
| `LibraryQueryService.flatMap(…)` | 1 | `LibraryQueryService.findMatchRanges` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:130` |
| `LibraryQueryService.normalizeSorts` | 1 | `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:136` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.find(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:143` |
| `LibraryQueryService.searchPatternsOf` | 1 | `LibraryQueryService.escapeLikePattern` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:207` |
| `LibraryQueryService.toLibraryPageType` | 1 | `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:219` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.toLibraryAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:221` |
| `LibraryQueryService.toLibraryTextsPageType` | 1 | `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:228` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.toLibraryTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library-query.service.ts:233` |
| `andClauses` | 1 | `combine` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:24` |
| `matchAuthorClause` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:70` |
| `orClauses` | 1 | `combine` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:92` |
| `sortColumnSql` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:118` |
| `boundedClauses` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:209` |
| `combine` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/query/library.functions.ts:229` |
| `LibraryService.countChildren` | 1 | `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:125` |
| `LibraryService.existsChild` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:151` |
| `LibraryService.existsText` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:162` |
| `LibraryService.facetValues` | 1 | `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:176` |
| `LibraryService.listLibraryFacets` | 1 | `LibraryService.facetValues` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:364` |
| `LibraryService.map(…)` | 1 | `LibraryQueryService.matchRangesOf` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:402` |
| `LibraryResolver.libraryFacets` | 1 | `LibraryService.listLibraryFacets` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:55` |
| `LinesResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toLineType` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:63` |
| `LinesResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toLineType` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:78` |
| `LinesResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTokenType` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:99` |
| `TextsResolver.ancestors` | 1 | `TextsResolver.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:50` |
| `TextsResolver.map(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:55` |
| `TextsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:74` |
| `TextsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toLineType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:91` |
| `TextsResolver.mapNullableRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:106` |
| `TextsResolver.mapNullableRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:125` |
| `TextsResolver.mapNullableRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:142` |
| `TextsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:162` |
| `TextsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:198` |
| `TokensResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTokenType` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.resolver.ts:42` |
| `WordCandidatesService.describeForm` | 1 | `WordCandidatesService.describeVerbalForm` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:49` |
| `WordCandidatesService.findWordFormsForToken` | 1 | `WordCandidatesService.findWordForToken` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:106` |
| `WordCandidatesService.findWordLexemesForToken` | 1 | `WordCandidatesService.findWordForToken` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:118` |
| `WordCandidatesService.map(…)` | 1 | `WordCandidatesService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:140` |
| `WordCandidatesService.toWordCandidates` | 1 | `WordCandidatesService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.service.ts:156` |
| `WordCandidatesResolver.wordCandidates` | 1 | `WordCandidatesService.findCandidatesForToken` | `projects/lexico/lexico-api/src/modules/literature/modules/word-candidates/word-candidates.resolver.ts:23` |
| `SearchMatchingService.formatDeclinedForm` | 1 | `SearchMatchingService.formatNonFiniteForm` | `projects/lexico/lexico-api/src/modules/search/modules/matching/search-matching.service.ts:61` |
| `SearchMatchingService.formatFormIdentifier` | 1 | `SearchMatchingService.formatDeclinedForm` | `projects/lexico/lexico-api/src/modules/search/modules/matching/search-matching.service.ts:120` |
| `SearchMatchingService.toLexemeSearchResult` | 1 | `LexemesService.toLexemeType` | `projects/lexico/lexico-api/src/modules/search/modules/matching/search-matching.service.ts:194` |
| `SearchService.map(…)` | 1 | `SearchMatchingService.formatFormIdentifier` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:132` |
| `SearchService.flatMap(…)` | 1 | `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:148` |
| `SearchService.logSearch` | 1 | `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:191` |
| `SearchService.decode` | 1 | `SearchMatchingService.readSearchCursor` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:222` |
| `SearchService.map(…)` | 1 | `SearchMatchingService.toRankedScore` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:243` |
| `SearchService.rankFuzzyMatches` | 1 | `SearchService.distance` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:308` |
| `SearchService.paginateRankedLexemes(…)` | 1 | `SearchService.map(…)` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:426` |
| `SearchService.map(…)` | 1 | `SearchMatchingService.toEnglishMatchSource` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:427` |
| `SearchService.paginateRankedLexemes(…)` | 1 | `SearchService.describeLatinMatches` | `projects/lexico/lexico-api/src/modules/search/search.service.ts:463` |
| `SearchResolver.mapConnection(…)` | 1 | `SearchMatchingService.toLexemeSearchResult` | `projects/lexico/lexico-api/src/modules/search/search.resolver.ts:47` |
| `SearchResolver.mapConnection(…)` | 1 | `SearchMatchingService.toLexemeSearchResult` | `projects/lexico/lexico-api/src/modules/search/search.resolver.ts:64` |
| `HealthResolver.health` | 1 | `HealthService.isHealthy` | `projects/lexico/lexico-api/src/modules/health/health.resolver.ts:22` |

</details>
<!-- callidescope:end -->
