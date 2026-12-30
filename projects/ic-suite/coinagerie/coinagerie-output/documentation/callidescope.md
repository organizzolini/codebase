<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/coinagerie/coinagerie-output`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 135 |
| Files | 34 |
| Calls traced | 188 |
| Call stacks | 15 |
| Deepest stack | 10 |
| Stacks through recursion | 0 |
| Unfollowable calls | 1 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 10 |
| `maximumCallableBreadth` | 4 |

### Call stacks (depth)

**1. `ComparisonReportService.render`** — depth ≥ 10 · exported

```text
🚀 ComparisonReportService.render(…): string | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:157]
   ↳ A comparison as markdown, never longer than asked: empty when nothing changed, and `undefined` when a limit leaves no…
  └─> ComparisonReportService.listRows({ created, deleted, moved, redefined, }: CoinagerieComparison): ComparisonRow[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:127]
     ↳ Every row a report can show, the ones that matter most first.
    └─> MovedRowsService.list(moved: readonly MovedWord[]): ComparisonRow[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:117]
       ↳ The rows of the moved words, first those nothing defines where they went.
      └─> MovedRowsService.listChanged(moved: readonly MovedWord[], isOpen: boolean): ComparisonRow[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:65]
         ↳ The words whose definition moved with them.
        └─> MovedRowsService.toMovedRow(entry: MovedWord, isOpen: boolean): ComparisonRow [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:101]
           ↳ A word whose definition changed with it.
          └─> MovedRowsService.describeSide(label: string, listings: readonly WordListing[]): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:39]
             ↳ One side's definitions, naming projects where they differ.
            └─> MovedRowsService.map(…)({ definition, projects }: WordListing): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:44]
              └─> formatProjects(projects: readonly string[]): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:48]
                 ↳ The projects by name, a long list cut short.
                └─> escapeText(text: string): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:22]
                   ↳ Text with every character of markup written as itself.
                  └─> replaceAll(…)(character: string): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:25]
```

**2. `DeliveryService.check`** — depth ≥ 10 · exported

```text
🚀 DeliveryService.check(args: DeliverArguments): GlossaryDifference[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:95]
   ↳ How each destination differs from the vocabulary, writing nothing.
  └─> DeliveryService.readAll(destinations: DeliveryDestination[]): ReadDestination[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:76]
     ↳ Reads and parses every destination, throwing before anything is written.
    └─> DeliveryService.map(…)(…): { content: string | undefined; destination: DeliveryDestination; glossary: Glossary; } [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:77]
      └─> MarkdownService.read(content: string | undefined, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:226]
         ↳ Reads a destination's glossary; a missing file holds none.
        └─> MarkdownService.parse(content: string, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:201]
           ↳ The glossary in a file's block, or `undefined` without anchors.
          └─> MarkdownService.forEach(…)(text: string, index: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:217]
            └─> MarkdownService.readLine(state: BlockParserState, text: string, line: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:166]
               ↳ Reads one line of the block, or refuses it.
              └─> MarkdownService.readBullet(…): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:103]
                 ↳ Reads one bullet, starting a new word.
                └─> MarkdownService.fail(state: Pick<BlockParserState, "filePath">, line: number, reason: string): never [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:46]
                   ↳ Fails a parse, naming the file and the one-indexed line.
                  └─> MalformedGlossaryError.constructor(location: MalformedGlossaryLocation): MalformedGlossaryError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:400]
```

**3. `DeliveryService.readDefinitions`** — depth ≥ 10 · exported

```text
🚀 DeliveryService.readDefinitions(destinations: DeliveryDestination[]): Glossary [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:105]
   ↳ The definition the destinations give each word they list, the first that has one winning.
  └─> DeliveryService.readAll(destinations: DeliveryDestination[]): ReadDestination[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:76]
     ↳ Reads and parses every destination, throwing before anything is written.
    └─> DeliveryService.map(…)(…): { content: string | undefined; destination: DeliveryDestination; glossary: Glossary; } [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:77]
      └─> MarkdownService.read(content: string | undefined, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:226]
         ↳ Reads a destination's glossary; a missing file holds none.
        └─> MarkdownService.parse(content: string, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:201]
           ↳ The glossary in a file's block, or `undefined` without anchors.
          └─> MarkdownService.forEach(…)(text: string, index: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:217]
            └─> MarkdownService.readLine(state: BlockParserState, text: string, line: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:166]
               ↳ Reads one line of the block, or refuses it.
              └─> MarkdownService.readBullet(…): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:103]
                 ↳ Reads one bullet, starting a new word.
                └─> MarkdownService.fail(state: Pick<BlockParserState, "filePath">, line: number, reason: string): never [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:46]
                   ↳ Fails a parse, naming the file and the one-indexed line.
                  └─> MalformedGlossaryError.constructor(location: MalformedGlossaryLocation): MalformedGlossaryError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:400]
```

<details>
<summary>12 more call stacks</summary>

**4. `DeliveryService.write`** — depth ≥ 10 · exported

```text
🚀 DeliveryService.write(args: DeliverArguments): DeliveryResult[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:120]
   ↳ Rewrites every destination to exactly the vocabulary, keeping definitions still in use.
  └─> DeliveryService.readAll(destinations: DeliveryDestination[]): ReadDestination[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:76]
     ↳ Reads and parses every destination, throwing before anything is written.
    └─> DeliveryService.map(…)(…): { content: string | undefined; destination: DeliveryDestination; glossary: Glossary; } [projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:77]
      └─> MarkdownService.read(content: string | undefined, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:226]
         ↳ Reads a destination's glossary; a missing file holds none.
        └─> MarkdownService.parse(content: string, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:201]
           ↳ The glossary in a file's block, or `undefined` without anchors.
          └─> MarkdownService.forEach(…)(text: string, index: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:217]
            └─> MarkdownService.readLine(state: BlockParserState, text: string, line: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:166]
               ↳ Reads one line of the block, or refuses it.
              └─> MarkdownService.readBullet(…): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:103]
                 ↳ Reads one bullet, starting a new word.
                └─> MarkdownService.fail(state: Pick<BlockParserState, "filePath">, line: number, reason: string): never [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:46]
                   ↳ Fails a parse, naming the file and the one-indexed line.
                  └─> MalformedGlossaryError.constructor(location: MalformedGlossaryLocation): MalformedGlossaryError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:400]
```

**5. `MarkdownService.read`** — depth ≥ 7 · exported

```text
🚀 MarkdownService.read(content: string | undefined, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:226]
   ↳ Reads a destination's glossary; a missing file holds none.
  └─> MarkdownService.parse(content: string, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:201]
     ↳ The glossary in a file's block, or `undefined` without anchors.
    └─> MarkdownService.forEach(…)(text: string, index: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:217]
      └─> MarkdownService.readLine(state: BlockParserState, text: string, line: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:166]
         ↳ Reads one line of the block, or refuses it.
        └─> MarkdownService.readBullet(…): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:103]
           ↳ Reads one bullet, starting a new word.
          └─> MarkdownService.fail(state: Pick<BlockParserState, "filePath">, line: number, reason: string): never [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:46]
             ↳ Fails a parse, naming the file and the one-indexed line.
            └─> MalformedGlossaryError.constructor(location: MalformedGlossaryLocation): MalformedGlossaryError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:400]
```

**6. `JsonService.read`** — depth ≥ 6 · exported

```text
🚀 JsonService.read(content: string | undefined, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:187]
   ↳ Reads a destination's glossary; a missing or blank file holds none.
  └─> JsonService.parse(content: string, filePath: string): Glossary [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:161]
     ↳ The glossary a file holds.
    └─> JsonService.refuseDuplicates(context: JsonParseContext): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:103]
       ↳ Refuses a word listed twice, since `JSON.parse` silently keeps the last definition.
      └─> JsonService.tokenize(content: string): { index: number; text: string; }[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:138]
         ↳ Splits valid JSON into tokens: strings with quotes, brackets, commas, colons, and literals.
        └─> JsonService.endOfToken(content: string, start: number): number [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:45]
           ↳ Where the token starting at `start` ends.
          └─> JsonService.endOfString(content: string, start: number): number [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:34]
             ↳ Where the string opening at `start` ends, past its closing quote.
```

**7. `MarkdownService.parse`** — depth ≥ 6 · exported

```text
🚀 MarkdownService.parse(content: string, filePath: string): Glossary | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:201]
   ↳ The glossary in a file's block, or `undefined` without anchors.
  └─> MarkdownService.forEach(…)(text: string, index: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:217]
    └─> MarkdownService.readLine(state: BlockParserState, text: string, line: number): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:166]
       ↳ Reads one line of the block, or refuses it.
      └─> MarkdownService.readBullet(…): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:103]
         ↳ Reads one bullet, starting a new word.
        └─> MarkdownService.fail(state: Pick<BlockParserState, "filePath">, line: number, reason: string): never [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:46]
           ↳ Fails a parse, naming the file and the one-indexed line.
          └─> MalformedGlossaryError.constructor(location: MalformedGlossaryLocation): MalformedGlossaryError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:400]
```

**8. `JsonService.parse`** — depth ≥ 5 · exported

```text
🚀 JsonService.parse(content: string, filePath: string): Glossary [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:161]
   ↳ The glossary a file holds.
  └─> JsonService.refuseDuplicates(context: JsonParseContext): void [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:103]
     ↳ Refuses a word listed twice, since `JSON.parse` silently keeps the last definition.
    └─> JsonService.tokenize(content: string): { index: number; text: string; }[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:138]
       ↳ Splits valid JSON into tokens: strings with quotes, brackets, commas, colons, and literals.
      └─> JsonService.endOfToken(content: string, start: number): number [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:45]
         ↳ Where the token starting at `start` ends.
        └─> JsonService.endOfString(content: string, start: number): number [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:34]
           ↳ Where the string opening at `start` ends, past its closing quote.
```

**9. `MarkdownService.write`** — depth ≥ 5 · exported

```text
🚀 MarkdownService.write(args: WriteGlossaryArguments): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:283]
   ↳ Writes a glossary as a rendered block.
  └─> MarkdownService.splice(content: string | undefined, block: string): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:256]
     ↳ Puts the block into a file's content: replacing the anchored block, else appending it after a blank line, else standing…
    └─> MarkdownService.findAnchors(lines: string[], filePath: string): AnchorRange | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:57]
       ↳ Where the block sits, or `undefined` without anchors.
      └─> MarkdownService.indexesOf(anchor: string): number[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:61]
        └─> MarkdownService.flatMap(…)(this: undefined, line: string, index: number): number[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:62]
```

**10. `MarkdownService.splice`** — depth ≥ 4 · exported

```text
🚀 MarkdownService.splice(content: string | undefined, block: string): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:256]
   ↳ Puts the block into a file's content: replacing the anchored block, else appending it after a blank line, else standing…
  └─> MarkdownService.findAnchors(lines: string[], filePath: string): AnchorRange | undefined [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:57]
     ↳ Where the block sits, or `undefined` without anchors.
    └─> MarkdownService.indexesOf(anchor: string): number[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:61]
      └─> MarkdownService.flatMap(…)(this: undefined, line: string, index: number): number[] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:62]
```

**11. `JsonService.write`** — depth 3 · exported

```text
🚀 JsonService.write(args: WriteGlossaryArguments): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:208]
   ↳ The destination's whole new content: nothing else is kept.
  └─> JsonService.render(glossary: Glossary): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:196]
     ↳ The whole file: one word per line, sorted by code unit.
    └─> JsonService.map(…)([word, definition]: [string, string]): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:200]
```

**12. `MarkdownService.render`** — depth 3 · exported

```text
🚀 MarkdownService.render(args: RenderMarkdownArguments): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:234]
   ↳ The whole block, anchors included, with no trailing newline.
  └─> MarkdownService.map(…)([word, definition]: [string, string]): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:242]
    └─> MarkdownService.renderBullet(word: string, definition: string): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:188]
       ↳ One word's bullet, with its definition after the colon.
```

**13. `JsonService.render`** — depth 2 · exported

```text
🚀 JsonService.render(glossary: Glossary): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:196]
   ↳ The whole file: one word per line, sorted by code unit.
  └─> JsonService.map(…)([word, definition]: [string, string]): string [projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:200]
```

**14. `ReconciliationService.findDisagreement`** — depth 2 · exported

```text
🚀 ReconciliationService.findDisagreement(words: string[], glossary: Glossary): Disagreement [projects/ic-suite/coinagerie/coinagerie-output/src/modules/reconciliation/reconciliation.service.ts:26]
   ↳ The words missing from the glossary and the words stale in it.
  └─> ReconciliationService.filter(…)(word: string): boolean [projects/ic-suite/coinagerie/coinagerie-output/src/modules/reconciliation/reconciliation.service.ts:30]
```

**15. `ReconciliationService.reconcile`** — depth 2 · exported

```text
🚀 ReconciliationService.reconcile(words: string[], glossary: Glossary): Glossary [projects/ic-suite/coinagerie/coinagerie-output/src/modules/reconciliation/reconciliation.service.ts:40]
   ↳ The glossary `--write` leaves: exactly the vocabulary, sorted, keeping each kept word's definition.
  └─> ReconciliationService.map(…)(word: string): [string, string] [projects/ic-suite/coinagerie/coinagerie-output/src/modules/reconciliation/reconciliation.service.ts:42]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ComparisonLayoutService.renderKept` | 4 | `ComparisonLayoutService.map(…)`, `ComparisonLayoutService.flatMap(…)`, `noteLeftOut`, `sumWords` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:33` |
| `ComparisonLayoutService.render` | 4 | `ComparisonLayoutService.renderKept`, `ComparisonLayoutService.find(…)`, `ComparisonLayoutService.renderWithin`, `noteAllLeftOut` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:78` |
| `CreatedRowsService.describeCreated` | 4 | `CreatedRowsService.describeAlso`, `formatWord`, `CreatedRowsService.describeListing`, `CreatedRowsService.describeListings` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:48` |

<details>
<summary>89 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `CreatedRowsService.listBare` | 4 | `CreatedRowsService.filter(…)`, `CreatedRowsService.groupWords(…)`, `groupWords`, `listGroupRows` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:84` |
| `CreatedRowsService.listDefined` | 4 | `CreatedRowsService.isBare`, `lacksDefinition`, `toRow`, `CreatedRowsService.describeCreated` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:92` |
| `MovedRowsService.listSame` | 4 | `MovedRowsService.filter(…)`, `MovedRowsService.groupWords(…)`, `groupWords`, `listGroupRows` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:86` |
| `MovedRowsService.toMovedRow` | 4 | `MovedRowsService.describeSide`, `toRow`, `formatWord`, `MovedRowsService.describeRoute` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:101` |
| `MovedRowsService.list` | 4 | `MovedRowsService.filter(…)`, `MovedRowsService.filter(…)`, `MovedRowsService.listSame`, `MovedRowsService.listChanged` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:117` |
| `ComparisonReportService.listRows` | 4 | `MovedRowsService.list`, `ComparisonReportService.listRedefined`, `CreatedRowsService.list`, `ComparisonReportService.listDeleted` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:127` |
| `JsonService.parse` | 4 | `JsonService.parseJson`, `JsonService.isObject`, `JsonService.fail`, `JsonService.refuseDuplicates` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:161` |
| `DeliveryService.contentFor` | 4 | `JsonService.write`, `MarkdownService.write`, `DeliveryService.handlerFor`, `ReconciliationService.reconcile` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:50` |
| `renderSection` | 3 | `filter(…)`, `listOpen`, `listFolded` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.constants.ts:64` |
| `CreatedRowsService.describeBarePlace` | 3 | `CreatedRowsService.describeAlso`, `formatProjects`, `projectsOf` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:39` |
| `MovedRowsService.isUnchanged` | 3 | `lacksDefinition`, `MovedRowsService.some(…)`, `MovedRowsService.listDefinitions` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:54` |
| `ComparisonReportService.describeChanges` | 3 | `formatProjects`, `ComparisonReportService.describeChange`, `ComparisonReportService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:54` |
| `ComparisonReportService.describeCounts` | 3 | `ComparisonReportService.filter(…)`, `ComparisonReportService.filter(…)`, `ComparisonReportService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:65` |
| `ComparisonReportService.listDeleted` | 3 | `ComparisonReportService.groupWords(…)`, `groupWords`, `listGroupRows` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:111` |
| `ComparisonReportService.toRedefinedRow` | 3 | `toRow`, `formatWord`, `ComparisonReportService.describeChanges` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:142` |
| `ComparisonReportService.render` | 3 | `ComparisonReportService.listRows`, `ComparisonLayoutService.render`, `ComparisonReportService.describeCounts` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:157` |
| `MarkdownService.readDescription` | 3 | `MarkdownService.findAnchors`, `MarkdownService.findIndex(…)`, `MarkdownService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:149` |
| `MarkdownService.parse` | 3 | `MarkdownService.findAnchors`, `MarkdownService.forEach(…)`, `MarkdownService.flush` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:201` |
| `MarkdownService.write` | 3 | `MarkdownService.splice`, `MarkdownService.render`, `MarkdownService.readDescription` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:283` |
| `DeliveryService.map(…)` | 3 | `JsonService.read`, `MarkdownService.read`, `DeliveryService.handlerFor` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:77` |
| `noteAllLeftOut` | 2 | `noteLeftOut`, `sumWords` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.constants.ts:28` |
| `fold` | 2 | `joinLines`, `sumWords` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.constants.ts:32` |
| `listOpen` | 2 | `filter(…)`, `joinLines` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.constants.ts:47` |
| `listFolded` | 2 | `fold`, `filter(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.constants.ts:54` |
| `CreatedRowsService.describeListing` | 2 | `formatProjects`, `formatDefinition` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:60` |
| `CreatedRowsService.list` | 2 | `CreatedRowsService.listBare`, `CreatedRowsService.listDefined` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:108` |
| `MovedRowsService.describeRoute` | 2 | `formatProjects`, `projectsOf` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:34` |
| `MovedRowsService.map(…)` | 2 | `formatProjects`, `formatDefinition` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:44` |
| `MovedRowsService.listChanged` | 2 | `MovedRowsService.isUnchanged`, `MovedRowsService.toMovedRow` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:65` |
| `ComparisonReportService.map(…)` | 2 | `ComparisonReportService.describeChange`, `formatProjects` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:61` |
| `ComparisonReportService.groupWords(…)` | 2 | `formatProjects`, `projectsOf` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:112` |
| `ComparisonReportService.listRedefined` | 2 | `ComparisonReportService.map(…)`, `ComparisonReportService.groupChanges` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:120` |
| `JsonService.endOfToken` | 2 | `JsonService.endOfString`, `JsonService.isBoundary` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:45` |
| `JsonService.refuseDuplicates` | 2 | `JsonService.tokenize`, `JsonService.fail` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:103` |
| `JsonService.render` | 2 | `JsonService.map(…)`, `JsonService.toSorted(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:196` |
| `MarkdownService.findAnchors` | 2 | `MarkdownService.indexesOf`, `MarkdownService.fail` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:57` |
| `MarkdownService.readBullet` | 2 | `MarkdownService.fail`, `MarkdownService.flush` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:103` |
| `MarkdownService.readContinuation` | 2 | `MarkdownService.fail`, `MarkdownService.from(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:129` |
| `MarkdownService.readLine` | 2 | `MarkdownService.readBullet`, `MarkdownService.readContinuation` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:166` |
| `MarkdownService.render` | 2 | `MarkdownService.map(…)`, `MarkdownService.toSorted(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:234` |
| `ReconciliationService.findDisagreement` | 2 | `ReconciliationService.filter(…)`, `ReconciliationService.filter(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/reconciliation/reconciliation.service.ts:26` |
| `DeliveryService.check` | 2 | `DeliveryService.map(…)`, `DeliveryService.readAll` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:95` |
| `DeliveryService.write` | 2 | `DeliveryService.map(…)`, `DeliveryService.readAll` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:120` |
| `DeliveryService.map(…)` | 2 | `DeliveryService.contentFor`, `DeliveryService.differenceOf` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:121` |
| `escapeText` | 1 | `replaceAll(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:22` |
| `formatDefinition` | 1 | `replaceAll(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:29` |
| `formatWord` | 1 | `escapeText` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:41` |
| `lacksDefinition` | 1 | `some(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:44` |
| `formatProjects` | 1 | `escapeText` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:48` |
| `projectsOf` | 1 | `flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:63` |
| `addToGroup` | 1 | `formatWord` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:74` |
| `groupWords` | 1 | `addToGroup` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:85` |
| `listGroupRows` | 1 | `flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:99` |
| `flatMap(…)` | 1 | `map(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.constants.ts:104` |
| `sumWords` | 1 | `reduce(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.constants.ts:14` |
| `joinLines` | 1 | `map(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.constants.ts:24` |
| `ComparisonLayoutService.flatMap(…)` | 1 | `renderSection` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:43` |
| `ComparisonLayoutService.renderWithin` | 1 | `ComparisonLayoutService.renderKept` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/comparison-layout/comparison-layout.service.ts:49` |
| `CreatedRowsService.describeAlso` | 1 | `formatProjects` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:34` |
| `CreatedRowsService.describeListings` | 1 | `CreatedRowsService.describeListing` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:68` |
| `CreatedRowsService.isBare` | 1 | `CreatedRowsService.every(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:79` |
| `CreatedRowsService.filter(…)` | 1 | `CreatedRowsService.isBare` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:85` |
| `CreatedRowsService.groupWords(…)` | 1 | `CreatedRowsService.describeBarePlace` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/created-rows/created-rows.service.ts:86` |
| `MovedRowsService.describeSide` | 1 | `MovedRowsService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:39` |
| `MovedRowsService.listDefinitions` | 1 | `MovedRowsService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:79` |
| `MovedRowsService.filter(…)` | 1 | `MovedRowsService.isUnchanged` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:90` |
| `MovedRowsService.groupWords(…)` | 1 | `MovedRowsService.describeRoute` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:94` |
| `MovedRowsService.filter(…)` | 1 | `lacksDefinition` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:118` |
| `MovedRowsService.filter(…)` | 1 | `lacksDefinition` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/modules/moved-rows/moved-rows.service.ts:119` |
| `ComparisonReportService.describeChange` | 1 | `formatDefinition` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:46` |
| `ComparisonReportService.filter(…)` | 1 | `lacksDefinition` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:72` |
| `ComparisonReportService.filter(…)` | 1 | `lacksDefinition` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:73` |
| `ComparisonReportService.map(…)` | 1 | `ComparisonReportService.toRedefinedRow` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/comparison-report/comparison-report.service.ts:121` |
| `JsonService.fail` | 1 | `MalformedGlossaryError.constructor` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:66` |
| `JsonService.parseJson` | 1 | `JsonService.fail` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:89` |
| `JsonService.tokenize` | 1 | `JsonService.endOfToken` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:138` |
| `JsonService.read` | 1 | `JsonService.parse` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:187` |
| `JsonService.write` | 1 | `JsonService.render` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/json/json.service.ts:208` |
| `MarkdownService.fail` | 1 | `MalformedGlossaryError.constructor` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:46` |
| `MarkdownService.indexesOf` | 1 | `MarkdownService.flatMap(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:61` |
| `MarkdownService.forEach(…)` | 1 | `MarkdownService.readLine` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:217` |
| `MarkdownService.read` | 1 | `MarkdownService.parse` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:226` |
| `MarkdownService.map(…)` | 1 | `MarkdownService.renderBullet` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:242` |
| `MarkdownService.splice` | 1 | `MarkdownService.findAnchors` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/markdown/markdown.service.ts:256` |
| `ReconciliationService.reconcile` | 1 | `ReconciliationService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/reconciliation/reconciliation.service.ts:40` |
| `DeliveryService.differenceOf` | 1 | `ReconciliationService.findDisagreement` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:59` |
| `DeliveryService.readAll` | 1 | `DeliveryService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:76` |
| `DeliveryService.map(…)` | 1 | `DeliveryService.differenceOf` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:96` |
| `DeliveryService.readDefinitions` | 1 | `DeliveryService.readAll` | `projects/ic-suite/coinagerie/coinagerie-output/src/modules/delivery/delivery.service.ts:105` |

</details>
<!-- callidescope:end -->
