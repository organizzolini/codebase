<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/coinagerie/coinagerie-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 89 |
| Files | 41 |
| Calls traced | 108 |
| Call stacks | 2 |
| Deepest stack | 6 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 13 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `LanguagesService.constructor`** — depth 6 · orphan-root

```text
🚀 LanguagesService.constructor(…): LanguagesService [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/languages.service.ts:22]
  └─> LanguagesService.set(…)(content: string, filePath: string): string[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/languages.service.ts:31]
    └─> TypescriptService.tokenize(content: string, filePath: string): string[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:63]
       ↳ Every identifier in a source file, in order, repeats kept. The path only picks the dialect (TSX, JSX, or plain).
      └─> TypescriptService.visit(node: ts.Node): void [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:73]
        └─> TypescriptService.readIdentifier(node: ts.Node): string | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:46]
           ↳ The identifier a node spells, or `undefined` when it spells none.
          └─> TypescriptService.isQuotedName(node: ts.Node): node is ts.StringLiteral [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:34]
             ↳ Whether a node is a string literal naming a key, such as `"quoted-key"`.
```

**2. `LexicalLanguagesService.constructor`** — depth 5 · orphan-root

```text
🚀 LexicalLanguagesService.constructor(scannerService: ScannerService): LexicalLanguagesService [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/lexical-languages.service.ts:16]
  └─> LexicalLanguagesService.set(…)(content: string): string[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/lexical-languages.service.ts:19]
    └─> ScannerService.scan(content: string, grammar: LexicalGrammar): string[] [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/modules/scanner/scanner.service.ts:104]
       ↳ Every identifier in a file written in the grammar's language, in the order written, repeats kept.
      └─> ScannerService.readToken(…): LexicalToken | undefined [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/modules/scanner/scanner.service.ts:66]
         ↳ The token at `index`, or `undefined` when only punctuation is there.
        └─> ScannerService.matchAt(pattern: RegExp, content: string, index: number): null | RegExpExecArray [projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/modules/scanner/scanner.service.ts:55]
           ↳ Whether the text at `index` matches a sticky pattern.
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `RunService.collect` | 8 | `RunService.prepare`, `RunService.selectMode`, `RunService.print`, `RunService.judge`, `RunService.failed`, `RunService.checkEntries`, `RunService.reportWritten`, `RunService.isFilesystemRefusal` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:353` |
| `DiscoveryService.discover` | 7 | `DiscoveryService.findRepositoryRoot`, `DiscoveryService.map(…)`, `DiscoveryService.filter(…)`, `DiscoveryService.map(…)`, `DiscoveryService.filter(…)`, `DiscoveryService.walk`, `DiscoveryService.readAncestorScopes` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:145` |
| `VocabularyService.collect` | 7 | `DiscoveryService.discover`, `VocabularyService.map(…)`, `VocabularyService.excludedHeadwords`, `VocabularyService.collectFile`, `FoldingService.headword`, `VocabularyService.matchesPattern`, `VocabularyService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:95` |

<details>
<summary>42 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `DiscoveryService.walk` | 4 | `DiscoveryService.toPosix`, `IgnoreRulesService.readScope`, `DiscoveryService.flatMap(…)`, `DiscoveryService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:100` |
| `RunService.judge` | 4 | `RunService.filter(…)`, `DeliveryService.check`, `RunService.filter(…)`, `DeliveryService.write` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:134` |
| `RunService.loadConfiguration` | 4 | `RunService.failed`, `ConfigurationPathRequiredError.constructor`, `ConfigurationService.loadConfiguration`, `RunService.overridesFrom` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:158` |
| `RunService.prepare` | 4 | `RunService.rejectionOf`, `RunService.failed`, `RunService.loadConfiguration`, `RunService.collectWords` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:193` |
| `RunService.batch` | 4 | `ConfigurationService.loadConfiguration`, `VocabularyService.collect`, `RunService.judge`, `RunService.verdictOf` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:309` |
| `YamlService.tokenize` | 3 | `YamlService.isInsideBlock`, `YamlService.readLine`, `YamlService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/yaml/yaml.service.ts:85` |
| `DiscoveryService.readAncestorScopes` | 3 | `DiscoveryService.filter(…)`, `DiscoveryService.toPosix`, `DiscoveryService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:73` |
| `DiscoveryService.flatMap(…)` | 3 | `IgnoreRulesService.isIgnored`, `DiscoveryService.isExcludedFolder`, `DiscoveryService.walk` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:115` |
| `WordsService.splitIdentifier` | 3 | `WordsService.filter(…)`, `WordsService.map(…)`, `WordsService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/words/words.service.ts:40` |
| `VocabularyService.collectFile` | 3 | `WordsService.splitPath`, `LanguagesService.tokenizerFor`, `VocabularyService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:38` |
| `RunService.print` | 3 | `ComparisonService.reconcile`, `JsonService.render`, `MarkdownService.render` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:224` |
| `ScannerService.readToken` | 2 | `ScannerService.matchAt`, `ScannerService.isKey` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/modules/scanner/scanner.service.ts:66` |
| `YamlService.readLine` | 2 | `YamlService.indentOf`, `YamlService.matchRule` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/yaml/yaml.service.ts:60` |
| `LanguagesService.set(…)` | 2 | `TypescriptService.tokenize`, `YamlService.tokenize` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/languages.service.ts:31` |
| `DiscoveryService.isExcludedFolder` | 2 | `DiscoveryService.toPosix`, `DiscoveryService.some(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:52` |
| `DiscoveryService.isSelected` | 2 | `DiscoveryService.some(…)`, `DiscoveryService.some(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:63` |
| `RunService.checkEntries` | 2 | `RunService.succeeded`, `RunService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:62` |
| `RunService.collectWords` | 2 | `VocabularyService.collect`, `RunService.failed` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:89` |
| `RunService.reportWritten` | 2 | `RunService.succeeded`, `RunService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:249` |
| `RunService.verdictOf` | 2 | `RunService.relative`, `RunService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:274` |
| `ScannerService.scan` | 1 | `ScannerService.readToken` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/modules/scanner/scanner.service.ts:104` |
| `LexicalLanguagesService.constructor` | 1 | `LexicalLanguagesService.set(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/lexical-languages.service.ts:16` |
| `LexicalLanguagesService.set(…)` | 1 | `ScannerService.scan` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/lexical-languages/lexical-languages.service.ts:19` |
| `TypescriptService.readIdentifier` | 1 | `TypescriptService.isQuotedName` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:46` |
| `TypescriptService.tokenize` | 1 | `TypescriptService.visit` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:63` |
| `TypescriptService.visit` | 1 | `TypescriptService.readIdentifier` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/typescript/typescript.service.ts:73` |
| `YamlService.isInsideBlock` | 1 | `YamlService.indentOf` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/modules/yaml/yaml.service.ts:33` |
| `LanguagesService.constructor` | 1 | `LanguagesService.set(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/languages.service.ts:22` |
| `LanguagesService.tokenizerFor` | 1 | `LexicalLanguagesService.tokenizerFor` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/languages/languages.service.ts:52` |
| `IgnoreRulesService.isIgnored` | 1 | `IgnoreRulesService.toScopedPath` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/ignore-rules.service.ts:47` |
| `DiscoveryService.flatMap(…)` | 1 | `IgnoreRulesService.readScope` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:81` |
| `DiscoveryService.map(…)` | 1 | `DiscoveryService.toPosix` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:156` |
| `DiscoveryService.filter(…)` | 1 | `DiscoveryService.isSelected` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/discovery/discovery.service.ts:159` |
| `FoldingService.headword` | 1 | `FoldingService.fold` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/folding/folding.service.ts:41` |
| `WordsService.filter(…)` | 1 | `WordsService.isTerm` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/words/words.service.ts:45` |
| `WordsService.splitPath` | 1 | `WordsService.splitIdentifier` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/modules/words/words.service.ts:51` |
| `VocabularyService.flatMap(…)` | 1 | `WordsService.splitIdentifier` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:53` |
| `VocabularyService.excludedHeadwords` | 1 | `FoldingService.headword` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:62` |
| `VocabularyService.matchesPattern` | 1 | `VocabularyService.some(…)` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/vocabulary/vocabulary.service.ts:80` |
| `RunService.map(…)` | 1 | `RunService.failure` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:74` |
| `RunService.failed` | 1 | `RunService.failure` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:106` |
| `RunService.map(…)` | 1 | `RunService.relative` | `projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts:294` |

</details>
<!-- callidescope:end -->
