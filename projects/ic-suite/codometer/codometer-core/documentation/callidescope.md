<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/codometer/codometer-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 687 |
| Files | 177 |
| Calls traced | 806 |
| Call stacks | 32 |
| Deepest stack | 8 |
| Stacks through recursion | 0 |
| Unfollowable calls | 29 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 14 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `PairingService.code`** — depth ≥ 8 · orphan-root

```text
🚀 PairingService.code(side: "after" | "before", item: TreeItem): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:388]
  └─> PairingService.codeOf(…): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:100]
     ↳ An item's own code: a declaration's, else its declaring file's without imports. A `folders` item has none.
    └─> ContentsService.readCode(…): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:98]
       ↳ A file's code, blank lines and line ends dropped. A link or binary file is whole; a submodule is `undefined`.
      └─> SyntaxService.importsOf(filePath: string, source: string): SyntaxMatch[] [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:108]
         ↳ Where a script's import declarations are. No other language has any, nor does a script that does not parse.
        └─> SyntaxService.query(…): SyntaxMatch[] [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:153]
           ↳ Every node a selector hits, in source order, optionally within a match.
          └─> SyntaxService.traverse(…)(node: Node, _parent: Node, ancestry: Node[]): void [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:167]
            └─> SyntaxService.isSyntaxNode(value: unknown): value is SyntaxNode [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:68]
               ↳ Whether a value `esquery` hands back is a node of these trees.
              └─> SyntaxService.isEsqueryNode(value: unknown): value is Parameters<typeof esquery.traverse>[0] [projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:54]
                 ↳ Whether `esquery`, typed for plain ESTree, can walk a value.
```

**2. `LanguageCommentsService.read`** — depth 7 · orphan-root

```text
🚀 LanguageCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:112]
  └─> HclCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hcl-comments/hcl-comments.service.ts:31]
     ↳ Reads every `#`, `//`, and block comment in order.
    └─> BlockCommentsService.read(content: string, linePatterns: readonly RegExp[]): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:99]
       ↳ Reads every block comment and every match of the line patterns, in order.
      └─> BlockCommentsService.flatMap(…)(this: undefined, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:102]
        └─> BlockCommentsService.readMatches(content: string, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:76]
           ↳ Every match of a comment pattern, as a positioned token.
          └─> BlockCommentsService.map(…)(…): { end: number; start: number; token: { line: number; ownLine: boolean; prose: string; source: string; }; } [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:77]
            └─> BlockCommentsService.lineOf(content: string, index: number): number [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:57]
               ↳ The 1-indexed line an offset sits on.
```

**3. `LanguageCommentsService.read`** — depth 7 · orphan-root

```text
🚀 LanguageCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:120]
  └─> SqlCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/sql-comments/sql-comments.service.ts:28]
     ↳ Reads every `--` and block comment in order.
    └─> BlockCommentsService.read(content: string, linePatterns: readonly RegExp[]): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:99]
       ↳ Reads every block comment and every match of the line patterns, in order.
      └─> BlockCommentsService.flatMap(…)(this: undefined, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:102]
        └─> BlockCommentsService.readMatches(content: string, pattern: RegExp): CommentSpan[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:76]
           ↳ Every match of a comment pattern, as a positioned token.
          └─> BlockCommentsService.map(…)(…): { end: number; start: number; token: { line: number; ownLine: boolean; prose: string; source: string; }; } [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:77]
            └─> BlockCommentsService.lineOf(content: string, index: number): number [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:57]
               ↳ The 1-indexed line an offset sits on.
```

<details>
<summary>29 more call stacks</summary>

**4. `ItemsService.anonymous`** — depth 6 · orphan-root

```text
🚀 ItemsService.anonymous(filePath: string): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:139]
  └─> ItemsService.find(…)(folder: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:140]
    └─> ItemsService.isClosed(folder: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:126]
      └─> ItemsService.some(…)(type: ResolvedCodometerChangeType): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:130]
        └─> ItemsService.matchesAny(globs: string[], filePath: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:306]
           ↳ Whether any glob matches a path. `**` never enters a dot folder.
          └─> ItemsService.some(…)(glob: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:307]
```

**5. `LanguageCommentsService.read`** — depth 5 · orphan-root

```text
🚀 LanguageCommentsService.read(content: string, filePath: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:125]
  └─> TypescriptCommentsService.read(content: string, filePath: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:122]
     ↳ Reads every non-JSDoc comment the parse finds, in source order.
    └─> TypescriptCommentsService.flatMap(…)(this: undefined, range: tsCompiler.CommentRange): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:136]
      └─> TypescriptCommentsService.toToken(range: tsCompiler.CommentRange, content: string): CommentToken | undefined [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:101]
         ↳ Turns one comment range into a token, unless it is a JSDoc block.
        └─> TypescriptCommentsService.isJsDoc(range: tsCompiler.CommentRange, source: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:72]
           ↳ Whether this range is a JSDoc block, measured elsewhere.
```

**6. `PairingService.accepts`** — depth ≥ 5 · orphan-root

```text
🚀 PairingService.accepts(before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:245]
  └─> PairingService.areAlike({ code }: PairingState, before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:41]
     ↳ Whether two items share at least half of their code.
    └─> LinesService.areAlike(before: string, after: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:63]
       ↳ Whether at least half of the larger code is lines both have, by length as git weighs a rename, indentation and…
      └─> LinesService.compare(…)(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:67]
        └─> LinesService.weighContent(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:54]
           ↳ A line's length; one of punctuation alone says nothing of its file.
```

**7. `PairingService.accepts`** — depth ≥ 5 · orphan-root

```text
🚀 PairingService.accepts(before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:286]
  └─> PairingService.areAlike({ code }: PairingState, before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:41]
     ↳ Whether two items share at least half of their code.
    └─> LinesService.areAlike(before: string, after: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:63]
       ↳ Whether at least half of the larger code is lines both have, by length as git weighs a rename, indentation and…
      └─> LinesService.compare(…)(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:67]
        └─> LinesService.weighContent(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:54]
           ↳ A line's length; one of punctuation alone says nothing of its file.
```

**8. `PairingService.accepts`** — depth ≥ 5 · orphan-root

```text
🚀 PairingService.accepts(before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:298]
  └─> PairingService.areAlike({ code }: PairingState, before: TreeItem, after: TreeItem): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:41]
     ↳ Whether two items share at least half of their code.
    └─> LinesService.areAlike(before: string, after: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:63]
       ↳ Whether at least half of the larger code is lines both have, by length as git weighs a rename, indentation and…
      └─> LinesService.compare(…)(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:67]
        └─> LinesService.weighContent(line: string): number [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:54]
           ↳ A line's length; one of punctuation alone says nothing of its file.
```

**9. `PairingService.weighs`** — depth 5 · orphan-root

```text
🚀 PairingService.weighs({ type }: TreeItem, filePath: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:396]
  └─> PairingService.some(…)(each: ResolvedCodometerChangeType): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:398]
    └─> ItemsService.isCounted(…): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:297]
       ↳ Whether a file counts for a type's items: one on `ignore` only when the type counts those.
      └─> ItemsService.matchesAny(globs: string[], filePath: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:306]
         ↳ Whether any glob matches a path. `**` never enters a dot folder.
        └─> ItemsService.some(…)(glob: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:307]
```

**10. `LanguageCommentsService.read`** — depth 4 · orphan-root

```text
🚀 LanguageCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:108]
  └─> CssCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:55]
     ↳ Reads every comment postcss finds, in document order. A stylesheet postcss cannot parse yields none.
    └─> CssCommentsService.walkComments(…)(comment: postcss.Comment): void [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:59]
      └─> CssCommentsService.toBody(comment: Comment): string [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:29]
         ↳ Restores the whitespace postcss split off a comment's text. Both `raws` fields are always set after a real parse.
```

**11. `LanguageCommentsService.read`** — depth 4 · orphan-root

```text
🚀 LanguageCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:130]
  └─> YamlCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:92]
     ↳ Reads every comment the tokenizer found, in the order they appear.
    └─> YamlCommentsService.collectComments(candidate: unknown, scan: YamlCommentScan): void [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:32]
       ↳ Walks one parsed token, recording every comment beneath it.
      └─> YamlCommentsService.isCommentToken(…): boolean [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:59]
         ↳ Whether a parsed token is a comment carrying an offset.
```

**12. `TypescriptService.anonymous`** — depth 4 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:53]
  └─> TypescriptService.handleFunction(node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:278]
     ↳ Increments function, method, async, sync, exported, and generic counts for a function node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**13. `TypescriptService.anonymous`** — depth 4 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:58]
  └─> TypescriptService.handleEnum(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:272]
     ↳ Increments enum and exported counts for an enum declaration node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**14. `TypescriptService.anonymous`** — depth 4 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:60]
  └─> TypescriptService.handleFunction(node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:278]
     ↳ Increments function, method, async, sync, exported, and generic counts for a function node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**15. `TypescriptService.anonymous`** — depth 4 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:62]
  └─> TypescriptService.handleFunction(node: tsCompiler.Node, stats: TypescriptResult, insideClass: boolean): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:278]
     ↳ Increments function, method, async, sync, exported, and generic counts for a function node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**16. `TypescriptService.anonymous`** — depth 4 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:64]
  └─> TypescriptService.handleMethodOrAccessor(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:322]
     ↳ Increments method and async or sync counts for a method or accessor node.
    └─> TypescriptService.hasAsyncKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:356]
       ↳ Returns true when the node has an async modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.AsyncKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:362]
```

**17. `TypescriptService.anonymous`** — depth 4 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:68]
  └─> TypescriptService.handleInterface(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:312]
     ↳ Increments interface, exported, and generic counts for an interface declaration node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**18. `TypescriptService.anonymous`** — depth 4 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:70]
  └─> TypescriptService.handleMethodOrAccessor(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:322]
     ↳ Increments method and async or sync counts for a method or accessor node.
    └─> TypescriptService.hasAsyncKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:356]
       ↳ Returns true when the node has an async modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.AsyncKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:362]
```

**19. `TypescriptService.anonymous`** — depth 4 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:72]
  └─> TypescriptService.handleMethodOrAccessor(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:322]
     ↳ Increments method and async or sync counts for a method or accessor node.
    └─> TypescriptService.hasAsyncKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:356]
       ↳ Returns true when the node has an async modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.AsyncKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:362]
```

**20. `TypescriptService.anonymous`** — depth 4 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:74]
  └─> TypescriptService.handleTypeAlias(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:335]
     ↳ Increments exported and generic counts for a type alias declaration node.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**21. `TypescriptService.anonymous`** — depth 4 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:76]
  └─> TypescriptService.handleVariable(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:344]
     ↳ Increments constant and exported counts for a const variable statement.
    └─> TypescriptService.hasExportKeyword(node: tsCompiler.Node): boolean [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368]
       ↳ Returns true when the node has an export modifier keyword.
      └─> TypescriptService.some(…)(modifier: tsCompiler.Modifier): modifier is tsCompiler.ExportKeyword [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:374]
```

**22. `LanguageCommentsService.readHash`** — depth 3 · orphan-root

```text
🚀 LanguageCommentsService.readHash(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:97]
  └─> HashCommentsService.read(content: string): CommentToken[] [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hash-comments/hash-comments.service.ts:34]
     ↳ Reads every `#` comment in a file, with its line and its placement.
    └─> HashCommentsService.isShebang(index: number, marker: number, line: string): boolean [projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hash-comments/hash-comments.service.ts:27]
       ↳ Whether this is the interpreter line. `#!` on the first line is a kernel instruction, not prose, so it is never a…
```

**23. `PairingService.after`** — depth ≥ 3 · orphan-root

```text
🚀 PairingService.after(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:315]
  └─> PairingService.after(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:308]
    └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:343]
       ↳ A path and a name, as one key.
```

**24. `PairingService.before`** — depth ≥ 3 · orphan-root

```text
🚀 PairingService.before(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:316]
  └─> PairingService.before(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:310]
    └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:343]
       ↳ A path and a name, as one key.
```

**25. `TypescriptService.anonymous`** — depth 2 · orphan-root

```text
🚀 TypescriptService.anonymous(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:66]
  └─> TypescriptService.handleImport(node: tsCompiler.Node, stats: TypescriptResult): void [projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:298]
     ↳ Increments import count and tracks the external package name if applicable.
```

**26. `PairingService.place`** — depth 2 · orphan-root

```text
🚀 PairingService.place(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:215]
  └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:343]
     ↳ A path and a name, as one key.
```

**27. `PairingService.renamed`** — depth ≥ 2 · orphan-root

```text
🚀 PairingService.renamed(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:217]
  └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:343]
     ↳ A path and a name, as one key.
```

**28. `PairingService.named`** — depth 2 · orphan-root

```text
🚀 PairingService.named(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:219]
  └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:343]
     ↳ A path and a name, as one key.
```

**29. `PairingService.after`** — depth 2 · orphan-root

```text
🚀 PairingService.after(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:236]
  └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:343]
     ↳ A path and a name, as one key.
```

**30. `PairingService.after`** — depth ≥ 2 · orphan-root

```text
🚀 PairingService.after(item: TreeItem): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:269]
  └─> PairingService.key(side: "after" | "before", item: TreeItem): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:259]
```

**31. `PairingService.before`** — depth ≥ 2 · orphan-root

```text
🚀 PairingService.before(item: TreeItem): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:270]
  └─> PairingService.key(side: "after" | "before", item: TreeItem): string | undefined [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:259]
```

**32. `PairingService.named`** — depth 2 · orphan-root

```text
🚀 PairingService.named(item: TreeItem): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:276]
  └─> PairingService.placeOf(filePath: string, name: string): string [projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:343]
     ↳ A path and a name, as one key.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `MeasureService.measure` | 8 | `CustomizationService.buildCommentCounters`, `CustomizationService.buildSymbolCounters`, `MeasureService.measureInput`, `MeasureService.describeFailure`, `MetricIndexService.index`, `LimitsService.evaluate`, `MeasureService.find(…)`, `MeasureService.combineFailures` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:292` |
| `PairingService.claimsOf` | 8 | `OwnershipService.pathPrefixOf`, `PairingService.filter(…)`, `PairingService.flatMap(…)`, `PairingService.flatMap(…)`, `PairingService.map(…)`, `PairingService.filter(…)`, `PairingService.groupBy(…)`, `PairingService.groupBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:55` |
| `ChangesService.report` | 8 | `ChangesService.openBranch`, `ChangesService.changedPathsOf`, `ClassificationService.classify`, `ItemsService.find`, `ProjectMetricsService.prepare`, `MeasureService.measure`, `ChangesService.assemble`, `SnapshotsService.remove` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:165` |

<details>
<summary>351 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `RunService.planMeasurement` | 8 | `ConfigurationService.selectMode`, `RunService.readConfiguration`, `RunService.applyInputsOverride`, `SourceScopeService.narrow`, `ConfigurationService.resolveFormat`, `DestinationsService.resolveDestinations`, `DestinationsService.resolveConsoleMarkdown`, `DestinationsService.listOutputPaths` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:166` |
| `RunService.measureDirectory` | 8 | `RunService.planMeasurement`, `MeasureService.measure`, `DeliveryService.deliver`, `ReportService.build`, `DestinationsService.selectScope`, `RunService.failsRun`, `RunService.findFindings`, `RunService.describeFindings` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:367` |
| `InputsService.matchFiles` | 7 | `InputsService.findBoundary`, `InputsService.sitsInsideBoundary`, `InputOutsideRepositoryError.constructor`, `InputsService.readInputPrefix`, `InputsService.walk`, `InputsService.map(…)`, `InputsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:242` |
| `ContentsService.readCode` | 7 | `SnapshotsService.readEntry`, `ContentsService.flatMap(…)`, `SyntaxService.importsOf`, `ContentsService.importedNames`, `ContentsService.filter(…)`, `ContentsService.map(…)`, `ContentsService.withoutSpans` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:98` |
| `PairingService.pairOfType` | 7 | `PairingService.matchFolders`, `PairingService.matchPlace`, `PairingService.matchIdentical`, `PairingService.matchPath`, `PairingService.matchName`, `PairingService.map(…)`, `PairingService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:323` |
| `ProjectMetricsService.selectTargets` | 7 | `ProjectsService.list`, `ProjectMetricsService.pairProjects`, `ProjectsService.locate`, `ProjectMetricsService.cover`, `ProjectMetricsService.find(…)`, `ProjectMetricsService.find(…)`, `ProjectMetricsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:225` |
| `DiscoveryService.categorize` | 6 | `DiscoveryService.filter(…)`, `DiscoveryService.filterByExtension`, `DiscoveryService.filter(…)`, `DiscoveryService.filter(…)`, `DiscoveryService.filter(…)`, `DiscoveryService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:275` |
| `TypescriptService.walkNode` | 6 | `TypescriptService.countSymbols`, `TypescriptService.collectDeclarationComments`, `TypescriptService.handleClass`, `TypescriptService.forEachChild(…)`, `TypescriptService.dispatchNode`, `TypescriptService.forEachChild(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:432` |
| `MeasureService.analyzeFiles` | 6 | `LanguagesService.analyze`, `SizeService.analyze`, `CustomizationService.analyze`, `MeasureService.getFolderCount`, `MeasureService.buildJavascriptStatistics`, `MeasureService.buildTypescriptStatistics` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:60` |
| `UnlistedService.find` | 6 | `UnlistedService.filter(…)`, `UnlistedService.filter(…)`, `UnlistedService.isSkipped`, `UnlistedService.isAccounted`, `UnlistedService.isSameCode`, `UnlistedService.findRewritten` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:134` |
| `ClassificationService.classify` | 6 | `ClassificationService.setAsideUnreadable`, `PairingService.pair`, `DecisionsService.decide`, `ClassificationService.toRows`, `ClassificationService.failuresOf`, `UnlistedService.find` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:191` |
| `RunService.listConfigurations` | 6 | `UnsupportedConfigurationFormatError.constructor`, `ConfigurationService.requireConfigurationPath`, `ConfigurationListingService.describeConfigurations`, `RenderConfigurationService.render`, `RenderConfigurationService.toLimitRows`, `RunService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:327` |
| `BlockCommentsService.read` | 5 | `BlockCommentsService.readBlocks`, `BlockCommentsService.filter(…)`, `BlockCommentsService.flatMap(…)`, `BlockCommentsService.map(…)`, `BlockCommentsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:99` |
| `JsonService.countNode` | 5 | `JsonService.isArrayNode`, `JsonService.countArrayNode`, `JsonService.isRecordNode`, `JsonService.countRecordNode`, `JsonService.countPrimitiveNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:111` |
| `JupyterService.analyze` | 5 | `JupyterService.collectParts`, `JsonService.analyze`, `PythonService.analyzeContents`, `MarkdownService.analyzeContents`, `JupyterService.countHeadings` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:160` |
| `HclSyntaxService.readStatement` | 5 | `HclSyntaxService.refuseUnfinishedStatement`, `HclSyntaxService.startAttribute`, `HclSyntaxService.openBlock`, `HclSyntaxService.closeBlock`, `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:104` |
| `TypescriptService.createEmptyResult` | 5 | `TypescriptService.seedDeclarationCommentCounts`, `TypescriptService.filter(…)`, `TypescriptService.map(…)`, `TypescriptService.filter(…)`, `TypescriptService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:183` |
| `LanguagesService.analyzeParsedLanguages` | 5 | `CssService.analyze`, `JsonService.analyze`, `JupyterService.analyze`, `MarkdownService.analyze`, `YamlService.analyze` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/languages.service.ts:51` |
| `LanguagesService.analyze` | 5 | `PythonService.analyze`, `LanguageCommentsService.measure`, `LanguagesService.analyzeParsedLanguages`, `PatternLanguagesService.analyze`, `TypescriptService.analyze` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/languages.service.ts:85` |
| `LimitsService.resolve` | 5 | `LimitsService.findCandidates`, `UnboundMetricError.constructor`, `LimitsService.describeTargets`, `LimitsService.map(…)`, `EmptyTargetError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:141` |
| `MeasureService.measureInput` | 5 | `MeasureService.discoverInputFiles`, `MeasureService.runsAnalysis`, `MeasureService.analyzeFiles`, `DiscoveryService.categorize`, `SizeService.analyze` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:239` |
| `BundleSizesService.weigh` | 5 | `BundleSizesService.map(…)`, `BundleSizesService.map(…)`, `BundleSizesService.toSorted(…)`, `BundleSizesService.flatMap(…)`, `BundleSizesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:126` |
| `NamesService.prefixOf` | 5 | `NamesService.declarationOf`, `NamesService.filter(…)`, `SyntaxService.query`, `NamesService.findLast(…)`, `SyntaxService.readValue` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:100` |
| `ItemsService.itemsOfFile` | 5 | `ItemsService.filter(…)`, `ItemsService.readTree`, `ItemsService.projectOf`, `SyntaxService.query`, `NamesService.name` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:144` |
| `OwnershipService.folderOwners` | 5 | `OwnershipService.filter(…)`, `OwnershipService.filter(…)`, `OwnershipService.map(…)`, `OwnershipService.some(…)`, `OwnershipService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:28` |
| `DecisionsService.giveFilesAnOwner` | 5 | `DecisionsService.map(…)`, `DecisionsService.filter(…)`, `ItemsService.matchesAny`, `DecisionsService.filter(…)`, `OwnershipService.ownersOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:125` |
| `DecisionsService.isOwnedCodeEdited` | 5 | `ContentsService.isSame`, `DecisionsService.bothSidesOf`, `DecisionsService.filter(…)`, `DecisionsService.filter(…)`, `DecisionsService.sortedCode` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:174` |
| `DecisionsService.decide` | 5 | `ContentsService.isSame`, `DecisionsService.bothSidesOf`, `DecisionsService.giveFilesAnOwner`, `DecisionsService.decidePair`, `DecisionsService.listedChange` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:296` |
| `PairingService.matchFolders` | 5 | `PairingService.sharingFolders`, `PairingService.matchBy`, `PairingService.matchContents(…)`, `PairingService.matchContents`, `PairingService.matchContents(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:214` |
| `ChangesService.assemble` | 5 | `ProjectMetricsService.collectMetrics`, `BundleSizesService.weigh`, `ProjectsService.list`, `ChangesService.unique`, `ChangesService.attribute` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:60` |
| `RunService.emitChanges` | 5 | `ConfigurationService.parseOptionalOption`, `RenderService.renderChanges`, `DocumentsService.wrap`, `DocumentsService.emit`, `RunService.readDestination` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:289` |
| `DiscoveryService.listDiscoveredFiles` | 4 | `DiscoveryService.walkDirectory`, `DiscoveryService.readExcludeFromScopes`, `DiscoveryService.readAncestorScopes`, `DiscoveryService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:121` |
| `DiscoveryService.walkDirectory` | 4 | `DiscoveryService.readDirectoryEntries`, `DiscoveryService.applyDirectoryIgnoreFile`, `DiscoveryService.walkSubdirectory`, `DiscoveryService.isIgnoredPath` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:214` |
| `CommentsService.flatMap(…)` | 4 | `CommentsService.readProse`, `CommentsService.measureText`, `CommentsService.toExcerpt`, `CommentsService.readSource` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:129` |
| `TypescriptCommentsService.toToken` | 4 | `TypescriptCommentsService.isJsDoc`, `TypescriptCommentsService.lineOf`, `TypescriptCommentsService.isOwnLine`, `TypescriptCommentsService.toProse` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:101` |
| `TypescriptCommentsService.read` | 4 | `TypescriptCommentsService.getScriptKind`, `TypescriptCommentsService.collectComments`, `TypescriptCommentsService.flatMap(…)`, `TypescriptCommentsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:122` |
| `JsonService.consumeJsoncCharacter` | 4 | `JsonService.handleLineCommentState`, `JsonService.handleBlockCommentState`, `JsonService.handleStringState`, `JsonService.consumeCharacterOutsideComments` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:66` |
| `SyntaxService.parse` | 4 | `SyntaxService.isScript`, `ScriptSyntaxService.parse`, `SyntaxService.parseHcl`, `SyntaxParseError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:127` |
| `PatternLanguagesService.analyze` | 4 | `HclService.analyze`, `ShellService.analyze`, `SqlService.analyze`, `TomlService.analyze` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/pattern-languages.service.ts:36` |
| `DeclarationCommentsService.prepare` | 4 | `DeclarationCommentsService.filter(…)`, `DeclarationCommentsService.getJsDocRange`, `DeclarationCommentsService.getDeclarationName`, `DeclarationCommentsService.readProse` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/declaration-comments.service.ts:78` |
| `TreeService.measureBreadth` | 4 | `TreeService.toSorted(…)`, `TreeService.map(…)`, `TreeService.filter(…)`, `TreeService.collectEntries` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:71` |
| `TreeService.measureDepth` | 4 | `TreeService.collectEntries`, `TreeService.isExcluded`, `TreeService.toSorted(…)`, `TreeService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:89` |
| `CustomizationService.buildTreeResult` | 4 | `CustomizationService.filter(…)`, `TreeService.measureDepth`, `TreeService.measureBreadth`, `CustomizationService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:59` |
| `InputsService.walk` | 4 | `InputsService.readEntries`, `InputsService.resolveEntryKind`, `InputsService.canDescend`, `InputsService.isMatched` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:210` |
| `NamesService.identifierOf` | 4 | `NamesService.hclIdentifierOf`, `NamesService.namingPartOf`, `NamesService.isNode`, `SyntaxService.readValue` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:55` |
| `NamesService.name` | 4 | `NamesService.selectedName`, `NamesService.nameFromSource`, `NamesService.withoutSuffix`, `NamesService.prefixOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:151` |
| `ItemsService.find` | 4 | `ItemsService.startSearch`, `ItemsService.folderCloser`, `ItemsService.findFolderItems`, `ItemsService.findFileItems` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:281` |
| `PairingService.giveFolders` | 4 | `PairingService.toSorted(…)`, `PairingService.groupBy(…)`, `PairingService.groupBy`, `PairingService.settle` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:123` |
| `SourceScopeService.narrow` | 4 | `SourceScopeService.filter(…)`, `SourceScopeService.map(…)`, `SourceScopeService.filter(…)`, `SourceScopeService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/source-scope/source-scope.service.ts:41` |
| `ConfigurationListingService.findConfigurationFiles` | 4 | `ConfigurationListingService.resolveWalkExclusions`, `DiscoveryService.discoverFiles`, `ConfigurationListingService.toSorted(…)`, `ConfigurationListingService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:122` |
| `RunService.describeFindings` | 4 | `RunService.map(…)`, `RunService.enforcedFailures`, `RunService.map(…)`, `RunService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:101` |
| `DiscoveryService.walkSubdirectory` | 3 | `DiscoveryService.isExhaustivelyExcluded`, `DiscoveryService.isIgnoredPath`, `DiscoveryService.walkDirectory` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:255` |
| `YamlCommentsService.read` | 3 | `YamlCommentsService.collectComments`, `YamlCommentsService.map(…)`, `YamlCommentsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:92` |
| `JsonService.parseDocuments` | 3 | `JsonService.map(…)`, `JsonService.filter(…)`, `JsonService.stripJsoncComments` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:258` |
| `JsonService.analyze` | 3 | `JsonService.filter(…)`, `JsonService.parseDocuments`, `JsonService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:308` |
| `HclSyntaxService.readToken` | 3 | `HclSyntaxError.constructor`, `HclSyntaxService.readString`, `HclSyntaxService.find(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:183` |
| `HclSyntaxService.parse` | 3 | `HclSyntaxService.tokenize`, `HclSyntaxService.consumeToken`, `HclSyntaxService.finish` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:271` |
| `SyntaxService.spanOf` | 3 | `SyntaxService.statementOf`, `SyntaxService.map(…)`, `SyntaxService.decoratorsOf` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:73` |
| `SyntaxService.importsOf` | 3 | `SyntaxService.isScript`, `ScriptSyntaxService.parse`, `SyntaxService.query` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:108` |
| `SyntaxService.query` | 3 | `SyntaxService.isEsqueryNode`, `SyntaxService.traverse(…)`, `SyntaxService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:153` |
| `HclService.analyze` | 3 | `SyntaxService.parseHcl`, `HclService.countLine`, `HclService.countBlocks` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/hcl/hcl.service.ts:99` |
| `SqlService.analyze` | 3 | `SqlService.stripComments`, `SqlService.filter(…)`, `SqlService.countKeywords` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/sql/sql.service.ts:63` |
| `TypescriptService.analyzeFile` | 3 | `TypescriptService.getScriptKind`, `TypescriptService.scanComments`, `TypescriptService.walkNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:85` |
| `TypescriptService.handleFunction` | 3 | `TypescriptService.hasExportKeyword`, `TypescriptService.hasAsyncKeyword`, `TypescriptService.hasTypeParameters` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:278` |
| `TypescriptService.analyze` | 3 | `TypescriptService.createEmptyResult`, `TypescriptService.analyzeFile`, `TypescriptService.getCountersForFile` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:458` |
| `CustomizationService.map(…)` | 3 | `CustomizationService.buildCommentResult`, `CustomizationService.buildTreeResult`, `CustomizationService.countMatches` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:117` |
| `LimitsService.findDefaultCandidate` | 3 | `UnboundMetricError.constructor`, `LimitsService.describeTargets`, `LimitsService.bind` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:114` |
| `MeasureService.discoverInputFiles` | 3 | `DiscoveryService.discoverFiles`, `InputsService.matchFiles`, `MeasureService.excludeOutputPaths` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:184` |
| `BundleSizesService.weighProject` | 3 | `ReportsService.read`, `BundleSizesService.bytesOf`, `BundleSizesService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:56` |
| `ProjectsService.list` | 3 | `ProjectsService.map(…)`, `ProjectsService.filter(…)`, `ProjectsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:28` |
| `ItemsService.filter(…)` | 3 | `ItemsService.reaches`, `ItemsService.matchesAny`, `ItemsService.isCounted` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:61` |
| `ContentsService.readDeclaration` | 3 | `ContentsService.filter(…)`, `ContentsService.map(…)`, `SnapshotsService.readEntry` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:138` |
| `LinesService.areAlike` | 3 | `LinesService.compare(…)`, `LinesService.compare`, `LinesService.trimLines` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:63` |
| `OwnershipService.stemOwners` | 3 | `OwnershipService.filter(…)`, `OwnershipService.map(…)`, `OwnershipService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:62` |
| `OwnershipService.ownersOf` | 3 | `OwnershipService.filter(…)`, `OwnershipService.stemOwners`, `OwnershipService.folderOwners` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:84` |
| `DecisionsService.countEdits` | 3 | `DecisionsService.reduce(…)`, `LinesService.countDiffering`, `ContentsService.readDeclaration` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:80` |
| `PairingService.settle` | 3 | `PairingService.groupBy(…)`, `PairingService.groupBy`, `PairingService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:350` |
| `PairingService.sharingFolders` | 3 | `PairingService.groupBy(…)`, `PairingService.groupBy`, `PairingService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:376` |
| `PairingService.pair` | 3 | `PairingService.start`, `PairingService.map(…)`, `PairingService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:410` |
| `PairingService.flatMap(…)` | 3 | `PairingService.pairOfType`, `PairingService.filter(…)`, `PairingService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:416` |
| `ClassificationService.failuresOf` | 3 | `ClassificationService.map(…)`, `ClassificationService.map(…)`, `ClassificationService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:44` |
| `ClassificationService.linkTo` | 3 | `ClassificationService.some(…)`, `ClassificationService.toSorted(…)`, `ClassificationService.pathOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:65` |
| `ClassificationService.setAsideUnreadable` | 3 | `ClassificationService.unreadablePaths`, `ClassificationService.map(…)`, `ClassificationService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:91` |
| `ReportService.buildMetrics` | 3 | `ReportService.buildMetricName`, `ReportService.map(…)`, `ReportService.readUnit` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:51` |
| `ProjectMetricsService.pairProjects` | 3 | `ProjectMetricsService.filter(…)`, `ProjectMetricsService.map(…)`, `ProjectMetricsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:157` |
| `ProjectMetricsService.collectMetrics` | 3 | `ProjectMetricsService.reportOf`, `ProjectMetricsService.failuresOf`, `ProjectMetricsService.failureOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:372` |
| `ProjectMetricsService.prepare` | 3 | `ProjectMetricsService.map(…)`, `ProjectMetricsService.selectTargets`, `ProjectMetricsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:411` |
| `ChangesService.openBranch` | 3 | `ConfigurationService.loadConfiguration`, `MissingChangesError.constructor`, `SnapshotsService.open` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:125` |
| `RunService.findFindings` | 3 | `RunService.filter(…)`, `RunService.filter(…)`, `RunService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:149` |
| `DiscoveryService.readAncestorScopes` | 2 | `DiscoveryService.flatMap(…)`, `IgnoreRulesService.isIgnored` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:138` |
| `DiscoveryService.discoverFiles` | 2 | `DiscoveryService.categorize`, `DiscoveryService.listDiscoveredFiles` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:307` |
| `CommentsService.measure` | 2 | `CommentsService.flatMap(…)`, `CommentsService.groupIntoBlocks` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:128` |
| `CommentsService.measureText` | 2 | `CommentsService.map(…)`, `CommentsService.declaredLimits` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:147` |
| `CssCommentsService.walkComments(…)` | 2 | `CssCommentsService.toBody`, `CssCommentsService.toOwnLine` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:59` |
| `BlockCommentsService.readBlocks` | 2 | `BlockCommentsService.map(…)`, `BlockCommentsService.findBlockComments` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:62` |
| `BlockCommentsService.map(…)` | 2 | `BlockCommentsService.lineOf`, `BlockCommentsService.isOwnLine` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:63` |
| `BlockCommentsService.map(…)` | 2 | `BlockCommentsService.lineOf`, `BlockCommentsService.isOwnLine` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:77` |
| `YamlCommentsService.collectComments` | 2 | `YamlCommentsService.isCommentToken`, `YamlCommentsService.toToken` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/yaml-comments/yaml-comments.service.ts:32` |
| `LanguageCommentsService.measureLanguage` | 2 | `LanguageCommentsService.readFile`, `CommentsService.measure` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:56` |
| `LanguageCommentsService.measureOneLanguage` | 2 | `LanguageCommentsService.measurePython`, `LanguageCommentsService.measureLanguage` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:84` |
| `MarkdownService.countNode` | 2 | `MarkdownService.countHeading`, `MarkdownService.countListItem` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:56` |
| `PythonService.runScript` | 2 | `PythonService.map(…)`, `PythonService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:46` |
| `PythonService.analyzeContents` | 2 | `PythonService.map(…)`, `PythonService.analyze` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:98` |
| `JupyterService.collectParts` | 2 | `JupyterService.readNotebook`, `JupyterService.collectCell` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:82` |
| `HclSyntaxService.closeBlock` | 2 | `HclSyntaxService.refuseUnfinishedStatement`, `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:33` |
| `HclSyntaxService.consumeToken` | 2 | `HclSyntaxService.readStatement`, `HclSyntaxService.trackBracket` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:45` |
| `HclSyntaxService.finish` | 2 | `HclSyntaxError.constructor`, `HclSyntaxService.refuseUnfinishedStatement` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:66` |
| `HclSyntaxService.openBlock` | 2 | `HclSyntaxError.constructor`, `HclSyntaxService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:83` |
| `HclSyntaxService.readString` | 2 | `HclSyntaxService.readStringPart`, `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:137` |
| `ScriptSyntaxService.parse` | 2 | `ScriptSyntaxService.read`, `ScriptSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/script-syntax/script-syntax.service.ts:53` |
| `SyntaxService.traverse(…)` | 2 | `SyntaxService.isSyntaxNode`, `SyntaxService.spanOf` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:167` |
| `SqlService.stripComments` | 2 | `SqlService.replaceAll(…)`, `SqlService.replaceAll(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/sql/sql.service.ts:48` |
| `TomlService.analyze` | 2 | `TomlService.countLine`, `TomlService.isInsideMultilineString` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/toml/toml.service.ts:94` |
| `DeclarationCommentsService.measure` | 2 | `DeclarationCommentsService.prepare`, `CommentsService.measureText` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/declaration-comments.service.ts:134` |
| `TypescriptService.countSymbols` | 2 | `TypescriptService.getSymbolModifiers`, `TypescriptService.every(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:156` |
| `TypescriptService.handleClass` | 2 | `TypescriptService.hasExportKeyword`, `TypescriptService.hasTypeParameters` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:265` |
| `TypescriptService.handleInterface` | 2 | `TypescriptService.hasExportKeyword`, `TypescriptService.hasTypeParameters` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:312` |
| `TypescriptService.handleTypeAlias` | 2 | `TypescriptService.hasExportKeyword`, `TypescriptService.hasTypeParameters` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:335` |
| `YamlService.countDocument` | 2 | `YamlService.countComments`, `YamlService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:86` |
| `YamlService.countNode` | 2 | `YamlService.countComments`, `YamlService.countCollection` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:93` |
| `TreeService.filter(…)` | 2 | `TreeService.isExcluded`, `TreeService.isExempt` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:74` |
| `CustomizationService.buildCommentResult` | 2 | `CustomizationService.filter(…)`, `CustomizationService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:37` |
| `InputsService.canDescend` | 2 | `InputsService.isHidden`, `InputsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:46` |
| `InputsService.some(…)` | 2 | `InputsService.leadsToBase`, `InputsService.sitsInsideBase` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:52` |
| `InputsService.isMatched` | 2 | `InputsService.some(…)`, `InputsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:110` |
| `LimitsService.findCandidates` | 2 | `LimitsService.bind`, `LimitsService.findDefaultCandidate` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:80` |
| `LimitsService.evaluate` | 2 | `LimitsService.resolve`, `LimitsService.describeFailure` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:177` |
| `MetricIndexService.buildTargetIndex` | 2 | `MetricIndexService.addMetric`, `MetricIndexService.indexLanguage` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:57` |
| `MetricIndexService.indexCounters` | 2 | `MetricIndexService.addMetric`, `MetricIndexService.isCounterGroup` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:97` |
| `MetricIndexService.indexLanguage` | 2 | `MetricIndexService.indexCounters`, `MetricIndexService.addMetric` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:117` |
| `MetricIndexService.index` | 2 | `MetricIndexService.describeDuplicate`, `MetricIndexService.buildTargetIndex` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/metric-index.service.ts:145` |
| `SizeService.measureFile` | 2 | `SizeService.compress`, `UnreadableTargetFileError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/size/size.service.ts:52` |
| `MeasureService.combineFailures` | 2 | `MeasureService.map(…)`, `MeasureService.readLimitFailures` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:164` |
| `ProjectsService.locate` | 2 | `ProjectsService.filter(…)`, `ProjectsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:40` |
| `NamesService.declarationOf` | 2 | `NamesService.findLast(…)`, `SyntaxService.query` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:34` |
| `NamesService.selectedName` | 2 | `SyntaxService.query`, `SyntaxService.readValue` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:119` |
| `ItemsService.findFileItems` | 2 | `ItemsService.filter(…)`, `ItemsService.itemsOfFile` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:53` |
| `ItemsService.flatMap(…)` | 2 | `ItemsService.map(…)`, `ItemsService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:94` |
| `ItemsService.filter(…)` | 2 | `ItemsService.matchesAny`, `ItemsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:97` |
| `ItemsService.map(…)` | 2 | `NamesService.name`, `ItemsService.projectOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:104` |
| `ItemsService.anonymous` | 2 | `ItemsService.find(…)`, `ItemsService.ancestorsOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:139` |
| `ItemsService.readTree` | 2 | `SnapshotsService.readEntry`, `SyntaxService.parse` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:219` |
| `ItemsService.startSearch` | 2 | `ProjectsService.list`, `ItemsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:251` |
| `LinesService.countDiffering` | 2 | `LinesService.compare(…)`, `LinesService.compare` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:77` |
| `OwnershipService.some(…)` | 2 | `OwnershipService.holdsPath`, `OwnershipService.depthOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:47` |
| `OwnershipService.sitsInside` | 2 | `OwnershipService.holdsPath`, `OwnershipService.stemOwners` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:110` |
| `DecisionsService.changeOf` | 2 | `DecisionsService.isPairEdited`, `DecisionsService.isPointedElsewhere` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:61` |
| `DecisionsService.decidePair` | 2 | `DecisionsService.changeOf`, `DecisionsService.countEdits` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:99` |
| `DecisionsService.isPairEdited` | 2 | `DecisionsService.isDeclarationEdited`, `DecisionsService.isOwnedCodeEdited` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:206` |
| `DecisionsService.isPointedElsewhere` | 2 | `ContentsService.isSame`, `DecisionsService.bothSidesOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:222` |
| `DecisionsService.sortedCode` | 2 | `ContentsService.readCode`, `ContentsService.sideOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:267` |
| `PairingService.flatMap(…)` | 2 | `OwnershipService.pathPrefixOf`, `PairingService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:68` |
| `PairingService.filter(…)` | 2 | `PairingService.reduce(…)`, `PairingService.every(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:79` |
| `PairingService.codeOf` | 2 | `ContentsService.readDeclaration`, `ContentsService.readCode` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:100` |
| `PairingService.matchContents` | 2 | `PairingService.flatMap(…)`, `PairingService.giveFolders` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:189` |
| `PairingService.flatMap(…)` | 2 | `PairingService.claimsOf`, `PairingService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:194` |
| `UnlistedService.findRewritten` | 2 | `UnlistedService.flatMap(…)`, `UnlistedService.codeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:36` |
| `UnlistedService.codeOf` | 2 | `ContentsService.readCode`, `UnlistedService.readingOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:37` |
| `UnlistedService.isSameCode` | 2 | `ContentsService.isSame`, `UnlistedService.readingOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:104` |
| `UnlistedService.readingOf` | 2 | `UnlistedService.flatMap(…)`, `ContentsService.sideOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:121` |
| `ClassificationService.sort` | 2 | `ClassificationService.map(…)`, `ClassificationService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:124` |
| `ClassificationService.toRows` | 2 | `ClassificationService.linkTo`, `ClassificationService.sort` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:144` |
| `DestinationsService.resolveMarkdown` | 2 | `DestinationsService.findConfiguredOutput`, `DestinationsService.resolvePath` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:100` |
| `DestinationsService.listOutputPaths` | 2 | `DestinationsService.map(…)`, `DestinationsService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:167` |
| `DestinationsService.resolveDestinations` | 2 | `DestinationsService.resolveJson`, `DestinationsService.resolveMarkdown` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:195` |
| `ReportService.build` | 2 | `ReportService.indexLimits`, `ReportService.buildMetrics` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:108` |
| `ProjectMetricsService.load` | 2 | `ConfigurationService.loadConfiguration`, `SourceScopeService.narrow` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:133` |
| `ProjectMetricsService.reportOf` | 2 | `ReportService.build`, `ProjectMetricsService.scrub` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:190` |
| `ProjectMetricsService.sideArguments` | 2 | `DestinationsService.resolveDestinations`, `DestinationsService.listOutputPaths` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:284` |
| `ProjectMetricsService.sidesOf` | 2 | `ProjectMetricsService.ignoreFilesOf`, `ProjectMetricsService.sideArguments` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:305` |
| `ChangesService.attribute` | 2 | `ProjectsService.list`, `ChangesService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:92` |
| `ConfigurationListingService.describeConfigurations` | 2 | `ConfigurationListingService.findConfigurationFiles`, `ConfigurationListingService.describeConfiguration` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:100` |
| `RunService.readConfiguration` | 2 | `ConfigurationService.requireConfigurationPath`, `ConfigurationService.loadConfiguration` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:248` |
| `IgnoreRulesService.isIgnored` | 1 | `IgnoreRulesService.toScopedPath` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/ignore-rules/ignore-rules.service.ts:67` |
| `IgnoreRulesService.readScope` | 1 | `IgnoreRulesService.createScope` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/modules/ignore-rules/ignore-rules.service.ts:94` |
| `DiscoveryService.applyDirectoryIgnoreFile` | 1 | `IgnoreRulesService.readScope` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:56` |
| `DiscoveryService.filterByExtension` | 1 | `DiscoveryService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:72` |
| `DiscoveryService.isExcluded` | 1 | `DiscoveryService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:84` |
| `DiscoveryService.isExhaustivelyExcluded` | 1 | `DiscoveryService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:91` |
| `DiscoveryService.isIgnoredPath` | 1 | `IgnoreRulesService.isIgnored` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:108` |
| `DiscoveryService.filter(…)` | 1 | `DiscoveryService.isExcluded` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:131` |
| `DiscoveryService.flatMap(…)` | 1 | `IgnoreRulesService.readScope` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:153` |
| `DiscoveryService.readExcludeFromScopes` | 1 | `IgnoreRulesService.readScope` | `projects/ic-suite/codometer/codometer-core/src/modules/discovery/discovery.service.ts:189` |
| `CommentsService.readProse` | 1 | `CommentsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:77` |
| `CommentsService.readSource` | 1 | `CommentsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/comments.service.ts:85` |
| `CssCommentsService.read` | 1 | `CssCommentsService.walkComments(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/css-comments/css-comments.service.ts:55` |
| `HashCommentsService.read` | 1 | `HashCommentsService.isShebang` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hash-comments/hash-comments.service.ts:34` |
| `BlockCommentsService.readMatches` | 1 | `BlockCommentsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:76` |
| `BlockCommentsService.flatMap(…)` | 1 | `BlockCommentsService.readMatches` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:102` |
| `BlockCommentsService.filter(…)` | 1 | `BlockCommentsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/block-comments/block-comments.service.ts:104` |
| `HclCommentsService.read` | 1 | `BlockCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/hcl-comments/hcl-comments.service.ts:31` |
| `SqlCommentsService.read` | 1 | `BlockCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/sql-comments/sql-comments.service.ts:28` |
| `TypescriptCommentsService.flatMap(…)` | 1 | `TypescriptCommentsService.toToken` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/modules/typescript-comments/typescript-comments.service.ts:136` |
| `LanguageCommentsService.readHash` | 1 | `HashCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:97` |
| `LanguageCommentsService.read` | 1 | `CssCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:108` |
| `LanguageCommentsService.read` | 1 | `HclCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:112` |
| `LanguageCommentsService.read` | 1 | `SqlCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:120` |
| `LanguageCommentsService.read` | 1 | `TypescriptCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:125` |
| `LanguageCommentsService.read` | 1 | `YamlCommentsService.read` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:130` |
| `LanguageCommentsService.measurePython` | 1 | `LanguageCommentsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:146` |
| `LanguageCommentsService.flatMap(…)` | 1 | `CommentsService.measure` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:159` |
| `LanguageCommentsService.measure` | 1 | `LanguageCommentsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:191` |
| `LanguageCommentsService.flatMap(…)` | 1 | `LanguageCommentsService.measureOneLanguage` | `projects/ic-suite/codometer/codometer-core/src/modules/comments/language-comments.service.ts:209` |
| `CssService.analyze` | 1 | `CssService.walk(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/css/css.service.ts:74` |
| `CssService.walk(…)` | 1 | `CssService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/css/css.service.ts:88` |
| `JsonService.countArrayNode` | 1 | `JsonService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:95` |
| `JsonService.countPrimitiveNode` | 1 | `JsonService.countPrimitiveValue` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:126` |
| `JsonService.countRecordNode` | 1 | `JsonService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:162` |
| `JsonService.stripJsoncComments` | 1 | `JsonService.consumeJsoncCharacter` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/json/json.service.ts:273` |
| `MarkdownService.walk` | 1 | `MarkdownService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:75` |
| `MarkdownService.analyze` | 1 | `MarkdownService.analyzeContents` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:92` |
| `MarkdownService.analyzeContents` | 1 | `MarkdownService.walk` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/markdown/markdown.service.ts:116` |
| `PythonService.analyze` | 1 | `PythonService.runScript` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/python/python.service.ts:79` |
| `JupyterService.collectCell` | 1 | `JupyterService.readSource` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/jupyter/jupyter.service.ts:51` |
| `HclSyntaxService.refuseUnfinishedStatement` | 1 | `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:207` |
| `HclSyntaxService.startAttribute` | 1 | `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:216` |
| `HclSyntaxService.tokenize` | 1 | `HclSyntaxService.readToken` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:235` |
| `HclSyntaxService.trackBracket` | 1 | `HclSyntaxError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/modules/hcl-syntax/hcl-syntax.service.ts:254` |
| `SyntaxService.isSyntaxNode` | 1 | `SyntaxService.isEsqueryNode` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:68` |
| `SyntaxService.parseHcl` | 1 | `HclSyntaxService.parse` | `projects/ic-suite/codometer/codometer-core/src/modules/syntax/syntax.service.ts:148` |
| `ShellService.countLine` | 1 | `ShellService.countStatements` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/shell/shell.service.ts:43` |
| `ShellService.analyze` | 1 | `ShellService.countLine` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/shell/shell.service.ts:91` |
| `TomlService.countLine` | 1 | `TomlService.countKey` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/pattern-languages/modules/toml/toml.service.ts:60` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleFunction` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:53` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleEnum` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:58` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleFunction` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:60` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleFunction` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:62` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleMethodOrAccessor` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:64` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleImport` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:66` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleInterface` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:68` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleMethodOrAccessor` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:70` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleMethodOrAccessor` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:72` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleTypeAlias` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:74` |
| `TypescriptService.anonymous` | 1 | `TypescriptService.handleVariable` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:76` |
| `TypescriptService.collectDeclarationComments` | 1 | `DeclarationCommentsService.measure` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:114` |
| `TypescriptService.getCountersForFile` | 1 | `TypescriptService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:220` |
| `TypescriptService.filter(…)` | 1 | `TypescriptService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:225` |
| `TypescriptService.handleEnum` | 1 | `TypescriptService.hasExportKeyword` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:272` |
| `TypescriptService.handleMethodOrAccessor` | 1 | `TypescriptService.hasAsyncKeyword` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:322` |
| `TypescriptService.handleVariable` | 1 | `TypescriptService.hasExportKeyword` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:344` |
| `TypescriptService.hasAsyncKeyword` | 1 | `TypescriptService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:356` |
| `TypescriptService.hasExportKeyword` | 1 | `TypescriptService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:368` |
| `TypescriptService.scanComments` | 1 | `TypescriptService.countComment` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:392` |
| `TypescriptService.forEachChild(…)` | 1 | `TypescriptService.walkNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:445` |
| `TypescriptService.forEachChild(…)` | 1 | `TypescriptService.walkNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/typescript/typescript.service.ts:452` |
| `YamlService.countCollection` | 1 | `YamlService.countNode` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:44` |
| `YamlService.analyze` | 1 | `YamlService.countDocument` | `projects/ic-suite/codometer/codometer-core/src/modules/languages/modules/yaml/yaml.service.ts:121` |
| `TreeService.isExcluded` | 1 | `TreeService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:46` |
| `TreeService.some(…)` | 1 | `TreeService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:49` |
| `TreeService.isExempt` | 1 | `TreeService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:57` |
| `TreeService.map(…)` | 1 | `TreeService.nameDirectory` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/modules/tree/tree.service.ts:79` |
| `CustomizationService.filter(…)` | 1 | `CustomizationService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:67` |
| `CustomizationService.countMatches` | 1 | `CustomizationService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:102` |
| `CustomizationService.filter(…)` | 1 | `CustomizationService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:103` |
| `CustomizationService.analyze` | 1 | `CustomizationService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:111` |
| `CustomizationService.buildSymbolCounters` | 1 | `CustomizationService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/customization/customization.service.ts:172` |
| `InputsService.findBoundary` | 1 | `InputsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:63` |
| `InputsService.resolveEntryKind` | 1 | `InputsService.isLinkedFile` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:159` |
| `InputsService.map(…)` | 1 | `InputsService.toIncludeBase` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/inputs/inputs.service.ts:260` |
| `LimitsService.bind` | 1 | `UnboundMetricError.constructor` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:40` |
| `LimitsService.describeTargets` | 1 | `LimitsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:71` |
| `LimitsService.map(…)` | 1 | `LimitsService.describeBinding` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/limits/limits.service.ts:154` |
| `SizeService.analyze` | 1 | `SizeService.measureFile` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/size/size.service.ts:72` |
| `MeasureService.excludeOutputPaths` | 1 | `MeasureService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:206` |
| `MeasureService.readLimitFailures` | 1 | `MeasureService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/measure.service.ts:269` |
| `BundleSizesService.bytesOf` | 1 | `BundleSizesService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:40` |
| `BundleSizesService.flatMap(…)` | 1 | `BundleSizesService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:44` |
| `BundleSizesService.filter(…)` | 1 | `BundleSizesService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:46` |
| `BundleSizesService.map(…)` | 1 | `BundleSizesService.weighProject` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/bundle-sizes/bundle-sizes.service.ts:134` |
| `ProjectsService.toSorted(…)` | 1 | `ProjectsService.depth` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/projects/projects.service.ts:47` |
| `NamesService.nameFromSource` | 1 | `NamesService.identifierOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:71` |
| `NamesService.filter(…)` | 1 | `SyntaxService.readValue` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/modules/names/names.service.ts:108` |
| `ItemsService.ancestorsOf` | 1 | `ItemsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:46` |
| `ItemsService.findFolderItems` | 1 | `ItemsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:78` |
| `ItemsService.some(…)` | 1 | `ItemsService.isCounted` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:100` |
| `ItemsService.isClosed` | 1 | `ItemsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:126` |
| `ItemsService.some(…)` | 1 | `ItemsService.matchesAny` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:130` |
| `ItemsService.find(…)` | 1 | `ItemsService.isClosed` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:140` |
| `ItemsService.filter(…)` | 1 | `ItemsService.needsTree` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:149` |
| `ItemsService.projectOf` | 1 | `ProjectsService.locate` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:188` |
| `ItemsService.reaches` | 1 | `ItemsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:195` |
| `ItemsService.flatMap(…)` | 1 | `ItemsService.ancestorsOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:270` |
| `ItemsService.isCounted` | 1 | `ItemsService.matchesAny` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:297` |
| `ItemsService.matchesAny` | 1 | `ItemsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/items/items.service.ts:306` |
| `ContentsService.importedNames` | 1 | `ContentsService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:36` |
| `ContentsService.withoutSpans` | 1 | `ContentsService.toSorted(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:61` |
| `ContentsService.isSame` | 1 | `ContentsService.readCode` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/contents/contents.service.ts:78` |
| `LinesService.trimLines` | 1 | `LinesService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:46` |
| `LinesService.compare(…)` | 1 | `LinesService.weighContent` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/lines/lines.service.ts:67` |
| `OwnershipService.filter(…)` | 1 | `OwnershipService.holdsPath` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:34` |
| `OwnershipService.map(…)` | 1 | `OwnershipService.depthOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:44` |
| `OwnershipService.filter(…)` | 1 | `OwnershipService.depthOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:53` |
| `OwnershipService.holdsPath` | 1 | `OwnershipService.pathPrefixOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/ownership/ownership.service.ts:57` |
| `DecisionsService.bothSidesOf` | 1 | `ContentsService.sideOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:38` |
| `DecisionsService.isDeclarationEdited` | 1 | `ContentsService.readDeclaration` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:162` |
| `DecisionsService.listedChange` | 1 | `DecisionsService.flatMap(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/decisions/decisions.service.ts:239` |
| `PairingService.areAlike` | 1 | `LinesService.areAlike` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:41` |
| `PairingService.filter(…)` | 1 | `PairingService.weighed` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:64` |
| `PairingService.flatMap(…)` | 1 | `PairingService.weighed` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:65` |
| `PairingService.matchBy` | 1 | `PairingService.groupBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:165` |
| `PairingService.place` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:215` |
| `PairingService.renamed` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:217` |
| `PairingService.named` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:219` |
| `PairingService.after` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:236` |
| `PairingService.accepts` | 1 | `PairingService.areAlike` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:245` |
| `PairingService.matchIdentical` | 1 | `PairingService.matchBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:258` |
| `PairingService.after` | 1 | `PairingService.key` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:269` |
| `PairingService.before` | 1 | `PairingService.key` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:270` |
| `PairingService.matchName` | 1 | `PairingService.matchBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:275` |
| `PairingService.named` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:276` |
| `PairingService.accepts` | 1 | `PairingService.areAlike` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:286` |
| `PairingService.matchPath` | 1 | `PairingService.matchBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:296` |
| `PairingService.accepts` | 1 | `PairingService.areAlike` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:298` |
| `PairingService.matchPlace` | 1 | `PairingService.matchBy` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:307` |
| `PairingService.after` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:308` |
| `PairingService.before` | 1 | `PairingService.placeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:310` |
| `PairingService.after` | 1 | `PairingService.after` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:315` |
| `PairingService.before` | 1 | `PairingService.before` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:316` |
| `PairingService.code` | 1 | `PairingService.codeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:388` |
| `PairingService.weighs` | 1 | `PairingService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:396` |
| `PairingService.some(…)` | 1 | `ItemsService.isCounted` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/pairing/pairing.service.ts:398` |
| `UnlistedService.flatMap(…)` | 1 | `UnlistedService.codeOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:47` |
| `UnlistedService.isAccounted` | 1 | `OwnershipService.sitsInside` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:67` |
| `UnlistedService.isIgnored` | 1 | `UnlistedService.every(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:93` |
| `UnlistedService.every(…)` | 1 | `ItemsService.matchesAny` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:98` |
| `UnlistedService.isSkipped` | 1 | `UnlistedService.isIgnored` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/modules/unlisted/unlisted.service.ts:113` |
| `ClassificationService.toSorted(…)` | 1 | `ClassificationService.pathOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:77` |
| `ClassificationService.filter(…)` | 1 | `ItemsService.needsTree` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:95` |
| `ClassificationService.unreadablePaths` | 1 | `ClassificationService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/classification/classification.service.ts:166` |
| `SourceScopeService.limitTargetsInput` | 1 | `SourceScopeService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/source-scope/source-scope.service.ts:22` |
| `SourceScopeService.filter(…)` | 1 | `SourceScopeService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/source-scope/source-scope.service.ts:54` |
| `SourceScopeService.some(…)` | 1 | `SourceScopeService.limitTargetsInput` | `projects/ic-suite/codometer/codometer-core/src/modules/measure/modules/source-scope/source-scope.service.ts:55` |
| `DestinationsService.findConfiguredOutput` | 1 | `DestinationsService.find(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:41` |
| `DestinationsService.resolveJson` | 1 | `DestinationsService.findConfiguredOutput` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:52` |
| `DestinationsService.resolveConsoleMarkdown` | 1 | `DestinationsService.resolveMarkdown` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:186` |
| `DestinationsService.selectScope` | 1 | `DestinationsService.some(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/destinations/destinations.service.ts:213` |
| `ReportService.map(…)` | 1 | `ReportService.buildLimit` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:63` |
| `ReportService.indexLimits` | 1 | `ReportService.buildMetricName` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/report/report.service.ts:79` |
| `ProjectMetricsService.failureOf` | 1 | `ProjectMetricsService.scrub` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:61` |
| `ProjectMetricsService.scrub` | 1 | `ProjectMetricsService.reduce(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:210` |
| `ProjectMetricsService.reduce(…)` | 1 | `ProjectMetricsService.takeOut` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:221` |
| `ProjectMetricsService.takeOut` | 1 | `ProjectMetricsService.replaceAll(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:349` |
| `ProjectMetricsService.map(…)` | 1 | `ProjectMetricsService.load` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:413` |
| `ProjectMetricsService.map(…)` | 1 | `ProjectMetricsService.sidesOf` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/modules/project-metrics/project-metrics.service.ts:419` |
| `ChangesService.map(…)` | 1 | `ProjectsService.locate` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:100` |
| `ChangesService.unique` | 1 | `ChangesService.map(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/changes/changes.service.ts:154` |
| `ConfigurationListingService.describeConfiguration` | 1 | `ConfigurationService.loadConfigurationFile` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:42` |
| `ConfigurationListingService.resolveWalkExclusions` | 1 | `ConfigurationService.loadConfigurationFile` | `projects/ic-suite/codometer/codometer-core/src/modules/run/modules/configuration-listing/configuration-listing.service.ts:72` |
| `RunService.enforcedFailures` | 1 | `RunService.filter(…)` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:117` |
| `RunService.failsRun` | 1 | `RunService.enforcedFailures` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:131` |
| `RunService.readDestination` | 1 | `ConfigurationService.parseOptionalOption` | `projects/ic-suite/codometer/codometer-core/src/modules/run/run.service.ts:279` |

</details>
<!-- callidescope:end -->
