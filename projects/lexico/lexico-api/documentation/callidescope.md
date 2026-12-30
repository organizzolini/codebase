<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/lexico/lexico-api`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 793 |
| Files | 170 |
| Calls traced | 676 |
| Call stacks | 56 |
| Deepest stack | 15 |
| Stacks through recursion | 14 |
| Unfollowable calls | 19 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `LinesResolver.tokensForLine`** — depth ≥ 15 · decorated-method

```text
🚀 LinesResolver.tokensForLine(…): Promise<Connection<TokenType>> [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:92]
   ↳ Pages a line's tokens in index order, loading every line's tokens on a page together.
  └─> LinesResolver.mapConnection(…)(value: Token): TokenType [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:101]
    └─> LiteratureMappingService.toTokenType(token: Token): TokenType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:102]
       ↳ Maps a token, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Word): WordType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:117]
        └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:56]
           ↳ Maps a word, and each link it loaded, to its GraphQL type.
          └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:66]
            └─> WordLexemesService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:54]
               ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
              └─> WordLexemesService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:59]
                └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:85]
                   ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
                  └─> LexemesService.toLexemeRelations(…): Pick<MappedFields<LexemeType, LexemeRelationField>, LexemeRelationField> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:41]
                     ↳ Maps each relation a lexeme loaded to its GraphQL type.
                    └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:115]
                       ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
                      └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133]
                         ↳ Maps a to-many relation to a Relay connection with offset cursors.
                        └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142]
                          └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
                             ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                            └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
                               ↳ Encodes structured data into an opaque Base64 cursor string.
```

**2. `TokensResolver.tokens`** — depth ≥ 15 · decorated-method

```text
🚀 TokensResolver.tokens(arguments_: TokensArguments): Promise<Connection<TokenType>> [projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.resolver.ts:36]
   ↳ Lists tokens for a line.
  └─> TokensResolver.mapConnection(…)(value: Token): TokenType [projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.resolver.ts:44]
    └─> LiteratureMappingService.toTokenType(token: Token): TokenType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:102]
       ↳ Maps a token, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Word): WordType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:117]
        └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:56]
           ↳ Maps a word, and each link it loaded, to its GraphQL type.
          └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:66]
            └─> WordLexemesService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:54]
               ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
              └─> WordLexemesService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:59]
                └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:85]
                   ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
                  └─> LexemesService.toLexemeRelations(…): Pick<MappedFields<LexemeType, LexemeRelationField>, LexemeRelationField> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:41]
                     ↳ Maps each relation a lexeme loaded to its GraphQL type.
                    └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:115]
                       ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
                      └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133]
                         ↳ Maps a to-many relation to a Relay connection with offset cursors.
                        └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142]
                          └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
                             ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                            └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
                               ↳ Encodes structured data into an opaque Base64 cursor string.
```

**3. `DictionaryLemmasResolver.dictionaryLemmas`** — depth ≥ 14 · decorated-method

```text
🚀 DictionaryLemmasResolver.dictionaryLemmas(…): Promise<{ lemmas: { etymology?: null | string; forms?: { edges: { cursor: string; node: { id: string; }; }[]; pageInfo: { endCursor?: string | undefined | undefined; hasNextPage: boolean; hasPreviousPage: boolean; startCursor?: string | undefined | undefined; }; totalCount: number; } | null; ... 8 more ...; translat... [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/dictionary-lemmas.resolver.ts:26]
   ↳ One page of the lemmas the query matches.
  └─> DictionaryLemmasService.lemmas(…): Promise<{ lemmas: { etymology?: null | string; forms?: { edges: { cursor: string; node: { id: string; }; }[]; pageInfo: { endCursor?: string | undefined | undefined; hasNextPage: boolean; hasPreviousPage: boolean; startCursor?: string | undefined | undefined; }; totalCount: number; } | null; ... 8 more ...; translat... [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/dictionary-lemmas.service.ts:117]
     ↳ The page of lemmas the query opens.
    └─> DictionaryRankingService.rank(…): Promise<DictionaryPageRow[]> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-ranking/dictionary-ranking.service.ts:46]
       ↳ The page's ids, scores and total, even past the end.
      └─> DictionaryFilteringService.prepare(…): Promise<DictionaryFilter> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:280]
         ↳ Checks the tree, adding its text's matches to the statement. The map also joins `fields`.
        └─> DictionaryFilteringService.relationsOf(…): Promise<Map<QuerySqlCondition, DictionaryRelation>> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:193]
           ↳ Adds each text and meaning condition's matches to the statement.
          └─> DictionaryTextService.relationsOf(searches: readonly TextSearch[], binder: QuerySqlBinder): Promise<string[]> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:337]
             ↳ A relation of each search's matches, equal ones asked once, in one statement.
            └─> DictionaryTextService.map(…)(search: TextSearch): number [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:344]
              └─> DictionaryTextService.flatMap(…)(this: undefined, source: TextSource): string[] [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:349]
                └─> DictionaryTextService.tiersOf(…): string[] [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:213]
                   ↳ Every select one source needs for an operator and its values.
                  └─> DictionaryTextService.flatMap(…)(this: undefined, query: string): string[] [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:232]
                    └─> DictionaryTextService.similarTiers(writer: FilterWriter, source: TextSource, term: string): string[] [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:195]
                       ↳ The similar tier of a term long enough for an edit.
                      └─> DictionaryTiersService.similarTier(…): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:173]
                         ↳ A lemma, word or translation within `edits` of the term, closer first.
                        └─> DictionaryTiersService.tier(…): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:78]
                           ↳ One `lexeme_id, score, latin_score` select over the live rows a condition holds for.
                          └─> DictionaryTiersService.columnOf(source: TextSource): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:42]
                             ↳ The indexed expression a source is compared on.
```

<details>
<summary>53 more call stacks</summary>

**4. `DictionaryLevelsResolver.dictionaryLevel`** — depth ≥ 14 · decorated-method

```text
🚀 DictionaryLevelsResolver.dictionaryLevel(query: GraphQLData<QueryInput>): Promise<GraphQLData<LevelPage>> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-levels/dictionary-levels.resolver.ts:25]
   ↳ One page of the headings a query opens.
  └─> DictionaryLevelsService.level(input: GraphQLData<QueryInput>): Promise<GraphQLData<LevelPage>> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-levels/dictionary-levels.service.ts:82]
     ↳ A page of the headings the path opens.
    └─> DictionaryLevelsService.rowsOf(…): Promise<DictionaryLevelRow[]> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-levels/dictionary-levels.service.ts:44]
       ↳ A page of one level's headings, from one statement.
      └─> DictionaryFilteringService.prepare(…): Promise<DictionaryFilter> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:280]
         ↳ Checks the tree, adding its text's matches to the statement. The map also joins `fields`.
        └─> DictionaryFilteringService.relationsOf(…): Promise<Map<QuerySqlCondition, DictionaryRelation>> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:193]
           ↳ Adds each text and meaning condition's matches to the statement.
          └─> DictionaryTextService.relationsOf(searches: readonly TextSearch[], binder: QuerySqlBinder): Promise<string[]> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:337]
             ↳ A relation of each search's matches, equal ones asked once, in one statement.
            └─> DictionaryTextService.map(…)(search: TextSearch): number [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:344]
              └─> DictionaryTextService.flatMap(…)(this: undefined, source: TextSource): string[] [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:349]
                └─> DictionaryTextService.tiersOf(…): string[] [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:213]
                   ↳ Every select one source needs for an operator and its values.
                  └─> DictionaryTextService.flatMap(…)(this: undefined, query: string): string[] [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:232]
                    └─> DictionaryTextService.similarTiers(writer: FilterWriter, source: TextSource, term: string): string[] [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:195]
                       ↳ The similar tier of a term long enough for an edit.
                      └─> DictionaryTiersService.similarTier(…): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:173]
                         ↳ A lemma, word or translation within `edits` of the term, closer first.
                        └─> DictionaryTiersService.tier(…): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:78]
                           ↳ One `lexeme_id, score, latin_score` select over the live rows a condition holds for.
                          └─> DictionaryTiersService.columnOf(source: TextSource): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:42]
                             ↳ The indexed expression a source is compared on.
```

**5. `WordsResolver.words`** — depth ≥ 13 · decorated-method

```text
🚀 WordsResolver.words(arguments_: WordsArguments): Promise<WordType[]> [projects/lexico/lexico-api/src/modules/words/words.resolver.ts:42]
   ↳ Retrieves multiple surface words by a batch of normalized input strings.
  └─> WordsResolver.map(…)(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.resolver.ts:50]
    └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:56]
       ↳ Maps a word, and each link it loaded, to its GraphQL type.
      └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:66]
        └─> WordLexemesService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:54]
           ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
          └─> WordLexemesService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:59]
            └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:85]
               ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
              └─> LexemesService.toLexemeRelations(…): Pick<MappedFields<LexemeType, LexemeRelationField>, LexemeRelationField> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:41]
                 ↳ Maps each relation a lexeme loaded to its GraphQL type.
                └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:115]
                   ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
                  └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133]
                     ↳ Maps a to-many relation to a Relay connection with offset cursors.
                    └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142]
                      └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
                         ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                        └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
                           ↳ Encodes structured data into an opaque Base64 cursor string.
```

**6. `WordFormResolver.word`** — depth ≥ 12 · decorated-method

```text
🚀 WordFormResolver.word(wordForm: WordFormType): Promise<WordType> [projects/lexico/lexico-api/src/modules/words/modules/word-forms/word-form.resolver.ts:30]
   ↳ Resolves the word side of a word-form link, batched per request.
  └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:56]
     ↳ Maps a word, and each link it loaded, to its GraphQL type.
    └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:66]
      └─> WordLexemesService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:54]
         ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
        └─> WordLexemesService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:59]
          └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:85]
             ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
            └─> LexemesService.toLexemeRelations(…): Pick<MappedFields<LexemeType, LexemeRelationField>, LexemeRelationField> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:41]
               ↳ Maps each relation a lexeme loaded to its GraphQL type.
              └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:115]
                 ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
                └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133]
                   ↳ Maps a to-many relation to a Relay connection with offset cursors.
                  └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142]
                    └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
                       ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                      └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
                         ↳ Encodes structured data into an opaque Base64 cursor string.
```

**7. `WordLexemeResolver.word`** — depth ≥ 12 · decorated-method

```text
🚀 WordLexemeResolver.word(wordLexeme: WordLexemeType): Promise<WordType> [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexeme.resolver.ts:31]
   ↳ Resolves the word side of a word-lexeme link, batched per request.
  └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:56]
     ↳ Maps a word, and each link it loaded, to its GraphQL type.
    └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:66]
      └─> WordLexemesService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:54]
         ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
        └─> WordLexemesService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:59]
          └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:85]
             ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
            └─> LexemesService.toLexemeRelations(…): Pick<MappedFields<LexemeType, LexemeRelationField>, LexemeRelationField> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:41]
               ↳ Maps each relation a lexeme loaded to its GraphQL type.
              └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:115]
                 ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
                └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133]
                   ↳ Maps a to-many relation to a Relay connection with offset cursors.
                  └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142]
                    └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
                       ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                      └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
                         ↳ Encodes structured data into an opaque Base64 cursor string.
```

**8. `WordsResolver.word`** — depth ≥ 12 · decorated-method

```text
🚀 WordsResolver.word(arguments_: WordArguments): Promise<null | WordType> [projects/lexico/lexico-api/src/modules/words/words.resolver.ts:27]
   ↳ Retrieves a single surface word by normalized input string.
  └─> WordsService.toWordType(word: Word): WordType [projects/lexico/lexico-api/src/modules/words/words.service.ts:56]
     ↳ Maps a word, and each link it loaded, to its GraphQL type.
    └─> WordsService.mapRelationConnection(…)(value: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/words.service.ts:66]
      └─> WordLexemesService.toWordLexemeType(wordLexeme: WordLexeme): WordLexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:54]
         ↳ Maps a word-lexeme link, and the lexeme it loaded, to its GraphQL type.
        └─> WordLexemesService.mapRelation(…)(value: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:59]
          └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:85]
             ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
            └─> LexemesService.toLexemeRelations(…): Pick<MappedFields<LexemeType, LexemeRelationField>, LexemeRelationField> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:41]
               ↳ Maps each relation a lexeme loaded to its GraphQL type.
              └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:115]
                 ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
                └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133]
                   ↳ Maps a to-many relation to a Relay connection with offset cursors.
                  └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142]
                    └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
                       ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                      └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
                         ↳ Encodes structured data into an opaque Base64 cursor string.
```

**9. `LibraryResolver.library`** — depth ≥ 11 · decorated-method

```text
🚀 LibraryResolver.library(arguments_: LibraryArguments): Promise<LibraryPageType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:35]
   ↳ Pages the library's author cards, filtered, sorted, and searched.
  └─> LibraryQueryService.toLibraryPageType(page: LibraryPageRecord): LibraryPageType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:226]
     ↳ Maps a library page to its GraphQL type.
    └─> LibraryQueryService.map(…)(author: LibraryAuthorRecord): LibraryAuthorType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:228]
      └─> LibraryQueryService.toLibraryAuthorType(record: LibraryAuthorRecord): LibraryAuthorType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:75]
         ↳ Maps an author card to its GraphQL type.
        └─> LibraryQueryService.map(…)(text: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:80]
          └─> LibraryQueryService.toLibraryTextType(record: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:85]
             ↳ Maps a Text on an author card to its GraphQL type.
            └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
               ↳ Maps a text, and each relation it loaded, to its GraphQL type.
              └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
                └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
                  └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
                     ↳ Maps an author to its GraphQL type.
                    └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                       ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**10. `LexemesResolver.lexemes`** — depth ≥ 9 · decorated-method

```text
🚀 LexemesResolver.lexemes(arguments_: LexemesArguments): Promise<LexemeType[]> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:42]
   ↳ Retrieves multiple dictionary lexemes by ID.
  └─> LexemesResolver.map(…)(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:50]
    └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:85]
       ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
      └─> LexemesService.toLexemeRelations(…): Pick<MappedFields<LexemeType, LexemeRelationField>, LexemeRelationField> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:41]
         ↳ Maps each relation a lexeme loaded to its GraphQL type.
        └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:115]
           ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
          └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133]
             ↳ Maps a to-many relation to a Relay connection with offset cursors.
            └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142]
              └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
                 ↳ Encodes an offset as an opaque cursor, clamping it at zero.
                └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
                   ↳ Encodes structured data into an opaque Base64 cursor string.
```

**11. `LiteratureResolver.searchLiterature`** — depth ≥ 9 · decorated-method

```text
🚀 LiteratureResolver.searchLiterature(arguments_: SearchLiteratureArguments): Promise<LiteratureSearchResult> [projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:32]
   ↳ Searches authors, texts, and lines together.
  └─> LiteratureService.searchLiterature(…): Promise<{ authors: Connection<Author>; lines: Connection<Line>; texts: Connection<Text>; }> [projects/lexico/lexico-api/src/modules/literature/literature.service.ts:29]
     ↳ Aggregates author, text, and line search hits into a single response.
    └─> LiteratureSearchService.searchLiterature(…): Promise<{ authors: Connection<Author>; lines: Connection<Line>; texts: Connection<Text>; }> [projects/lexico/lexico-api/src/modules/literature/modules/literature-search/literature-search.service.ts:36]
       ↳ Aggregates author, text, and line search hits into a single response.
      └─> AuthorsService.searchAuthors(query: string, pagination?: PaginationParameters): Promise<Connection<Author>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.service.ts:66]
         ↳ Searches authors by name or slug with a simple substring filter.
        └─> AuthorQueriesService.searchAuthors(query: string, pagination?: PaginationParameters): Promise<Connection<Author>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/modules/author-queries/author-queries.service.ts:50]
           ↳ Searches authors by name or slug with a simple substring filter.
          └─> PaginationService.paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:154]
             ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
            └─> PaginationService.readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:193]
               ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
              └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:75]
                 ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
                └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:63]
                   ↳ Decodes an opaque Base64 cursor string into structured data.
```

**12. `LibraryResolver.libraryChildren`** — depth ≥ 9 · decorated-method

```text
🚀 LibraryResolver.libraryChildren(arguments_: LibraryChildrenArguments): Promise<LibraryTextsPageType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:47]
   ↳ Pages the Texts under a Text, numbered titles in numeric order.
  └─> LibraryQueryService.toLibraryTextsPageType(page: LibraryTextsPageRecord): LibraryTextsPageType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:235]
     ↳ Maps a page of Texts to its GraphQL type.
    └─> LibraryQueryService.map(…)(text: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:240]
      └─> LibraryQueryService.toLibraryTextType(record: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:85]
         ↳ Maps a Text on an author card to its GraphQL type.
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**13. `LibraryResolver.libraryWorks`** — depth ≥ 9 · decorated-method

```text
🚀 LibraryResolver.libraryWorks(arguments_: LibraryWorksArguments): Promise<LibraryTextsPageType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:68]
   ↳ Pages one author's top-level works in scope, as its card lists them.
  └─> LibraryQueryService.toLibraryTextsPageType(page: LibraryTextsPageRecord): LibraryTextsPageType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:235]
     ↳ Maps a page of Texts to its GraphQL type.
    └─> LibraryQueryService.map(…)(text: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:240]
      └─> LibraryQueryService.toLibraryTextType(record: LibraryTextRecord): LibraryTextType [projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:85]
         ↳ Maps a Text on an author card to its GraphQL type.
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**14. `LinesResolver.lines`** — depth ≥ 9 · decorated-method

```text
🚀 LinesResolver.lines(arguments_: LinesArguments): Promise<Connection<LineType>> [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:53]
   ↳ Lists lines with optional range bounds.
  └─> LinesResolver.mapConnection(…)(value: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:65]
    └─> LiteratureMappingService.toLineType(line: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:54]
       ↳ Maps a line, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:63]
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**15. `LinesResolver.searchLines`** — depth ≥ 9 · decorated-method

```text
🚀 LinesResolver.searchLines(arguments_: SearchLinesArguments): Promise<Connection<LineType>> [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:71]
   ↳ Searches lines by content.
  └─> LinesResolver.mapConnection(…)(value: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:80]
    └─> LiteratureMappingService.toLineType(line: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:54]
       ↳ Maps a line, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:63]
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**16. `TextsResolver.linesForText`** — depth ≥ 9 · decorated-method

```text
🚀 TextsResolver.linesForText(text: TextType, arguments_: TextLinesArguments): Promise<Connection<LineType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:74]
   ↳ Pages a text's lines in index order, loading every text's lines in a response together.
  └─> TextsResolver.mapConnection(…)(value: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:83]
    └─> LiteratureMappingService.toLineType(line: Line): LineType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:54]
       ↳ Maps a line, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:63]
        └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
           ↳ Maps a text, and each relation it loaded, to its GraphQL type.
          └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
            └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
              └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
                 ↳ Maps an author to its GraphQL type.
                └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                   ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**17. `LexemesResolver.lexeme`** — depth ≥ 8 · decorated-method

```text
🚀 LexemesResolver.lexeme(arguments_: LexemeArguments): Promise<LexemeType | null> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:27]
   ↳ Retrieves a single dictionary lexeme by ID.
  └─> LexemesService.toLexemeType(lexeme: Lexeme): LexemeType [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:85]
     ↳ Maps a lexeme entity, and each relation it loaded, to its GraphQL type.
    └─> LexemesService.toLexemeRelations(…): Pick<MappedFields<LexemeType, LexemeRelationField>, LexemeRelationField> [projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:41]
       ↳ Maps each relation a lexeme loaded to its GraphQL type.
      └─> GraphqlServerService.mapNullableRelationConnection(…): Connection<Mapped> | null | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:115]
         ↳ Maps a nullable to-many relation to a Relay connection, keeping `null`.
        └─> GraphqlServerService.mapRelationConnection(…): Connection<Mapped> | undefined [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:133]
           ↳ Maps a to-many relation to a Relay connection with offset cursors.
          └─> GraphqlServerService.map(…)(relation: Entity, index: number): Edge<Mapped> [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:142]
            └─> GraphqlServerService.encodeOffsetCursor(offset: number): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:58]
               ↳ Encodes an offset as an opaque cursor, clamping it at zero.
              └─> GraphqlServerService.toCursor(data: unknown): string [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:152]
                 ↳ Encodes structured data into an opaque Base64 cursor string.
```

**18. `TextsNavigationResolver.ancestors`** — depth ≥ 8 · decorated-method

```text
🚀 TextsNavigationResolver.ancestors(text: TextType): Promise<TextType[]> [projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.resolver.ts:25]
   ↳ Resolves a text's ancestors, root first: empty for a top-level text.
  └─> TextsNavigationService.findAncestors(textId: string): Promise<TextType[]> [projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:33]
     ↳ Resolves a text's ancestors, root first: empty for a top-level text.
    └─> TextsNavigationService.map(…)(ancestor: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:36]
      └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
         ↳ Maps a text, and each relation it loaded, to its GraphQL type.
        └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
          └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
            └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
               ↳ Maps an author to its GraphQL type.
              └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                 ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**19. `TextsNavigationResolver.nextText`** — depth ≥ 8 · decorated-method

```text
🚀 TextsNavigationResolver.nextText(text: TextType): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.resolver.ts:34]
   ↳ Resolves a text's next sibling under the same parent, null at the last sibling and for a top-level text.
  └─> TextsNavigationService.findNextText(textId: string): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:42]
     ↳ Resolves a text's next sibling under the same parent, or null.
    └─> TextsNavigationService.mapNullableRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:46]
      └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
         ↳ Maps a text, and each relation it loaded, to its GraphQL type.
        └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
          └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
            └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
               ↳ Maps an author to its GraphQL type.
              └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                 ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**20. `TextsNavigationResolver.previousText`** — depth ≥ 8 · decorated-method

```text
🚀 TextsNavigationResolver.previousText(text: TextType): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.resolver.ts:43]
   ↳ Resolves a text's previous sibling under the same parent, null at the first sibling and for a top-level text.
  └─> TextsNavigationService.findPreviousText(textId: string): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:53]
     ↳ Resolves a text's previous sibling under the same parent, or null.
    └─> TextsNavigationService.mapNullableRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:57]
      └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
         ↳ Maps a text, and each relation it loaded, to its GraphQL type.
        └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
          └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
            └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
               ↳ Maps an author to its GraphQL type.
              └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
                 ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**21. `LiteratureRelationsLoader.constructor`** — depth ≥ 8 · orphan-root

```text
🚀 LiteratureRelationsLoader.constructor(…): LiteratureRelationsLoader [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:22]
  └─> LiteratureRelationsLoader.createConnectionLoader(…)(…): Promise<Map<string, Connection<Text>>> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:29]
    └─> LiteratureRelationsService.listChildTextsByParent(…): Promise<Map<string, Connection<Text>>> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:168]
       ↳ Pages the child texts of many parent texts at once, in title order.
      └─> LiteratureRelationsPagingService.paginateQueryByParent(…): Promise<Map<string, Connection<Entity>>> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:345]
         ↳ Pages each parent's children exactly as `paginateQuery` pages that parent alone, in a fixed number of statements…
        └─> LiteratureRelationsPagingService.findCursorPositions(…): Promise<PartitionBounds> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:130]
           ↳ Resolves `after` and `before` cursors to the rows they name, in one statement; null when absent, malformed, or unknown.
          └─> PaginationService.readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:193]
             ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
            └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:75]
               ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
              └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:63]
                 ↳ Decodes an opaque Base64 cursor string into structured data.
```

**22. `AuthorsResolver.resolveAuthorTexts`** — depth ≥ 7 · decorated-method

```text
🚀 AuthorsResolver.resolveAuthorTexts(…): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:88]
   ↳ Pages an author's texts in title order. The texts of every author in a response are loaded together.
  └─> AuthorsResolver.mapConnection(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:97]
    └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
        └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
          └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
             ↳ Maps an author to its GraphQL type.
            └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
               ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**23. `AuthorsResolver.searchAuthors`** — depth ≥ 7 · decorated-method

```text
🚀 AuthorsResolver.searchAuthors(arguments_: SearchAuthorsArguments): Promise<Connection<AuthorType>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:107]
   ↳ Searches authors by name or slug.
  └─> AuthorsService.searchAuthors(query: string, pagination?: PaginationParameters): Promise<Connection<Author>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.service.ts:66]
     ↳ Searches authors by name or slug with a simple substring filter.
    └─> AuthorQueriesService.searchAuthors(query: string, pagination?: PaginationParameters): Promise<Connection<Author>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/modules/author-queries/author-queries.service.ts:50]
       ↳ Searches authors by name or slug with a simple substring filter.
      └─> PaginationService.paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:154]
         ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
        └─> PaginationService.readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:193]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:75]
             ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
            └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:63]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**24. `TextsResolver.childTexts`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.childTexts(text: TextType, arguments_: PaginationArguments): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:56]
   ↳ Pages the child texts under the current text, ordered like the `texts` query.
  └─> TextsResolver.mapConnection(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:66]
    └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
        └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
          └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
             ↳ Maps an author to its GraphQL type.
            └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
               ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**25. `TextsResolver.parentText`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.parentText(text: TextType): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:91]
   ↳ Resolves a nested text's parent: a joined parent, even null, is used as is; otherwise it is loaded with the response's…
  └─> TextsResolver.mapNullableRelation(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:101]
    └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
        └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
          └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
             ↳ Maps an author to its GraphQL type.
            └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
               ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**26. `TextsResolver.searchTexts`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.searchTexts(arguments_: SearchTextsArguments): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:112]
   ↳ Searches texts by title or slug.
  └─> TextsService.searchTexts(…): Promise<Connection<Text>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.service.ts:83]
     ↳ Searches texts by title or slug with optional author filter.
    └─> TextQueriesService.searchTexts(…): Promise<Connection<Text>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/text-queries/text-queries.service.ts:62]
       ↳ Searches texts by title or slug with optional author filter.
      └─> PaginationService.paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:154]
         ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
        └─> PaginationService.readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:193]
           ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
          └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:75]
             ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
            └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:63]
               ↳ Decodes an opaque Base64 cursor string into structured data.
```

**27. `TextsResolver.texts`** — depth ≥ 7 · decorated-method

```text
🚀 TextsResolver.texts(arguments_: TextsArguments): Promise<Connection<TextType>> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:148]
   ↳ Lists texts with optional author and parent filters.
  └─> TextsResolver.mapConnection(…)(value: Text): TextType [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:157]
    └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
       ↳ Maps a text, and each relation it loaded, to its GraphQL type.
      └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
        └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
          └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
             ↳ Maps an author to its GraphQL type.
            └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
               ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**28. `AuthorsResolver.authors`** — depth ≥ 6 · decorated-method

```text
🚀 AuthorsResolver.authors(arguments_: PaginationArguments): Promise<Connection<AuthorType>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:74]
   ↳ Lists authors with Relay pagination.
  └─> AuthorsService.listAuthorsConnection(pagination?: PaginationParameters): Promise<Connection<Author>> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.service.ts:52]
     ↳ Lists authors by name using Relay pagination.
    └─> PaginationService.paginateQuery(…): Promise<Connection<Node>> [projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:154]
       ↳ Pages a filtered query into a Relay connection in SQL, matching load-everything-then-slice results.
      └─> PaginationService.readCursorId(cursor: null | string | undefined): null | string [projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:193]
         ↳ Reads the entity id a cursor names, or null when absent, malformed, or not in canonical form.
        └─> GraphqlServerService.fromCursorSafe<T = unknown>(cursor?: null | string, parse?: (value: unknown) => T): null | T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:75]
           ↳ Decodes a cursor, returning null if it is invalid, null, or undefined.
          └─> GraphqlServerService.fromCursor<T = unknown>(cursor: string, parse?: (value: unknown) => T): T [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:63]
             ↳ Decodes an opaque Base64 cursor string into structured data.
```

**29. `LexemeWordFormResolver.wordForms`** — depth ≥ 6 · decorated-method

```text
🚀 LexemeWordFormResolver.wordForms(lexeme: LexemeType): Promise<Connection<LexemeWordFormType>> [projects/lexico/lexico-api/src/modules/words/modules/lexeme-word-forms/lexeme-word-form.resolver.ts:45]
   ↳ Resolves every written word that surfaces as one of this lexeme's forms, batched into one query per request however…
  └─> LexemeWordFormResolver.mapRelationConnection(…)(value: WordForm): LexemeWordFormType [projects/lexico/lexico-api/src/modules/words/modules/lexeme-word-forms/lexeme-word-form.resolver.ts:58]
    └─> LexemeWordFormsService.toLexemeWordFormType(wordForm: WordForm): LexemeWordFormType [projects/lexico/lexico-api/src/modules/words/modules/lexeme-word-forms/lexeme-word-forms.service.ts:56]
       ↳ Maps a word-form link, with its form and word joined, to the type a lexeme exposes it as.
      └─> FormsService.toFormType(form: Form): FormType [projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.service.ts:94]
         ↳ Maps a form entity to the GraphQL type of its own kind, the class the `Form` interface resolves a returned form by.
        └─> FormsService.toNonFiniteFormType(form: Form): FormType [projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.service.ts:45]
           ↳ Maps the verbal-noun, participle, infinitive, and adverb forms.
          └─> FormsService.toVerbalNounFormType(form: Form): FormType [projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.service.ts:64]
             ↳ Maps the gerund, supine, and adverb forms, the last of the kinds.
```

**30. `TextsResolver.text`** — depth ≥ 6 · decorated-method

```text
🚀 TextsResolver.text(arguments_: TextArguments): Promise<null | TextType> [projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:129]
   ↳ Finds a text by ID or slug.
  └─> LiteratureMappingService.toTextType(text: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70]
     ↳ Maps a text, and each relation it loaded, to its GraphQL type.
    └─> LiteratureMappingService.mapNullableRelation(…)(value: Text): TextType (cycle) [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86]
      └─> LiteratureMappingService.mapRelation(…)(value: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73]
        └─> LiteratureMappingService.toAuthorType(author: Author): AuthorType [projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41]
           ↳ Maps an author to its GraphQL type.
          └─> GraphqlServerService.toDeletableFields(entity: DeletableEntityFields): DeletableFields [projects/common/interface/src/modules/graphql-server/graphql-server.service.ts:157]
             ↳ Copies the shared base columns every soft-deletable entity exposes.
```

**31. `WordCandidatesResolver.wordCandidates`** — depth 6 · decorated-method

```text
🚀 WordCandidatesResolver.wordCandidates(arguments_: WordCandidatesArguments): Promise<WordCandidateType[]> [projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.resolver.ts:25]
   ↳ Lists every reading of a token's word, forms first and then headwords, or none when it has no word.
  └─> WordCandidatesService.findCandidatesForToken(tokenId: string): Promise<WordCandidateType[]> [projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:94]
     ↳ Lists every reading of a token's word, forms first and then headwords, or none when it has no word.
    └─> WordCandidatesService.toWordCandidates(wordForms: readonly WordForm[]): WordCandidateType[] [projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:156]
       ↳ Maps the word-form links of one word to candidates, one per link, each with its lexeme's headword, part of speech, and…
      └─> WordCandidatesService.map(…)(…): WordCandidateType & { definition: string | null; description: string; lemma: string; lexemeId: string; partOfSpeech: PartOfSpeech; translations: string[]; } [projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:157]
        └─> WordCandidatesService.describeForm(form: Form): string [projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:49]
           ↳ Describes a form the way a grammar book words it, such as "ablative singular" or "present indicative active third…
          └─> WordCandidatesService.describeVerbalForm(form: Form): string [projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:63]
             ↳ Describes the non-finite verb forms, gerunds, supines, and adverbs.
```

**32. `AttributesResolver.attributes`** — depth 4 · decorated-method

```text
🚀 AttributesResolver.attributes(): GraphQLData<DictionaryAttributesEntity> [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.resolver.ts:24]
   ↳ Everything a dictionary query can name.
  └─> AttributesService.findAll(): GraphQLData<DictionaryAttributesEntity> [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.service.ts:54]
     ↳ Every row and limit, `means` offered on translation when set up.
    └─> AttributesService.isMeaningOffered(): boolean [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.service.ts:45]
       ↳ Whether the service that reads meanings is set up.
      └─> AttributesService.every(…)(name: string): boolean [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.service.ts:46]
```

**33. `LibraryResolver.libraryFacets`** — depth 4 · decorated-method

```text
🚀 LibraryResolver.libraryFacets(): Promise<LibraryFacetsType> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:59]
   ↳ The distinct provinces, inscription types, and materials in the data.
  └─> LibraryService.listLibraryFacets(): Promise<LibraryFacetsRecord> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:364]
     ↳ The values present in the data for the province, type, and material filters.
    └─> LibraryService.facetValues(…): Promise<LibraryFacetValueRecord[]> [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:176]
       ↳ The distinct non-null values of one indexed Text column with their counts, sorted by value.
      └─> LibraryService.map(…)(row: { count: string; value: string; }): { count: number; value: string; } [projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:187]
```

**34. `DictionaryMapService.read`** — depth 4 · orphan-root

```text
🚀 DictionaryMapService.read(slug: string): QuerySqlStorage | undefined [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:129]
  └─> DictionaryMapService.flagsOf(slug: string, column: DictionaryColumn): QuerySqlStorage [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:42]
     ↳ A category's values, each a comparison with a stored constant.
    └─> DictionaryMapService.termOf({ column, table, types }: DictionaryColumn): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:86]
       ↳ A column's term, null for a lemma whose inflection has none.
      └─> DictionaryMapService.map(…)(type: string): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:91]
```

**35. `AuthorsResolver.author`** — depth 3 · decorated-method

```text
🚀 AuthorsResolver.author(arguments_: AuthorArguments): Promise<AuthorType | null> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:53]
   ↳ Finds an author by ID or slug.
  └─> AuthorsService.findAuthorByLookup(id?: null | string, slug?: null | string): Promise<Author | null> [projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.service.ts:42]
     ↳ Finds an author by id or slug.
    └─> AuthorQueriesService.findAuthorByLookup(id?: null | string, slug?: null | string): Promise<Author | null> [projects/lexico/lexico-api/src/modules/literature/modules/authors/modules/author-queries/author-queries.service.ts:36]
       ↳ Finds an author by id or slug.
```

**36. `flatMap(…)`** — depth 3 · orphan-root

```text
🚀 flatMap(…)(…): { searchOperator?: ConditionOperator | null | undefined; count?: null | number | undefined | undefined; defaultFilter?: { operator: ConditionOperator; values: string[]; } | null | undefined; ... 22 more ...; slug: string; }[] [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:357]
  └─> map(…)(…): { searchOperator?: ConditionOperator | null | undefined; count?: null | number | undefined | undefined; defaultFilter?: { operator: ConditionOperator; values: string[]; } | null | undefined; ... 22 more ...; slug: string; } [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:358]
    └─> rowOf(…): { searchOperator?: ConditionOperator | null | undefined; count?: null | number | undefined | undefined; defaultFilter?: { operator: ConditionOperator; values: string[]; } | null | undefined; ... 22 more ...; slug: string; } [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:142]
       ↳ A row, allowing what its uses say.
```

**37. `LiteratureRelationsPagingService.cacheKeyFn`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsPagingService.cacheKeyFn(request: ConnectionRequest): string [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:336]
  └─> LiteratureRelationsPagingService.toRequestKey(request: ConnectionRequest): string [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:240]
     ↳ Keys one parent's page request, which the loader caches its answer under.
    └─> LiteratureRelationsPagingService.toPaginationKey(pagination: RelationPagination): string [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:229]
       ↳ Keys one page's arguments, so requests asking the same page share a batch.
```

**38. `LiteratureRelationsLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsLoader.anonymous(textIds: readonly string[]): Promise<Text[][]> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:58]
  └─> LiteratureRelationsService.findAncestorTexts(textIds: readonly string[]): Promise<Map<string, Text[]>> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:64]
     ↳ Finds each text's ancestors, root first, with authors, in two statements; a parent cycle stops the chain.
    └─> LiteratureRelationsService.map(…)(link: AncestorLink): string [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:87]
```

**39. `LiteratureRelationsLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsLoader.anonymous(textIds: readonly string[]): Promise<(Text | null)[]> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:82]
  └─> LiteratureRelationsService.findParentTexts(textIds: readonly string[]): Promise<Map<string, null | Text>> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:108]
     ↳ Finds each text's parent text, with that parent's author, in one statement: null for a top-level text, and absent for…
    └─> LiteratureRelationsService.map(…)(text: Text): [string, Text | null] [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:119]
```

**40. `LiteratureRelationsLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 LiteratureRelationsLoader.anonymous(textIds: readonly string[]): Promise<TextSiblings[]> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:92]
  └─> LiteratureRelationsService.findSiblingTexts(textIds: readonly string[]): Promise<Map<string, TextSiblings>> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:123]
     ↳ Finds each text's previous and next sibling in two statements; null at either end and for top-level texts.
    └─> LiteratureRelationsService.flatMap(…)(this: undefined, neighbor: SiblingNeighbors): (string | null)[] [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:145]
```

**41. `WordLinkLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 WordLinkLoader.anonymous(wordFormIds: readonly string[]): Promise<(Error | Word)[]> [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:32]
  └─> WordLinkLoader.loadWords(…): (Error | Word)[] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:52]
     ↳ Orders a batch's words by requested link ID, with an error for any link that no longer resolves.
    └─> WordLinkLoader.map(…)(link: { readonly id: string; readonly word: Word; }): [string, Word] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:56]
```

**42. `WordLinkLoader.anonymous`** — depth 3 · orphan-root

```text
🚀 WordLinkLoader.anonymous(wordLexemeIds: readonly string[]): Promise<(Error | Word)[]> [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:40]
  └─> WordLinkLoader.loadWords(…): (Error | Word)[] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:52]
     ↳ Orders a batch's words by requested link ID, with an error for any link that no longer resolves.
    └─> WordLinkLoader.map(…)(link: { readonly id: string; readonly word: Word; }): [string, Word] [projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:56]
```

**43. `HealthResolver.health`** — depth 2 · decorated-method

```text
🚀 HealthResolver.health(): boolean [projects/lexico/lexico-api/src/modules/health/health.resolver.ts:22]
   ↳ Health check query.
  └─> HealthService.isHealthy(): boolean [projects/lexico/lexico-api/src/modules/health/health.service.ts:23]
     ↳ Returns true if the service is operational.
```

**44. `transform(…)`** — depth 2 · orphan-root

```text
🚀 transform(…)(origins: string): string[] [projects/lexico/lexico-api/src/lexico-api.constants.ts:16]
  └─> filter(…)(origin: string): boolean [projects/lexico/lexico-api/src/lexico-api.constants.ts:20]
```

**45. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): { searchOperator?: ConditionOperator | null | undefined; count?: null | number | undefined | undefined; defaultFilter?: { operator: ConditionOperator; values: string[]; } | null | undefined; ... 22 more ...; slug: string; } [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:336]
  └─> rowOf(…): { searchOperator?: ConditionOperator | null | undefined; count?: null | number | undefined | undefined; defaultFilter?: { operator: ConditionOperator; values: string[]; } | null | undefined; ... 22 more ...; slug: string; } [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:142]
     ↳ A row, allowing what its uses say.
```

**46. `map(…)`** — depth 2 · orphan-root

```text
🚀 map(…)(…): { searchOperator?: ConditionOperator | null | undefined; count?: null | number | undefined | undefined; defaultFilter?: { operator: ConditionOperator; values: string[]; } | null | undefined; ... 22 more ...; slug: string; } [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:337]
  └─> filter(…)(candidate: DictionaryAttributeDefinition): boolean [projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:340]
```

**47. `DictionaryTiersService.condition`** — depth ≥ 2 · orphan-root

```text
🚀 DictionaryTiersService.condition(column: string): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:165]
  └─> DictionaryTiersService.escapePattern(text: string): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:52]
     ↳ Text with `like`'s wildcards made plain.
```

**48. `DictionaryTiersService.condition`** — depth 2 · orphan-root

```text
🚀 DictionaryTiersService.condition(column: string): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:187]
  └─> DictionaryTiersService.within(column: string): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:182]
```

**49. `DictionaryTiersService.condition`** — depth ≥ 2 · orphan-root

```text
🚀 DictionaryTiersService.condition(): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:199]
  └─> DictionaryTiersService.sharesStem(words: string): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:73]
     ↳ Whether a translation holds the stems of a bound text's words.
```

**50. `DictionaryTiersService.condition`** — depth 2 · orphan-root

```text
🚀 DictionaryTiersService.condition(): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:216]
  └─> DictionaryTiersService.sharesStem(words: string): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:73]
     ↳ Whether a translation holds the stems of a bound text's words.
```

**51. `DictionaryMapService.columnOf`** — depth 2 · orphan-root

```text
🚀 DictionaryMapService.columnOf(value: string): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:49]
  └─> DictionaryMapService.find(…)(candidate: DictionaryOptionDefinition<string>): boolean [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:50]
```

**52. `DictionaryMapService.filter`** — depth 2 · orphan-root

```text
🚀 DictionaryMapService.filter(condition: QuerySqlCondition): Promise<string> [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:114]
  └─> DictionaryMapService.matchedBy(relation: DictionaryRelation | undefined): string [projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:79]
     ↳ A text condition's lemmas: a semi-join is faster when no score is read.
```

**53. `LiteratureRelationsService.load`** — depth 2 · orphan-root

```text
🚀 LiteratureRelationsService.load(): SelectQueryBuilder<Text> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:175]
  └─> LiteratureRelationsService.selectTexts(): ReturnType<Repository<Text>["createQueryBuilder"]> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:53]
     ↳ Selects texts with their author and parent's author joined in, avoiding per-row lookups.
```

**54. `LiteratureRelationsService.load`** — depth 2 · orphan-root

```text
🚀 LiteratureRelationsService.load(): SelectQueryBuilder<Text> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:218]
  └─> LiteratureRelationsService.selectTexts(): ReturnType<Repository<Text>["createQueryBuilder"]> [projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:53]
     ↳ Selects texts with their author and parent's author joined in, avoiding per-row lookups.
```

**55. `LexemeWordFormLoader.anonymous`** — depth 2 · orphan-root

```text
🚀 LexemeWordFormLoader.anonymous(lexemeIds: readonly string[]): Promise<WordForm[][]> [projects/lexico/lexico-api/src/modules/words/modules/lexeme-word-forms/lexeme-word-form.loader.ts:28]
  └─> LexemeWordFormsService.findWordFormsByLexemeIds(lexemeIds: readonly string[]): Promise<WordForm[]> [projects/lexico/lexico-api/src/modules/words/modules/lexeme-word-forms/lexeme-word-forms.service.ts:34]
     ↳ Finds the word-form links of the given lexemes in one query, skipping soft-deleted words and forms.
```

**56. `bootstrap`** — depth 2 · orphan-root

```text
🚀 bootstrap(): Promise<void> [projects/lexico/lexico-api/src/lexico-api.ts:17]
   ↳ Boots the GraphQL API with its CORS options and health probes.
  └─> CorsService.getOptions(origins: string[], options?: Pick<CorsOptions, "maxAge">): CorsOptions [projects/common/interface/src/modules/cors/cors.service.ts:26]
     ↳ CORS options for the allowed origins: `*` allows all, an empty list none. `maxAge` is a preflight's lifetime in seconds.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DictionaryTextService.tiersOf` | 8 | `DictionaryTextService.map(…)`, `DictionaryTiersService.literalTier`, `DictionaryTextService.flatMap(…)`, `DictionaryTextService.flatMap(…)`, `DictionaryTextService.map(…)`, `DictionaryTextService.flatMap(…)`, `DictionaryTextService.map(…)`, `DictionaryTextService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:213` |
| `LexemesService.toLexemeRelations` | 8 | `LexemesService.mapRelationConnection(…)`, `GraphqlServerService.mapRelationConnection`, `LexemesService.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation`, `LexemesService.mapRelationConnection(…)`, `LexemesService.mapNullableRelationConnection(…)`, `GraphqlServerService.mapNullableRelationConnection`, `LexemesService.mapNullableRelationConnection(…)` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:41` |
| `LibraryService.authorScope` | 8 | `authorFilterClause`, `orClauses`, `matchAuthorClause`, `LibraryService.existsText`, `matchTextClause`, `hasTextFilters`, `textScopeClause`, `andClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:103` |

<details>
<summary>311 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `LibraryService.listLibraryPage` | 8 | `LibraryQueryService.searchPatternsOf`, `LibraryService.authorScope`, `LibraryService.authorQuery`, `LibraryService.orderedAuthors`, `LibraryService.map(…)`, `LibraryService.countWorks`, `LibraryService.loadWorks`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:374` |
| `DictionaryRequestsService.sortsOf` | 7 | `AttributesService.findAll`, `DictionaryRequestsService.flatMap(…)`, `DictionaryRequestsService.some(…)`, `AttributesService.refusalOf`, `DictionaryErrorsService.notFound`, `DictionaryRequestsService.filter(…)`, `DictionaryErrorsService.badInput` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service.ts:145` |
| `DictionaryRequestsService.read` | 7 | `DictionaryRequestsService.parse`, `DictionaryRequestsService.asLevels`, `DictionaryErrorsService.notFound`, `DictionaryRequestsService.levelsOf`, `DictionaryRequestsService.pathOf`, `DictionaryRequestsService.sortsOf`, `QueryRootsService.expandRootFilters` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service.ts:185` |
| `DictionaryFilteringService.readCondition` | 7 | `DictionaryFilteringService.find(…)`, `AttributesService.findAll`, `DictionaryErrorsService.notFound`, `DictionaryErrorsService.badInput`, `DictionaryFilteringService.readOptions`, `DictionaryTextService.queriesOf`, `DictionaryFilteringService.askFor` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:79` |
| `PaginationService.paginateQuery` | 7 | `PaginationService.readCount`, `PaginationService.readPage`, `PaginationService.readCursorId`, `PaginationService.slicePage`, `PaginationService.loadInOrder`, `GraphqlServerService.createConnection`, `PaginationService.map(…)` | `projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:154` |
| `LiteratureMappingService.toTokenType` | 7 | `GraphqlServerService.toDeletableFields`, `LiteratureMappingService.mapRelation(…)`, `GraphqlServerService.mapRelation`, `LiteratureMappingService.mapRelation(…)`, `LiteratureMappingService.mapRelation(…)`, `LiteratureMappingService.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:102` |
| `DictionaryTextService.relationsOf` | 6 | `DictionaryTextService.writer`, `DictionaryTextService.map(…)`, `DictionaryTextService.map(…)`, `DictionaryTextService.queryText`, `DictionaryTextService.map(…)`, `DictionaryTextService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:337` |
| `DictionaryFilteringService.readOptions` | 6 | `AttributesService.headingOptionsOf`, `DictionaryFilteringService.filter(…)`, `DictionaryFilteringService.filter(…)`, `DictionaryFilteringService.some(…)`, `AttributesService.refusalOf`, `DictionaryErrorsService.notFound` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:147` |
| `DictionaryFilteringService.prepare` | 5 | `DictionaryFilteringService.readTree`, `DictionaryFilteringService.relationsOf`, `DictionaryFilteringService.mapOf(…)`, `DictionaryMapService.mapOf`, `DictionaryFilteringService.scoresOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:280` |
| `DictionaryRankingService.rank` | 5 | `DictionaryFilteringService.prepare`, `DictionaryRankingService.map(…)`, `QuerySqlPageService.compilePage`, `DictionaryRankingService.sortingOf`, `AnalyticalIngestService.query` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-ranking/dictionary-ranking.service.ts:46` |
| `DictionarySelectionService.selectionOf` | 5 | `DictionarySelectionService.map(…)`, `DictionarySelectionService.filter(…)`, `AttributesService.findAll`, `AttributesService.refusalOf`, `DictionaryErrorsService.notFound` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-selection/dictionary-selection.service.ts:90` |
| `DictionaryLemmasService.rankedLemmasOf` | 5 | `DictionaryLemmasService.flatMap(…)`, `DictionarySelectionService.lemmasOf`, `DictionaryLemmasService.some(…)`, `DictionaryTextService.hostsOf`, `DictionaryLemmasService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/dictionary-lemmas.service.ts:85` |
| `DictionaryLevelsService.rowsOf` | 5 | `DictionaryFilteringService.prepare`, `DictionaryLevelsService.map(…)`, `QuerySqlLevelService.compileLevel`, `DictionaryLevelsService.find(…)`, `AnalyticalIngestService.query` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-levels/dictionary-levels.service.ts:44` |
| `DictionaryLevelsService.level` | 5 | `DictionaryRequestsService.read`, `DictionaryFilteringService.check`, `DictionaryLevelsService.rowsOf`, `AttributesService.headingOptionsOf`, `DictionaryLevelsService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-levels/dictionary-levels.service.ts:82` |
| `LiteratureMappingService.toTextType` | 5 | `GraphqlServerService.toDeletableFields`, `LiteratureMappingService.mapRelation(…)`, `GraphqlServerService.mapRelation`, `LiteratureMappingService.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:70` |
| `LiteratureResolver.searchLiterature` | 5 | `LiteratureService.searchLiterature`, `LiteratureResolver.mapConnection(…)`, `GraphqlServerService.mapConnection`, `LiteratureResolver.mapConnection(…)`, `LiteratureResolver.mapConnection(…)` | `projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:32` |
| `LiteratureRelationsPagingService.paginateQueryByParent` | 5 | `PaginationService.readCount`, `LiteratureRelationsPagingService.findCursorPositions`, `LiteratureRelationsPagingService.countPartitions`, `LiteratureRelationsPagingService.loadPartitionPages`, `LiteratureRelationsPagingService.assembleConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:345` |
| `LiteratureRelationsLoader.constructor` | 5 | `LiteratureRelationsLoader.createConnectionLoader(…)`, `LiteratureRelationsPagingService.createConnectionLoader`, `LiteratureRelationsLoader.createConnectionLoader(…)`, `LiteratureRelationsLoader.createConnectionLoader(…)`, `LiteratureRelationsLoader.createConnectionLoader(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:22` |
| `textFilterClause` | 5 | `hasValues`, `sqlClause`, `overlapClauses`, `boundedClauses`, `andClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:143` |
| `textScopeClause` | 5 | `orClauses`, `matchAuthorClause`, `matchTextClause`, `andClauses`, `textFilterClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:194` |
| `LibraryService.loadWorks` | 5 | `LibraryQueryService.searchPatternsOf`, `LibraryService.scopedTexts`, `textOrderSql`, `LibraryService.loadRecords`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:237` |
| `DictionaryTextService.encliticsOf` | 4 | `DictionaryTextService.flatMap(…)`, `DictionaryTextService.some(…)`, `DictionaryTextService.isScoring`, `DictionaryTextService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:88` |
| `DictionaryTextService.flatMap(…)` | 4 | `DictionaryTextService.toLatin`, `DictionaryTextService.similarTiers`, `DictionaryTiersService.stemTier`, `DictionaryTiersService.translationTier` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:232` |
| `DictionaryTextService.queriesOf` | 4 | `DictionaryTextService.some(…)`, `DictionaryErrorsService.badInput`, `DictionaryTextService.filter(…)`, `DictionaryTextService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:324` |
| `DictionaryRequestsService.headingOf` | 4 | `AttributesService.headingOptionsOf`, `DictionaryRequestsService.some(…)`, `DictionaryErrorsService.notFound`, `AttributesService.refusalOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service.ts:69` |
| `DictionaryRequestsService.levelsOf` | 4 | `AttributesService.findAll`, `DictionaryRequestsService.find(…)`, `AttributesService.refusalOf`, `DictionaryErrorsService.notFound` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service.ts:97` |
| `MeaningService.load` | 4 | `MeaningService.map(…)`, `MeaningService.filter(…)`, `MeaningService.embed`, `MeaningService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:85` |
| `MeaningService.relationsOf` | 4 | `MeaningService.vectorsOf`, `MeaningService.bind`, `MeaningService.map(…)`, `MeaningService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:155` |
| `DictionaryFilteringService.scoresOf` | 4 | `QuerySqlFilterService.compileFilter`, `DictionaryFilteringService.bestOf`, `DictionaryFilteringService.map(…)`, `DictionaryFilteringService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:222` |
| `DictionaryLemmasService.lemmas` | 4 | `DictionaryRequestsService.read`, `DictionarySelectionService.selectionOf`, `DictionaryRankingService.rank`, `DictionaryLemmasService.rankedLemmasOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/dictionary-lemmas.service.ts:117` |
| `LiteratureSearchService.searchLiterature` | 4 | `PaginationService.createEmptyConnection`, `AuthorsService.searchAuthors`, `TextsService.searchTexts`, `LinesService.searchLines` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-search/literature-search.service.ts:36` |
| `WordsService.toWordType` | 4 | `GraphqlServerService.toDeletableFields`, `WordsService.mapRelationConnection(…)`, `GraphqlServerService.mapRelationConnection`, `WordsService.mapRelationConnection(…)` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:56` |
| `LiteratureMappingService.toLineType` | 4 | `GraphqlServerService.toDeletableFields`, `LiteratureMappingService.mapRelation(…)`, `GraphqlServerService.mapRelation`, `LiteratureMappingService.mapRelation(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:54` |
| `LiteratureRelationsService.findSiblingTexts` | 4 | `LiteratureRelationsService.flatMap(…)`, `LiteratureRelationsService.filter(…)`, `LiteratureRelationsService.map(…)`, `LiteratureRelationsService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:123` |
| `authorFilterClause` | 4 | `hasValues`, `sqlClause`, `overlapClauses`, `andClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:35` |
| `LibraryService.authorOrderKey` | 4 | `sqlClause`, `sortColumnSql`, `textScopeClause`, `firstTextAggregate` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:72` |
| `LibraryService.orderedAuthors` | 4 | `LibraryService.authorQuery`, `LibraryService.authorOrderKey`, `orderDirection`, `LibraryService.some(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:280` |
| `LibraryService.listLibraryChildren` | 4 | `LibraryQueryService.searchPatternsOf`, `LibraryService.base`, `LibraryService.loadRecords`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:331` |
| `WordCandidatesService.findCandidatesForToken` | 4 | `WordCandidatesService.findWordFormsForToken`, `WordCandidatesService.findWordLexemesForToken`, `WordCandidatesService.toWordCandidates`, `WordCandidatesService.toHeadwordCandidates` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:94` |
| `DictionaryTiersService.literalTier` | 3 | `DictionaryTiersService.map(…)`, `DictionaryTiersService.tier`, `DictionaryTiersService.literalScore` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:125` |
| `DictionaryTiersService.similarTier` | 3 | `DictionaryTiersService.tier`, `DictionaryTiersService.score`, `DictionaryTiersService.columnOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:173` |
| `DictionaryTextService.compileHosts` | 3 | `DictionaryTextService.encliticsOf`, `DictionaryTextService.writer`, `DictionaryTextService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:62` |
| `DictionaryTextService.hostsOf` | 3 | `DictionaryTextService.compileHosts`, `DictionaryTextService.queryText`, `DictionaryTextService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:299` |
| `DictionaryRequestsService.pathOf` | 3 | `DictionaryRequestsService.map(…)`, `DictionaryRequestsService.some(…)`, `DictionaryErrorsService.badInput` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service.ts:129` |
| `DictionaryMapService.flagsOf` | 3 | `DictionaryMapService.find(…)`, `DictionaryMapService.termOf`, `DictionaryMapService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:42` |
| `DictionaryMapService.mapOf` | 3 | `DictionaryMapService.flatMap(…)`, `DictionaryMapService.map(…)`, `DictionaryMapService.joinsOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:102` |
| `MeaningService.vectorsOf` | 3 | `MeaningService.load`, `MeaningService.filter(…)`, `MeaningService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:133` |
| `MeaningService.map(…)` | 3 | `MeaningService.map(…)`, `MeaningService.map(…)`, `QuerySqlBinder.with` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:184` |
| `DictionaryFilteringService.readNode` | 3 | `DictionaryFilteringService.flatMap(…)`, `DictionaryFilteringService.readCondition`, `DictionaryErrorsService.badInput` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:113` |
| `DictionaryFilteringService.relationsOf` | 3 | `DictionaryTextService.relationsOf`, `DictionaryFilteringService.map(…)`, `MeaningService.relationsOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:193` |
| `DictionaryLemmasService.matchOf` | 3 | `SearchMatchingService.toLatinMatchSource`, `SearchMatchingService.toEnglishMatchSource`, `SearchMatchingService.fuzzyScoreToDistance` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/dictionary-lemmas.service.ts:51` |
| `PaginationService.loadInOrder` | 3 | `PaginationService.map(…)`, `PaginationService.map(…)`, `PaginationService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:40` |
| `WordFormsService.toWordFormType` | 3 | `GraphqlServerService.toDeletableFields`, `WordFormsService.mapRelation(…)`, `GraphqlServerService.mapRelation` | `projects/lexico/lexico-api/src/modules/words/modules/word-forms/word-forms.service.ts:54` |
| `WordLexemesService.toWordLexemeType` | 3 | `GraphqlServerService.toDeletableFields`, `WordLexemesService.mapRelation(…)`, `GraphqlServerService.mapRelation` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:54` |
| `LiteratureRelationsPagingService.countPartitions` | 3 | `LiteratureRelationsPagingService.windowCondition`, `LiteratureRelationsPagingService.toRowKey`, `LiteratureRelationsPagingService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:82` |
| `LiteratureRelationsPagingService.findCursorPositions` | 3 | `PaginationService.readCursorId`, `LiteratureRelationsPagingService.filter(…)`, `LiteratureRelationsPagingService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:130` |
| `LiteratureRelationsService.findAncestorTexts` | 3 | `LiteratureRelationsService.map(…)`, `LiteratureRelationsService.map(…)`, `LiteratureRelationsService.toSorted(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:64` |
| `AuthorsResolver.authors` | 3 | `AuthorsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection`, `AuthorsService.listAuthorsConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:74` |
| `AuthorsResolver.searchAuthors` | 3 | `AuthorsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection`, `AuthorsService.searchAuthors` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:107` |
| `LibraryQueryService.toLibraryAuthorType` | 3 | `LiteratureMappingService.toAuthorType`, `LibraryQueryService.map(…)`, `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:75` |
| `LibraryQueryService.parseLibraryArguments` | 3 | `LibraryQueryService.badInput`, `LibraryQueryService.normalizeSearch`, `LibraryQueryService.normalizeSorts` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:175` |
| `rootScopeClause` | 3 | `andClauses`, `sqlClause`, `orClauses` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:107` |
| `LibraryService.loadRecords` | 3 | `LibraryService.countChildren`, `LibraryService.map(…)`, `LibraryQueryService.matchRangesOf` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:194` |
| `LibraryService.scopedTexts` | 3 | `rootScopeClause`, `textScopeClause`, `LibraryService.existsChild` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:312` |
| `LibraryService.listLibraryWorks` | 3 | `LibraryQueryService.searchPatternsOf`, `LibraryService.countWorks`, `LibraryService.loadWorks` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:423` |
| `LibraryResolver.library` | 3 | `LibraryQueryService.toLibraryPageType`, `LibraryService.listLibraryPage`, `LibraryQueryService.parseLibraryArguments` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:35` |
| `LibraryResolver.libraryChildren` | 3 | `LibraryQueryService.toLibraryTextsPageType`, `LibraryService.listLibraryChildren`, `LibraryQueryService.parseLibraryChildrenArguments` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:47` |
| `LibraryResolver.libraryWorks` | 3 | `LibraryQueryService.toLibraryTextsPageType`, `LibraryService.listLibraryWorks`, `LibraryQueryService.parseLibraryArguments` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:68` |
| `LinesResolver.lines` | 3 | `LinesService.listLinesConnection`, `LinesResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:53` |
| `LinesResolver.searchLines` | 3 | `LinesService.searchLines`, `LinesResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:71` |
| `TextsResolver.searchTexts` | 3 | `TextsService.searchTexts`, `TextsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:112` |
| `TextsResolver.texts` | 3 | `TextsService.listTextsConnection`, `TextsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:148` |
| `WordCandidatesService.toHeadwordCandidates` | 3 | `WordCandidatesService.map(…)`, `WordCandidatesService.map(…)`, `WordCandidatesService.filter(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:133` |
| `TokensResolver.tokens` | 3 | `TokensService.listTokensForLineConnection`, `TokensResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.resolver.ts:36` |
| `transform(…)` | 2 | `filter(…)`, `map(…)` | `projects/lexico/lexico-api/src/lexico-api.constants.ts:16` |
| `map(…)` | 2 | `filter(…)`, `rowOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:337` |
| `AttributesService.findAll` | 2 | `AttributesService.isMeaningOffered`, `AttributesService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.service.ts:54` |
| `AttributesService.refusalOf` | 2 | `AttributesService.some(…)`, `DictionaryErrorsService.badInput` | `projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.service.ts:85` |
| `DictionaryTiersService.literalScore` | 2 | `DictionaryTiersService.columnOf`, `DictionaryTiersService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:57` |
| `DictionaryTiersService.translationTier` | 2 | `DictionaryTiersService.columnOf`, `DictionaryTiersService.tier` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:206` |
| `DictionaryTextService.flatMap(…)` | 2 | `SearchMatchingService.decomposeEnclitic`, `DictionaryTextService.toLatin` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:102` |
| `DictionaryTextService.matchedSelect` | 2 | `DictionaryTextService.column`, `DictionaryTextService.score` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:130` |
| `DictionaryTextService.queryText` | 2 | `DictionaryTextService.transaction(…)`, `DictionaryErrorsService.badInput` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:169` |
| `DictionaryTextService.similarTiers` | 2 | `SearchMatchingService.maximumFuzzyDistance`, `DictionaryTiersService.similarTier` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:195` |
| `DictionaryTextService.map(…)` | 2 | `DictionaryTextService.flatMap(…)`, `DictionaryTextService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:344` |
| `DictionaryTextService.map(…)` | 2 | `QuerySqlBinder.with`, `DictionaryTextService.matchedSelect` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:378` |
| `DictionaryRequestsService.parse` | 2 | `DictionaryErrorsService.badInput`, `DictionaryRequestsService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service.ts:115` |
| `DictionaryRequestsService.flatMap(…)` | 2 | `DictionaryRequestsService.map(…)`, `QueryRootsService.expandRoots` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service.ts:148` |
| `DictionaryMapService.columnOf` | 2 | `DictionaryMapService.find(…)`, `DictionaryErrorsService.notFound` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:49` |
| `MeaningService.embed` | 2 | `InferenceService.embedOnce`, `MeaningService.some(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:55` |
| `MeaningService.share` | 2 | `MeaningService.finally(…)`, `MeaningService.then(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:120` |
| `MeaningService.map(…)` | 2 | `MeaningService.bind`, `QuerySqlBinder.with` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:172` |
| `DictionaryFilteringService.askFor` | 2 | `MeaningService.wordsOf`, `DictionaryTextService.isScoring` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:56` |
| `DictionaryRankingService.sortingOf` | 2 | `DictionaryRankingService.filter(…)`, `DictionaryRankingService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-ranking/dictionary-ranking.service.ts:82` |
| `LexemesService.toLexemeType` | 2 | `GraphqlServerService.toDeletableFields`, `LexemesService.toLexemeRelations` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:85` |
| `DictionarySelectionService.lemmasOf` | 2 | `DictionarySelectionService.flatMap(…)`, `DictionarySelectionService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-selection/dictionary-selection.service.ts:68` |
| `LexemesResolver.lexeme` | 2 | `LexemesService.findById`, `LexemesService.toLexemeType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:27` |
| `LexemesResolver.lexemes` | 2 | `LexemesService.findByIds`, `LexemesResolver.map(…)` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:42` |
| `DictionaryLevelsService.flatMap(…)` | 2 | `DictionaryLevelsService.map(…)`, `DictionaryLevelsService.filter(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-levels/dictionary-levels.service.ts:100` |
| `PaginationService.map(…)` | 2 | `GraphqlServerService.createEdge`, `GraphqlServerService.toCursor` | `projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:173` |
| `PaginationService.readCursorId` | 2 | `GraphqlServerService.fromCursorSafe`, `GraphqlServerService.toCursor` | `projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:193` |
| `AuthorQueriesService.searchAuthors` | 2 | `PaginationService.createEmptyConnection`, `PaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/modules/author-queries/author-queries.service.ts:50` |
| `LineQueriesService.searchLines` | 2 | `PaginationService.createEmptyConnection`, `PaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/modules/line-queries/line-queries.service.ts:36` |
| `LinesService.listLinesConnection` | 2 | `PaginationService.createEmptyConnection`, `PaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.service.ts:44` |
| `TextQueriesService.searchTexts` | 2 | `PaginationService.createEmptyConnection`, `PaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/text-queries/text-queries.service.ts:62` |
| `WordLookupsService.findByDataList` | 2 | `WordLookupsService.map(…)`, `WordLookupsService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/words/modules/word-lookups/word-lookups.service.ts:44` |
| `LiteratureRelationsPagingService.assembleConnection` | 2 | `GraphqlServerService.createConnection`, `LiteratureRelationsPagingService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:49` |
| `LiteratureRelationsPagingService.map(…)` | 2 | `GraphqlServerService.createEdge`, `GraphqlServerService.toCursor` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:66` |
| `LiteratureRelationsPagingService.loadPartitionPages` | 2 | `LiteratureRelationsPagingService.windowCondition`, `LiteratureRelationsPagingService.pageCondition` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:165` |
| `LiteratureRelationsPagingService.anonymous` | 2 | `LiteratureRelationsPagingService.toPaginationKey`, `LiteratureRelationsPagingService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:301` |
| `LiteratureRelationsPagingService.map(…)` | 2 | `LiteratureRelationsPagingService.map(…)`, `PaginationService.createEmptyConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:321` |
| `LiteratureRelationsLoader.anonymous` | 2 | `LiteratureRelationsService.findAncestorTexts`, `LiteratureRelationsLoader.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:58` |
| `LiteratureRelationsLoader.anonymous` | 2 | `LiteratureRelationsService.findParentTexts`, `LiteratureRelationsLoader.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:82` |
| `LiteratureRelationsLoader.anonymous` | 2 | `LiteratureRelationsService.findSiblingTexts`, `LiteratureRelationsLoader.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:92` |
| `AuthorsResolver.author` | 2 | `AuthorsService.findAuthorByLookup`, `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:53` |
| `AuthorsResolver.resolveAuthorTexts` | 2 | `AuthorsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:88` |
| `LibraryQueryService.toLibraryTextType` | 2 | `LibraryQueryService.map(…)`, `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:85` |
| `LibraryQueryService.parseLibraryChildrenArguments` | 2 | `LibraryQueryService.badInput`, `LibraryQueryService.normalizeSearch` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:195` |
| `hasTextFilters` | 2 | `hasValues`, `hasRange` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:58` |
| `matchTextClause` | 2 | `map(…)`, `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:79` |
| `textOrderSql` | 2 | `map(…)`, `filter(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:183` |
| `map(…)` | 2 | `sortColumnSql`, `orderDirection` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:187` |
| `overlapClauses` | 2 | `hasRange`, `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:255` |
| `LibraryService.countWorks` | 2 | `LibraryService.scopedTexts`, `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:137` |
| `LexemeWordFormLoader.anonymous` | 2 | `LexemeWordFormsService.findWordFormsByLexemeIds`, `LexemeWordFormLoader.map(…)` | `projects/lexico/lexico-api/src/modules/words/modules/lexeme-word-forms/lexeme-word-form.loader.ts:28` |
| `LexemeWordFormResolver.wordForms` | 2 | `LexemeWordFormResolver.mapRelationConnection(…)`, `GraphqlServerService.mapRelationConnection` | `projects/lexico/lexico-api/src/modules/words/modules/lexeme-word-forms/lexeme-word-form.resolver.ts:45` |
| `WordLinkLoader.anonymous` | 2 | `WordLinkLoader.loadWords`, `WordFormsService.findWordFormsByIds` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:32` |
| `WordLinkLoader.anonymous` | 2 | `WordLinkLoader.loadWords`, `WordLexemesService.findWordLexemesByIds` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:40` |
| `WordLinkLoader.loadWords` | 2 | `WordLinkLoader.map(…)`, `WordLinkLoader.map(…)` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-link.loader.ts:52` |
| `WordsResolver.word` | 2 | `WordsService.findByData`, `WordsService.toWordType` | `projects/lexico/lexico-api/src/modules/words/words.resolver.ts:27` |
| `WordsResolver.words` | 2 | `WordsService.findByDataList`, `WordsResolver.map(…)` | `projects/lexico/lexico-api/src/modules/words/words.resolver.ts:42` |
| `LinesResolver.tokensForLine` | 2 | `LinesResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:92` |
| `TextsNavigationService.findNextText` | 2 | `TextsNavigationService.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:42` |
| `TextsNavigationService.findPreviousText` | 2 | `TextsNavigationService.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:53` |
| `TextsResolver.childTexts` | 2 | `TextsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:56` |
| `TextsResolver.linesForText` | 2 | `TextsResolver.mapConnection(…)`, `GraphqlServerService.mapConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:74` |
| `TextsResolver.parentText` | 2 | `TextsResolver.mapNullableRelation(…)`, `GraphqlServerService.mapNullableRelation` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:91` |
| `TextsResolver.text` | 2 | `TextsService.findTextByLookup`, `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:129` |
| `WordCandidatesService.map(…)` | 2 | `WordCandidatesService.describeForm`, `WordCandidatesService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:157` |
| `bootstrap` | 2 | `CorsService.getOptions`, `registerShutdownHandler(…)` | `projects/lexico/lexico-api/src/lexico-api.ts:17` |
| `map(…)` | 1 | `rowOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:336` |
| `flatMap(…)` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:357` |
| `map(…)` | 1 | `rowOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.constants.ts:358` |
| `AttributesService.isMeaningOffered` | 1 | `AttributesService.every(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.service.ts:45` |
| `AttributesService.headingOptionsOf` | 1 | `AttributesService.find(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.service.ts:74` |
| `AttributesResolver.attributes` | 1 | `AttributesService.findAll` | `projects/lexico/lexico-api/src/modules/dictionary/modules/attributes/attributes.resolver.ts:24` |
| `DictionaryTiersService.map(…)` | 1 | `DictionaryTiersService.escapePattern` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:65` |
| `DictionaryTiersService.tier` | 1 | `DictionaryTiersService.columnOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:78` |
| `DictionaryTiersService.encliticTier` | 1 | `DictionaryTiersService.tier` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:108` |
| `DictionaryTiersService.map(…)` | 1 | `DictionaryTiersService.escapePattern` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:134` |
| `DictionaryTiersService.matchTier` | 1 | `DictionaryTiersService.tier` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:147` |
| `DictionaryTiersService.condition` | 1 | `DictionaryTiersService.escapePattern` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:165` |
| `DictionaryTiersService.condition` | 1 | `DictionaryTiersService.within` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:187` |
| `DictionaryTiersService.stemTier` | 1 | `DictionaryTiersService.tier` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:197` |
| `DictionaryTiersService.condition` | 1 | `DictionaryTiersService.sharesStem` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:199` |
| `DictionaryTiersService.condition` | 1 | `DictionaryTiersService.sharesStem` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service.ts:216` |
| `DictionaryTextService.map(…)` | 1 | `DictionaryTextService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:71` |
| `DictionaryTextService.map(…)` | 1 | `DictionaryTiersService.literalTier` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:72` |
| `DictionaryTextService.flatMap(…)` | 1 | `DictionaryTextService.encliticsOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:94` |
| `DictionaryTextService.filterTables` | 1 | `DictionaryTextService.path` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:112` |
| `DictionaryTextService.column` | 1 | `QuerySqlBinder.bind` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:140` |
| `DictionaryTextService.score` | 1 | `DictionaryTextService.column` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:142` |
| `DictionaryTextService.matchesSelect` | 1 | `DictionaryTextService.joinedScores` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:151` |
| `DictionaryTextService.map(…)` | 1 | `DictionaryTextService.toLatin` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:218` |
| `DictionaryTextService.flatMap(…)` | 1 | `SearchMatchingService.decomposeEnclitic` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:249` |
| `DictionaryTextService.flatMap(…)` | 1 | `DictionaryTextService.similarTiers` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:258` |
| `DictionaryTextService.map(…)` | 1 | `DictionaryTiersService.matchTier` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:260` |
| `DictionaryTextService.map(…)` | 1 | `DictionaryTiersService.encliticTier` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:267` |
| `DictionaryTextService.toLatin` | 1 | `MacronsService.removeMacrons` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:275` |
| `DictionaryTextService.writer` | 1 | `DictionaryTextService.filterTables` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:280` |
| `DictionaryTextService.filter(…)` | 1 | `DictionaryTextService.toLatin` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:333` |
| `DictionaryTextService.flatMap(…)` | 1 | `DictionaryTextService.tiersOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:349` |
| `DictionaryTextService.map(…)` | 1 | `DictionaryTextService.matchesSelect` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service.ts:366` |
| `DictionaryRequestsService.asLevels` | 1 | `QueryRootsService.expandRoots` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service.ts:51` |
| `DictionaryRequestsService.map(…)` | 1 | `DictionaryRequestsService.headingOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service.ts:133` |
| `DictionaryMapService.joinsOf` | 1 | `DictionaryMapService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:66` |
| `DictionaryMapService.termOf` | 1 | `DictionaryMapService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:86` |
| `DictionaryMapService.filter` | 1 | `DictionaryMapService.matchedBy` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:114` |
| `DictionaryMapService.read` | 1 | `DictionaryMapService.flagsOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service.ts:129` |
| `MeaningService.map(…)` | 1 | `MeaningService.share` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:144` |
| `MeaningService.bind` | 1 | `QuerySqlBinder.bind` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:167` |
| `MeaningService.wordsOf` | 1 | `MeaningService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:205` |
| `MeaningService.map(…)` | 1 | `MacronsService.removeMacrons` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service.ts:207` |
| `DictionaryFilteringService.flatMap(…)` | 1 | `DictionaryFilteringService.readNode` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:122` |
| `DictionaryFilteringService.readTree` | 1 | `DictionaryFilteringService.readNode` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:177` |
| `DictionaryFilteringService.check` | 1 | `DictionaryFilteringService.readTree` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service.ts:272` |
| `DictionaryRankingService.flatMap(…)` | 1 | `DictionaryRankingService.map(…)` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-ranking/dictionary-ranking.service.ts:86` |
| `FormsService.toNonFiniteFormType` | 1 | `FormsService.toVerbalNounFormType` | `projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.service.ts:45` |
| `FormsService.toFormType` | 1 | `FormsService.toNonFiniteFormType` | `projects/lexico/lexico-api/src/modules/lexemes/modules/forms/forms.service.ts:94` |
| `InflectionsService.toInflectionType` | 1 | `InflectionsService.toInvariableInflectionType` | `projects/lexico/lexico-api/src/modules/lexemes/modules/inflections/inflections.service.ts:72` |
| `LexemeDetailsService.toPrincipalPartType` | 1 | `GraphqlServerService.toDeletableFields` | `projects/lexico/lexico-api/src/modules/lexemes/modules/lexeme-details/lexeme-details.service.ts:37` |
| `LexemeDetailsService.toPronunciationType` | 1 | `GraphqlServerService.toDeletableFields` | `projects/lexico/lexico-api/src/modules/lexemes/modules/lexeme-details/lexeme-details.service.ts:46` |
| `LexemeDetailsService.toTranslationType` | 1 | `GraphqlServerService.toDeletableFields` | `projects/lexico/lexico-api/src/modules/lexemes/modules/lexeme-details/lexeme-details.service.ts:57` |
| `LexemesService.mapRelationConnection(…)` | 1 | `FormsService.toFormType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:47` |
| `LexemesService.mapNullableRelation(…)` | 1 | `InflectionsService.toInflectionType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:51` |
| `LexemesService.mapRelationConnection(…)` | 1 | `LexemeDetailsService.toPrincipalPartType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:55` |
| `LexemesService.mapNullableRelationConnection(…)` | 1 | `LexemeDetailsService.toPronunciationType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:59` |
| `LexemesService.mapNullableRelationConnection(…)` | 1 | `LexemeDetailsService.toTranslationType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:63` |
| `LexemesService.findById` | 1 | `LexemeQueriesService.findById` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:73` |
| `LexemesService.findByIds` | 1 | `LexemeQueriesService.findByIds` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.service.ts:80` |
| `DictionarySelectionService.toLemma` | 1 | `LexemesService.toLexemeType` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-selection/dictionary-selection.service.ts:43` |
| `DictionarySelectionService.map(…)` | 1 | `DictionarySelectionService.toLemma` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-selection/dictionary-selection.service.ts:85` |
| `DictionaryLemmasService.flatMap(…)` | 1 | `DictionaryLemmasService.matchOf` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/dictionary-lemmas.service.ts:97` |
| `DictionaryLemmasResolver.dictionaryLemmas` | 1 | `DictionaryLemmasService.lemmas` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-lemmas/dictionary-lemmas.resolver.ts:26` |
| `LexemesResolver.map(…)` | 1 | `LexemesService.toLexemeType` | `projects/lexico/lexico-api/src/modules/lexemes/lexemes.resolver.ts:50` |
| `DictionaryLevelsResolver.dictionaryLevel` | 1 | `DictionaryLevelsService.level` | `projects/lexico/lexico-api/src/modules/dictionary/modules/dictionary-levels/dictionary-levels.resolver.ts:25` |
| `PaginationService.map(…)` | 1 | `PaginationService.map(…)` | `projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:53` |
| `PaginationService.readPage` | 1 | `PaginationService.selectCursorRow` | `projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:67` |
| `PaginationService.createEmptyConnection` | 1 | `GraphqlServerService.createConnection` | `projects/lexico/lexico-api/src/modules/pagination/pagination.service.ts:142` |
| `AuthorsService.findAuthorByLookup` | 1 | `AuthorQueriesService.findAuthorByLookup` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.service.ts:42` |
| `AuthorsService.listAuthorsConnection` | 1 | `PaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.service.ts:52` |
| `AuthorsService.searchAuthors` | 1 | `AuthorQueriesService.searchAuthors` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.service.ts:66` |
| `LinesService.searchLines` | 1 | `LineQueriesService.searchLines` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.service.ts:86` |
| `TextsService.findTextByLookup` | 1 | `TextQueriesService.findTextByLookup` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.service.ts:42` |
| `TextsService.listTextsConnection` | 1 | `PaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.service.ts:52` |
| `TextsService.searchTexts` | 1 | `TextQueriesService.searchTexts` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.service.ts:83` |
| `LiteratureService.searchLiterature` | 1 | `LiteratureSearchService.searchLiterature` | `projects/lexico/lexico-api/src/modules/literature/literature.service.ts:29` |
| `WordFormsService.mapRelation(…)` | 1 | `FormsService.toFormType` | `projects/lexico/lexico-api/src/modules/words/modules/word-forms/word-forms.service.ts:57` |
| `WordLexemesService.mapRelation(…)` | 1 | `LexemesService.toLexemeType` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexemes.service.ts:59` |
| `WordsService.findByData` | 1 | `WordLookupsService.findByData` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:43` |
| `WordsService.findByDataList` | 1 | `WordLookupsService.findByDataList` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:51` |
| `WordsService.mapRelationConnection(…)` | 1 | `WordFormsService.toWordFormType` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:62` |
| `WordsService.mapRelationConnection(…)` | 1 | `WordLexemesService.toWordLexemeType` | `projects/lexico/lexico-api/src/modules/words/words.service.ts:66` |
| `LiteratureMappingService.toAuthorType` | 1 | `GraphqlServerService.toDeletableFields` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:41` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:57` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:63` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:73` |
| `LiteratureMappingService.mapNullableRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:86` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:105` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toLineType` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:111` |
| `LiteratureMappingService.mapRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:114` |
| `LiteratureMappingService.mapNullableRelation(…)` | 1 | `WordsService.toWordType` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-mapping/literature-mapping.service.ts:117` |
| `LiteratureResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:43` |
| `LiteratureResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toLineType` | `projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:45` |
| `LiteratureResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/literature.resolver.ts:48` |
| `LiteratureRelationsPagingService.toRequestKey` | 1 | `LiteratureRelationsPagingService.toPaginationKey` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:240` |
| `LiteratureRelationsPagingService.windowCondition` | 1 | `LiteratureRelationsPagingService.toRowKey` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:255` |
| `LiteratureRelationsPagingService.createConnectionLoader` | 1 | `LiteratureRelationsPagingService.anonymous` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:294` |
| `LiteratureRelationsPagingService.cacheKeyFn` | 1 | `LiteratureRelationsPagingService.toRequestKey` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/modules/literature-relations-paging/literature-relations-paging.service.ts:336` |
| `LiteratureRelationsService.findParentTexts` | 1 | `LiteratureRelationsService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:108` |
| `LiteratureRelationsService.listChildTextsByParent` | 1 | `LiteratureRelationsPagingService.paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:168` |
| `LiteratureRelationsService.load` | 1 | `LiteratureRelationsService.selectTexts` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:175` |
| `LiteratureRelationsService.listLinesByText` | 1 | `LiteratureRelationsPagingService.paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:187` |
| `LiteratureRelationsService.listTextsByAuthor` | 1 | `LiteratureRelationsPagingService.paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:211` |
| `LiteratureRelationsService.load` | 1 | `LiteratureRelationsService.selectTexts` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:218` |
| `LiteratureRelationsService.listTokensByLine` | 1 | `LiteratureRelationsPagingService.paginateQueryByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.service.ts:233` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listChildTextsByParent` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:29` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listLinesByText` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:36` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listTextsByAuthor` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:40` |
| `LiteratureRelationsLoader.createConnectionLoader(…)` | 1 | `LiteratureRelationsService.listTokensByLine` | `projects/lexico/lexico-api/src/modules/literature/modules/literature-relations/literature-relations.loader.ts:47` |
| `AuthorsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:80` |
| `AuthorsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:97` |
| `AuthorsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/authors/authors.resolver.ts:113` |
| `LibraryQueryService.badInput` | 1 | `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:61` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.toMatchType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:78` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.toLibraryTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:80` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.toMatchType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:88` |
| `LibraryQueryService.escapeLikePattern` | 1 | `LibraryQueryService.replaceAll(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:108` |
| `LibraryQueryService.findMatchRanges` | 1 | `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:113` |
| `LibraryQueryService.matchRangesOf` | 1 | `LibraryQueryService.flatMap(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:133` |
| `LibraryQueryService.flatMap(…)` | 1 | `LibraryQueryService.findMatchRanges` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:137` |
| `LibraryQueryService.normalizeSorts` | 1 | `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:143` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.find(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:150` |
| `LibraryQueryService.searchPatternsOf` | 1 | `LibraryQueryService.escapeLikePattern` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:214` |
| `LibraryQueryService.toLibraryPageType` | 1 | `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:226` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.toLibraryAuthorType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:228` |
| `LibraryQueryService.toLibraryTextsPageType` | 1 | `LibraryQueryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:235` |
| `LibraryQueryService.map(…)` | 1 | `LibraryQueryService.toLibraryTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library-query.service.ts:240` |
| `andClauses` | 1 | `combine` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:25` |
| `matchAuthorClause` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:71` |
| `orClauses` | 1 | `combine` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:93` |
| `sortColumnSql` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:119` |
| `boundedClauses` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:210` |
| `combine` | 1 | `map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/modules/library-query/library.functions.ts:230` |
| `LibraryService.countChildren` | 1 | `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:125` |
| `LibraryService.existsChild` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:151` |
| `LibraryService.existsText` | 1 | `sqlClause` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:162` |
| `LibraryService.facetValues` | 1 | `LibraryService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:176` |
| `LibraryService.listLibraryFacets` | 1 | `LibraryService.facetValues` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:364` |
| `LibraryService.map(…)` | 1 | `LibraryQueryService.matchRangesOf` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.service.ts:402` |
| `LibraryResolver.libraryFacets` | 1 | `LibraryService.listLibraryFacets` | `projects/lexico/lexico-api/src/modules/literature/modules/library/library.resolver.ts:59` |
| `LexemeWordFormsService.toLexemeWordFormType` | 1 | `FormsService.toFormType` | `projects/lexico/lexico-api/src/modules/words/modules/lexeme-word-forms/lexeme-word-forms.service.ts:56` |
| `LexemeWordFormResolver.mapRelationConnection(…)` | 1 | `LexemeWordFormsService.toLexemeWordFormType` | `projects/lexico/lexico-api/src/modules/words/modules/lexeme-word-forms/lexeme-word-form.resolver.ts:58` |
| `WordFormResolver.word` | 1 | `WordsService.toWordType` | `projects/lexico/lexico-api/src/modules/words/modules/word-forms/word-form.resolver.ts:30` |
| `WordLexemeResolver.word` | 1 | `WordsService.toWordType` | `projects/lexico/lexico-api/src/modules/words/modules/word-lexemes/word-lexeme.resolver.ts:31` |
| `WordsResolver.map(…)` | 1 | `WordsService.toWordType` | `projects/lexico/lexico-api/src/modules/words/words.resolver.ts:50` |
| `LinesResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toLineType` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:65` |
| `LinesResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toLineType` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:80` |
| `LinesResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTokenType` | `projects/lexico/lexico-api/src/modules/literature/modules/lines/lines.resolver.ts:101` |
| `TextsNavigationService.findAncestors` | 1 | `TextsNavigationService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:33` |
| `TextsNavigationService.map(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:36` |
| `TextsNavigationService.mapNullableRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:46` |
| `TextsNavigationService.mapNullableRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.service.ts:57` |
| `TextsNavigationResolver.ancestors` | 1 | `TextsNavigationService.findAncestors` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.resolver.ts:25` |
| `TextsNavigationResolver.nextText` | 1 | `TextsNavigationService.findNextText` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.resolver.ts:34` |
| `TextsNavigationResolver.previousText` | 1 | `TextsNavigationService.findPreviousText` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/modules/texts-navigation/texts-navigation.resolver.ts:43` |
| `TextsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:66` |
| `TextsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toLineType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:83` |
| `TextsResolver.mapNullableRelation(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:101` |
| `TextsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:121` |
| `TextsResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTextType` | `projects/lexico/lexico-api/src/modules/literature/modules/texts/texts.resolver.ts:157` |
| `TokenQueriesService.listTokensForLineConnection` | 1 | `PaginationService.paginateQuery` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/token-queries/token-queries.service.ts:36` |
| `WordCandidatesService.describeForm` | 1 | `WordCandidatesService.describeVerbalForm` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:49` |
| `WordCandidatesService.findWordFormsForToken` | 1 | `WordCandidatesService.findWordForToken` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:106` |
| `WordCandidatesService.findWordLexemesForToken` | 1 | `WordCandidatesService.findWordForToken` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:118` |
| `WordCandidatesService.map(…)` | 1 | `WordCandidatesService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:140` |
| `WordCandidatesService.toWordCandidates` | 1 | `WordCandidatesService.map(…)` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.service.ts:156` |
| `WordCandidatesResolver.wordCandidates` | 1 | `WordCandidatesService.findCandidatesForToken` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/modules/word-candidates/word-candidates.resolver.ts:25` |
| `TokensService.listTokensForLineConnection` | 1 | `TokenQueriesService.listTokensForLineConnection` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.service.ts:32` |
| `TokensResolver.mapConnection(…)` | 1 | `LiteratureMappingService.toTokenType` | `projects/lexico/lexico-api/src/modules/literature/modules/tokens/tokens.resolver.ts:44` |
| `HealthResolver.health` | 1 | `HealthService.isHealthy` | `projects/lexico/lexico-api/src/modules/health/health.resolver.ts:22` |

</details>
<!-- callidescope:end -->
