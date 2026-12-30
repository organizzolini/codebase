<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/conformetry/conformetry-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 391 |
| Files | 110 |
| Calls traced | 469 |
| Call stacks | 15 |
| Deepest stack | 13 |
| Stacks through recursion | 3 |
| Unfollowable calls | 7 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 14 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `JupyterService.validateDocument`** — depth 13 · orphan-root

```text
🚀 JupyterService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:169]
   ↳ Reports every notebook difference: envelope, missing cells, cell contents.
  └─> JupyterService.map(…)(…): { error: { differenceType: "code"; expected: string; fix: string; language: "python"; message: string; weight: number; }; weight: number; } [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:189]
    └─> JupyterService.weighMissingCell(args: { cell: PairedCells; document: PreparedValidationDocument; }): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:156]
       ↳ Weighs a cell the notebook lacks, against an empty instance. A flat weight would price a large cell like an empty one.
      └─> JupyterService.validateCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:110]
         ↳ Validates one paired cell with the validator matching its kind.
        └─> MarkdownService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/markdown.service.ts:48]
           ↳ Reports every markdown structure the template requires and the file lacks.
          └─> MarkdownTreeService.compareContainer(args: CompareNodeArguments): CompareNodeResult (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:71]
             ↳ Matches a container node, then descends into it.
            └─> MarkdownTreeService.map(…)(…): { captures: { [x: string]: string; }; differences: MarkdownComparisonError[]; lastMatchedNode: MarkdownNode; totalWeight: number; } (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:98]
              └─> MarkdownTreeService.compareChildren(args: CompareChildrenArguments): CompareChildrenResult (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:161]
                 ↳ Compares one level of two trees, descending into containers.
                └─> MarkdownTreeService.compareLeaf(args: CompareNodeArguments): CompareNodeResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:126]
                   ↳ Matches a leaf node on its own identity, without descending.
                  └─> MarkdownTreeService.findCandidates(args: CompareNodeArguments): MarkdownNode[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:147]
                     ↳ Finds every instance sibling satisfying the template node.
                    └─> MarkdownTreeService.filter(…)(instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:148]
                      └─> MarkdownNodesService.capture(…): Record<string, string> | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:109]
                         ↳ Matches an instance node against a template node, returning placeholder captures.
                        └─> MarkdownNodesService.readText(node: MarkdownNode): string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:169]
                           ↳ Reads a node's rendered plain text.
```

**2. `JsonService.validateDocument`** — depth 12 · orphan-root

```text
🚀 JsonService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/json.service.ts:39]
   ↳ Reports every key or value the template requires and the instance lacks.
  └─> JsonComparisonService.compareArrayItem(…): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:99]
     ↳ Matches one required array entry against the instance array.
    └─> JsonComparisonService.map(…)(instanceItem: JsonValue, index: number): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:154]
      └─> JsonComparisonService.compare(args: CompareJsonArguments): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:295]
         ↳ Compares a template value against an instance value, returning every way the instance fails to contain what the…
        └─> JsonComparisonService.compareArrays(…): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:170]
           ↳ Compares two arrays. Scalars may appear anywhere; objects match the entry with the fewest differences.
          └─> JsonComparisonService.map(…)(templateItem: JsonValue): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:177]
            └─> JsonComparisonService.compareObjects(…): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:184]
               ↳ Compares two objects, requiring every template key to be present.
              └─> JsonComparisonService.map(…)([key, templateValue]: [string, JsonValue]): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:193]
                └─> JsonComparisonService.countNodes(value: JsonValue): number (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:236]
                   ↳ Counts a JSON value and every value nested inside it.
                  └─> JsonComparisonService.reduce(…)(total: number, item: JsonValue): number (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:238]
                    └─> JsonComparisonService.reduce(…)(total: number, nested: JsonValue): number (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:244]
                      └─> JsonComparisonService.isJsonObject(value: JsonValue): value is Record<string, JsonValue> [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:264]
                         ↳ Returns whether a value is a plain JSON object.
```

**3. `TypescriptService.validateDocument`** — depth 12 · orphan-root

```text
🚀 TypescriptService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/typescript.service.ts:168]
   ↳ Reports every declaration and comment the template requires.
  └─> TypescriptService.validateStructure(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/typescript.service.ts:107]
     ↳ Compares the syntax trees and describes each missing declaration.
    └─> TypescriptTreeService.compareBestCandidate(…): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:57]
       ↳ Descends into whichever candidate leaves the least of the template unaccounted for.
      └─> TypescriptTreeService.map(…)(…): { captures: { [x: string]: string; }; differences: TypescriptComparisonError[]; totalWeight: number; } (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:62]
        └─> TypescriptTreeService.compareTree(args: CompareTreeArguments): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:164]
           ↳ Compares one level of two trees, descending into every match.
          └─> TypescriptTreeService.map(…)(templateChild: Node): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:171]
            └─> TypescriptTreeService.compareChild(…): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:83]
               ↳ Matches one template child against the instance's children.
              └─> TypescriptTreeService.flatMap(…)(…): { captures: Record<string, string>; node: Node; }[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:89]
                └─> TypescriptTreeService.matchKey(…): Record<string, string> | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:129]
                   ↳ Matches a template node on its key, returning placeholder captures.
                  └─> TypescriptNodesService.readKey(node: Node): null | string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:195]
                     ↳ Reads a node's identity, or `null` when it has none. A `null` key matches by syntax kind alone.
                    └─> TypescriptNodesService.readDecoratorKey(node: Decorator): null | string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:73]
                       ↳ Keys a decorator by its callee, so `@Injectable()` matches `@Injectable`.
                      └─> TypescriptNodesService.buildDottedName(callee: Node): null | string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:44]
                         ↳ Builds a dotted name such as `Nest.Injectable` from a callee expression.
```

<details>
<summary>12 more call stacks</summary>

**4. `PythonService.validateDocument`** — depth 6 · orphan-root

```text
🚀 PythonService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/python.service.ts:38]
   ↳ Reports every declaration and comment the template requires.
  └─> PythonBridgeService.validatePythonSource(args: RunPythonBridgeArguments): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:153]
     ↳ Compares one Python source against its rendered template.
    └─> PythonBridgeService.map(…)(error: Readonly<Record<string, unknown>>): ConformetryDifference [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:178]
      └─> PythonBridgeService.toConformetryDifference(error: PythonBridgeError): ConformetryDifference [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:128]
         ↳ Maps one snake_case bridge error onto the shared error shape.
        └─> PythonBridgeService.readValues(error: PythonBridgeError): Partial<ConformetryDifference> [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:117]
           ↳ Reads the optional expected and actual values.
          └─> PythonBridgeService.readString(error: PythonBridgeError, key: string): string | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:107]
             ↳ Narrows an untrusted string field from the bridge payload.
```

**5. `LanguagesService.validateDocument`** — depth 5 · orphan-root

```text
🚀 LanguagesService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:74]
  └─> TextService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/text/text.service.ts:115]
     ↳ Reports every template line missing from the instance.
    └─> TextService.findMissingLines(document: PreparedValidationDocument): LineComparison [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/text/text.service.ts:78]
       ↳ Finds template lines the instance does not supply often enough.
      └─> TextService.captureLine(…): Record<string, string> | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/text/text.service.ts:43]
         ↳ Captures what a template line's placeholder values stand for, taking the first unclaimed instance line that fits it as…
        └─> RenderingService.capturePlaceholderValues(…): Record<string, string> | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:76]
           ↳ Reads what each placeholder value in `templateText` stands for in `instanceText`.
```

**6. `MarkdownNodesService.table`** — depth 3 · orphan-root

```text
🚀 MarkdownNodesService.table(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:65]
  └─> MarkdownNodesService.readColumnCount(node: MarkdownNode): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:88]
     ↳ Counts a table's columns from its first row.
    └─> MarkdownNodesService.readChildren(node: MarkdownNode): MarkdownNode[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:164]
       ↳ Reads a node's children, or an empty list for a leaf.
```

**7. `GenerationService.listDirectory`** — depth 2 · orphan-root

```text
🚀 GenerationService.listDirectory(directoryPath: string): Promise<DirectoryEntry[]> [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:37]
  └─> GenerationService.map(…)(entry: Dirent<string>): { isDirectory: boolean; name: string; } [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:40]
```

**8. `MarkdownNodesService.code`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.code(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:32]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

**9. `MarkdownNodesService.heading`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.heading(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:38]
  └─> MarkdownNodesService.readText(node: MarkdownNode): string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:169]
     ↳ Reads a node's rendered plain text.
```

**10. `MarkdownNodesService.html`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.html(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:44]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

**11. `MarkdownNodesService.image`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.image(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:47]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

**12. `MarkdownNodesService.inlineCode`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.inlineCode(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:53]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

**13. `MarkdownNodesService.link`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.link(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:56]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

**14. `MarkdownNodesService.tableRow`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.tableRow(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:71]
  └─> MarkdownNodesService.readChildren(node: MarkdownNode): MarkdownNode[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:164]
     ↳ Reads a node's children, or an empty list for a leaf.
```

**15. `MarkdownNodesService.text`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.text(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:77]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `JsonComparisonService.compareArrayItem` | 8 | `JsonComparisonService.formatPath`, `JsonComparisonService.countNodes`, `JsonComparisonService.isJsonPrimitive`, `JsonComparisonService.find(…)`, `JsonComparisonService.map(…)`, `JsonComparisonService.buildError`, `JsonComparisonService.pickClosestMatch`, `JsonComparisonService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:99` |
| `JsonComparisonService.compare` | 8 | `JsonComparisonService.countContainer`, `JsonComparisonService.compareArrays`, `JsonComparisonService.isJsonObject`, `JsonComparisonService.compareObjects`, `JsonComparisonService.countNodes`, `JsonComparisonService.captureString`, `JsonComparisonService.formatPath`, `JsonComparisonService.buildError` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:295` |
| `JupyterService.validateDocument` | 7 | `JupyterNotebookService.parseNotebook`, `JupyterNotebookService.pairCells`, `JsonComparisonService.compare`, `JupyterService.readEnvelope`, `JupyterService.map(…)`, `JupyterService.map(…)`, `JupyterService.combineFindings` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:169` |

<details>
<summary>213 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ValidationService.validate` | 7 | `InstanceDiscoveryService.matchInstances`, `ValidationService.selectValidators`, `LanguagesService.resolveValidators`, `ValidationService.readTemplateExtensions`, `ValidationService.map(…)`, `ValidationScoringService.scoreInstances`, `ValidationService.assembleResult` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:217` |
| `RunService.generate` | 7 | `RunService.some(…)`, `rejectCommandLine`, `ConfigurationService.resolveConfigurationPath`, `RunService.readConfiguration`, `RunService.chooseTemplate`, `RunService.resolveInputs`, `RunService.generateInstance` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:242` |
| `MarkdownTreeService.compareContainer` | 6 | `MarkdownTreeService.findCandidates`, `MarkdownTreeService.buildError`, `MarkdownNodesService.readChildren`, `MarkdownTreeService.captureFirst`, `MarkdownTreeService.reduce(…)`, `MarkdownTreeService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:71` |
| `PythonBridgeService.toConformetryDifference` | 6 | `PythonBridgeService.readValues`, `PythonBridgeService.readLocations`, `DifferencesService.resolveDifferenceType`, `PythonBridgeService.readString`, `DifferencesService.resolveErrorLanguage`, `PythonBridgeService.readNumber` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:128` |
| `TypescriptNodesService.readKey` | 6 | `TypescriptNodesService.readImportKey`, `TypescriptNodesService.readExportKey`, `TypescriptNodesService.readDecoratorKey`, `TypescriptNodesService.readExpressionStatementKey`, `TypescriptNodesService.readLiteralKey`, `TypescriptNodesService.readNamedKey` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:195` |
| `ValidationService.compareInstance` | 6 | `InstanceDiscoveryService.prepareDocuments`, `ValidationService.readClaimedExtensions`, `FilesService.checkInstanceFiles`, `ValidationService.map(…)`, `ValidationService.flatMap(…)`, `ValidationService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:92` |
| `InstanceDiscoveryLocatingService.findInstances` | 5 | `InstanceDiscoveryLocatingService.resolveGlobSuffix`, `InstanceDiscoveryLocatingService.globEntries`, `InstanceDiscoveryLocatingService.resolveName`, `InstanceDiscoveryLocatingService.map(…)`, `InstanceDiscoveryLocatingService.toSorted(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:225` |
| `InstanceDiscoveryMatchingService.matchInstances` | 5 | `InstanceDiscoveryMatchingService.buildSubstitutions`, `InstanceDiscoveryMatchingService.matchTemplates`, `InstanceDiscoveryMatchingService.filter(…)`, `InstanceDiscoveryMatchingService.map(…)`, `InstanceDiscoveryMatchingService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:100` |
| `JupyterService.combineFindings` | 5 | `JupyterService.map(…)`, `JupyterService.flatMap(…)`, `JupyterService.reduce(…)`, `JupyterService.map(…)`, `JupyterService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:63` |
| `LanguagesService.resolveValidators` | 5 | `LanguagesService.filter(…)`, `LanguagesService.claimingLanguages`, `LanguagesService.flatMap(…)`, `LanguagesService.filter(…)`, `LanguagesService.widenFallback` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:85` |
| `ValidationScoringService.scoreInstance` | 5 | `ValidationScoringService.reduce(…)`, `ScoringService.calculateScore`, `ValidationScoringService.resolveThreshold`, `ValidationScoringService.resolveInstancePath`, `ValidationScoringService.some(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:112` |
| `ValidationService.assembleResult` | 5 | `ValidationScoringService.scoreRun`, `ValidationDeduplicationService.deduplicate`, `ValidationFindingsService.buildUnmatchedResults`, `ValidationService.map(…)`, `ValidationService.every(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:54` |
| `ValidationService.inferPlaceholders` | 5 | `InstanceDiscoveryService.prepareDocuments`, `ValidationService.readClaimedExtensions`, `RunnerService.captureDocuments`, `ValidationService.flatMap(…)`, `ValidationService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:131` |
| `RunService.validate` | 5 | `RunService.readConfiguration`, `RunSelectionService.selectTemplates`, `RunSelectionService.selectInstances`, `RunSelectionService.describeEmptySelection`, `RunService.validateInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:396` |
| `RunService.validateInstances` | 5 | `ValidationService.validate`, `TemplateDiscoveryService.collectTemplates`, `RunService.filter(…)`, `RunService.describeFailure`, `ReportingService.formatReport` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:437` |
| `GenerationService.runGenerator` | 4 | `GenerationService.resolveAdapters`, `GenerationService.normalizeInputs`, `GenerationService.buildSubstitutions`, `GenerationService.renderDirectory` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:197` |
| `InstanceDiscoveryService.resolveInventoriedInstances` | 4 | `InstanceDiscoveryService.takeInventory`, `InstanceDiscoveryService.map(…)`, `InstanceDiscoveryService.filter(…)`, `InstanceDiscoveryService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:191` |
| `InstanceDiscoveryService.resolveInventoriedTemplates` | 4 | `InstanceDiscoveryService.takeInventory`, `InstanceDiscoveryService.filter(…)`, `InstanceDiscoveryService.map(…)`, `InstanceDiscoveryService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:214` |
| `InstanceDiscoveryService.takeInventory` | 4 | `TemplateDiscoveryService.collectTemplates`, `InstanceDiscoveryService.findInstances`, `InstanceDiscoveryService.readInventoryGlobs`, `InstanceDiscoveryService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:253` |
| `JsonComparisonService.map(…)` | 4 | `JsonComparisonService.formatPath`, `JsonComparisonService.countNodes`, `JsonComparisonService.buildError`, `JsonComparisonService.compare` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:193` |
| `MarkdownTreeService.compareLeaf` | 4 | `MarkdownTreeService.findCandidates`, `MarkdownNodesService.countSubtree`, `MarkdownTreeService.buildError`, `MarkdownTreeService.captureFirst` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:126` |
| `TypescriptTreeService.compareChild` | 4 | `TypescriptNodesService.readKey`, `TypescriptTreeService.flatMap(…)`, `TypescriptTreeService.buildError`, `TypescriptTreeService.compareBestCandidate` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:83` |
| `RunnerService.runValidator` | 4 | `RunnerService.map(…)`, `RunnerService.filter(…)`, `RunnerService.filter(…)`, `RunnerService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:92` |
| `RunSelectionService.resolveTemplateName` | 4 | `RunSelectionService.map(…)`, `ConfigurationService.isAtTerminal`, `rejectMissingTemplate`, `ConfigurationService.promptForTemplate` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:133` |
| `RunSelectionService.selectInstances` | 4 | `RunSelectionService.findInstances`, `RunSelectionService.flatMap(…)`, `RunSelectionService.map(…)`, `RunSelectionService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:168` |
| `RunSelectionService.selectTemplates` | 4 | `RunSelectionService.promptForTemplateNames`, `RunSelectionService.find(…)`, `rejectUnknownTemplate`, `RunSelectionService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:203` |
| `RunService.readDirectory` | 4 | `rejectCommandLine`, `missingDirectoryError`, `ParentService.resolveParentDirectory`, `ParentService.resolveChildFolder` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:170` |
| `RunService.listInstances` | 4 | `RunService.readConfiguration`, `InventoryService.shortenInstancePaths`, `InstanceDiscoveryService.resolveInventoriedInstances`, `InventoryService.describeInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:319` |
| `RunService.listTemplates` | 4 | `RunService.readConfiguration`, `InventoryService.shortenTemplatePairings`, `InstanceDiscoveryService.resolveInventoriedTemplates`, `InventoryService.describeTemplates` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:353` |
| `RenderingService.assertEverySubstitutionSupplied` | 3 | `RenderingService.filter(…)`, `RenderingService.collectInterpolatedNames`, `MissingSubstitutionError.constructor` | `projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36` |
| `InstanceDiscoveryLocatingService.findGroupInstances` | 3 | `InstanceDiscoveryLocatingService.filter(…)`, `InstanceDiscoveryLocatingService.filter(…)`, `InstanceDiscoveryLocatingService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:189` |
| `InstanceDiscoveryMatchingService.matchTemplates` | 3 | `InstanceDiscoveryMatchingService.toSorted(…)`, `InstanceDiscoveryMatchingService.filter(…)`, `InstanceDiscoveryMatchingService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158` |
| `InstanceDiscoveryService.readInventoryGlobs` | 3 | `InstanceDiscoveryService.flatMap(…)`, `InstanceDiscoveryService.flatMap(…)`, `InstanceDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:59` |
| `InstanceDiscoveryService.weighInstance` | 3 | `InstanceDiscoveryService.map(…)`, `InstanceDiscoveryMatchingService.matchTemplates`, `InstanceDiscoveryMatchingService.buildSubstitutions` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:81` |
| `InstanceDiscoveryService.map(…)` | 3 | `InstanceDiscoveryService.filter(…)`, `InstanceDiscoveryService.map(…)`, `InstanceDiscoveryService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:134` |
| `JsonComparisonService.countNodes` | 3 | `JsonComparisonService.reduce(…)`, `JsonComparisonService.isJsonObject`, `JsonComparisonService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:236` |
| `MarkdownTreeService.map(…)` | 3 | `MarkdownTreeService.compareChildren`, `MarkdownNodesService.readChildren`, `MarkdownTreeService.captureFirst` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:98` |
| `MarkdownService.validateDocument` | 3 | `MarkdownTreeService.compareChildren`, `MarkdownNodesService.filterNodes`, `MarkdownService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/markdown.service.ts:48` |
| `PythonBridgeService.validatePythonSource` | 3 | `PythonBridgeService.buildBridgeError`, `PythonBridgeService.map(…)`, `ScoringService.sumWeights` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:153` |
| `JupyterNotebookService.pairCells` | 3 | `JupyterNotebookService.groupSourcesByKind`, `JupyterNotebookService.readCellKind`, `JupyterNotebookService.readCellSource` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:80` |
| `JupyterService.validateCell` | 3 | `MarkdownService.validateDocument`, `JupyterService.attributeToCell`, `PythonBridgeService.validatePythonSource` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:110` |
| `TypescriptTreeService.compareTree` | 3 | `TypescriptNodesService.readChildren`, `TypescriptTreeService.reduce(…)`, `TypescriptTreeService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:164` |
| `TypescriptService.validateDocument` | 3 | `TypescriptService.parseSourceFile`, `TypescriptService.validateStructure`, `TypescriptService.validateComments` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/typescript.service.ts:168` |
| `FilesService.checkInstanceFiles` | 3 | `InstanceDiscoveryService.resolveInstanceFiles`, `FilesService.buildMissingDifference`, `FilesService.countExpectedFiles` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/files/files.service.ts:90` |
| `ValidationFindingsService.reportMissingPlaceholders` | 3 | `ValidationFindingsService.filter(…)`, `ValidationFindingsService.map(…)`, `ValidationFindingsService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:104` |
| `ValidationScoringService.totalScores` | 3 | `ValidationScoringService.reduce(…)`, `ValidationScoringService.reduce(…)`, `ScoringService.calculateScore` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:80` |
| `ValidationService.map(…)` | 3 | `ValidationService.inferPlaceholders`, `ValidationFindingsService.reportMissingPlaceholders`, `ValidationService.compareInstance` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:230` |
| `RunSelectionService.describeEmptySelection` | 3 | `RunSelectionService.map(…)`, `RunSelectionService.map(…)`, `RunSelectionService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:95` |
| `RunService.chooseTemplate` | 3 | `RunSelectionService.resolveTemplateName`, `RunService.findDefinition`, `RunService.readDirectory` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:77` |
| `RunService.findDefinition` | 3 | `RunService.find(…)`, `rejectUnknownTemplate`, `RunService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:135` |
| `RunService.resolveInputs` | 3 | `ConfigurationService.describeInputs`, `ConfigurationService.resolveGeneratorInputs`, `rejectCommandLine` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:210` |
| `GenerationService.renderDirectory` | 2 | `RenderingService.renderPath`, `GenerationService.renderFile` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:110` |
| `ParentService.resolveParentDirectory` | 2 | `ParentService.findUnits`, `InputError.constructor` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/modules/parent/parent.service.ts:86` |
| `TemplateDiscoveryService.collectTemplate` | 2 | `TemplateDiscoveryService.collectFilePaths`, `TemplateDiscoveryService.collectPlaceholderNames` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:116` |
| `TemplateDiscoveryService.prepareDocument` | 2 | `TemplateDiscoveryService.resolveInstanceFilePath`, `RenderingService.renderContent` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:189` |
| `InstanceDiscoveryMatchingService.fillPlaceholders` | 2 | `InstanceDiscoveryMatchingService.map(…)`, `InstanceDiscoveryMatchingService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:64` |
| `InstanceDiscoveryMatchingService.map(…)` | 2 | `InstanceDiscoveryMatchingService.fillPlaceholders`, `TemplateDiscoveryService.countMatchingFiles` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164` |
| `InstanceDiscoveryDirectoriesService.matchesSegments` | 2 | `InstanceDiscoveryDirectoriesService.some(…)`, `InstanceDiscoveryDirectoriesService.toSegmentExpression` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:25` |
| `JsonComparisonService.compareArrays` | 2 | `JsonComparisonService.combine`, `JsonComparisonService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:170` |
| `JsonComparisonService.compareObjects` | 2 | `JsonComparisonService.combine`, `JsonComparisonService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:184` |
| `MarkdownNodesService.link` | 2 | `MarkdownNodesService.sameField`, `MarkdownNodesService.readText` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:56` |
| `MarkdownNodesService.capture` | 2 | `MarkdownNodesService.readText`, `RenderingService.capturePlaceholderValues` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:109` |
| `MarkdownNodesService.countSubtree` | 2 | `MarkdownNodesService.reduce(…)`, `MarkdownNodesService.readChildren` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:142` |
| `MarkdownTreeService.buildError` | 2 | `MarkdownNodesService.readText`, `MarkdownNodesService.countSubtree` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:37` |
| `MarkdownTreeService.compareChildren` | 2 | `MarkdownTreeService.compareContainer`, `MarkdownTreeService.compareLeaf` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:161` |
| `JupyterNotebookService.groupSourcesByKind` | 2 | `JupyterNotebookService.readCellKind`, `JupyterNotebookService.readCellSource` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:31` |
| `TextService.findMissingLines` | 2 | `TextService.countLines`, `TextService.captureLine` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/text/text.service.ts:78` |
| `TextService.validateDocument` | 2 | `TextService.findMissingLines`, `TextService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/text/text.service.ts:115` |
| `TypescriptCommentsService.compareComments` | 2 | `TypescriptCommentsService.extractComments`, `TypescriptCommentsService.findIndex(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-comments/typescript-comments.service.ts:41` |
| `TypescriptCommentsService.extractComments` | 2 | `TypescriptCommentsService.visit`, `TypescriptCommentsService.toSorted(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-comments/typescript-comments.service.ts:71` |
| `TypescriptNodesService.readExpressionStatementKey` | 2 | `TypescriptNodesService.buildDottedName`, `TypescriptNodesService.readLiteralKey` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:96` |
| `TypescriptNodesService.countSubtree` | 2 | `TypescriptNodesService.reduce(…)`, `TypescriptNodesService.readChildren` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:171` |
| `TypescriptTreeService.buildError` | 2 | `TypescriptNodesService.readKindLabel`, `TypescriptNodesService.countSubtree` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:38` |
| `TypescriptTreeService.compareBestCandidate` | 2 | `TypescriptTreeService.reduce(…)`, `TypescriptTreeService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:57` |
| `TypescriptTreeService.flatMap(…)` | 2 | `TypescriptTreeService.matchKind`, `TypescriptTreeService.matchKey` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:89` |
| `TypescriptTreeService.matchKey` | 2 | `TypescriptNodesService.readKey`, `RenderingService.capturePlaceholderValues` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:129` |
| `TypescriptService.validateComments` | 2 | `TypescriptCommentsService.compareComments`, `TypescriptService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/typescript.service.ts:75` |
| `TypescriptService.validateStructure` | 2 | `TypescriptTreeService.compareTree`, `TypescriptService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/typescript.service.ts:107` |
| `FilesService.buildMissingDifference` | 2 | `DifferencesService.buildMissingFileDifference`, `DifferencesService.buildMissingDirectoryDifference` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/files/files.service.ts:48` |
| `ValidationDeduplicationService.deduplicate` | 2 | `ValidationDeduplicationService.selectOwners`, `ValidationDeduplicationService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:78` |
| `ValidationFindingsService.buildUnmatchedResults` | 2 | `ValidationFindingsService.resolveTemplatesRootPath`, `ValidationFindingsService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:66` |
| `ValidationScoringService.map(…)` | 2 | `ScoringService.sumWeights`, `ScoringService.calculateScore` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:63` |
| `ValidationScoringService.scoreInstances` | 2 | `ValidationScoringService.scoreInstance`, `ValidationScoringService.resolveScoreKey` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:147` |
| `ValidationScoringService.scoreRun` | 2 | `ValidationScoringService.scoreFileResults`, `ValidationScoringService.totalScores` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:174` |
| `RunSelectionService.findInstances` | 2 | `RunSelectionService.flatMap(…)`, `InstanceDiscoveryService.readWorkspaceGroups` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:48` |
| `RunSelectionService.promptForTemplateNames` | 2 | `ConfigurationService.isAtTerminal`, `ConfigurationService.promptForTemplates` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:78` |
| `RunService.describeFailure` | 2 | `RunService.map(…)`, `RunService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:115` |
| `RunService.readConfiguration` | 2 | `ConfigurationService.loadConformetryConfiguration`, `rejectConfiguration` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:153` |
| `MissingSubstitutionError.constructor` | 1 | `MissingSubstitutionError.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.constants.ts:20` |
| `RenderingService.collectInterpolatedNames` | 1 | `RenderingService.walk` | `projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112` |
| `RenderingService.renderContent` | 1 | `RenderingService.assertEverySubstitutionSupplied` | `projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:148` |
| `RenderingService.renderPath` | 1 | `RenderingService.assertEverySubstitutionSupplied` | `projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172` |
| `GenerationService.listDirectory` | 1 | `GenerationService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:37` |
| `GenerationService.buildSubstitutions` | 1 | `RenderingService.buildNameSubstitutions` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:72` |
| `GenerationService.renderFile` | 1 | `RenderingService.renderContent` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:159` |
| `ParentService.resolveChildFolder` | 1 | `ParentService.findLast(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/modules/parent/parent.service.ts:65` |
| `TemplateDiscoveryService.collectPlaceholderNames` | 1 | `TemplateDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:67` |
| `TemplateDiscoveryService.flatMap(…)` | 1 | `TemplateDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:73` |
| `TemplateDiscoveryService.flatMap(…)` | 1 | `RenderingService.collectInterpolatedNames` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:77` |
| `TemplateDiscoveryService.assertTemplatesExist` | 1 | `MissingTemplateError.constructor` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:92` |
| `TemplateDiscoveryService.collectTemplates` | 1 | `TemplateDiscoveryService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:138` |
| `TemplateDiscoveryService.map(…)` | 1 | `TemplateDiscoveryService.collectTemplate` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:142` |
| `TemplateDiscoveryService.countMatchingFiles` | 1 | `TemplateDiscoveryService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:159` |
| `TemplateDiscoveryService.filter(…)` | 1 | `TemplateDiscoveryService.resolveInstanceFilePath` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:168` |
| `TemplateDiscoveryService.resolveInstanceFilePath` | 1 | `RenderingService.renderPath` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:215` |
| `InstanceDiscoveryLocatingService.expandGroup` | 1 | `InstanceDiscoveryLocatingService.findInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63` |
| `InstanceDiscoveryLocatingService.globEntries` | 1 | `InstanceDiscoveryLocatingService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93` |
| `InstanceDiscoveryLocatingService.filter(…)` | 1 | `InstanceDiscoveryLocatingService.isExcluded` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:103` |
| `InstanceDiscoveryLocatingService.isExcluded` | 1 | `InstanceDiscoveryLocatingService.some(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:112` |
| `InstanceDiscoveryLocatingService.resolveGlobSuffix` | 1 | `InstanceDiscoveryLocatingService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:150` |
| `InstanceDiscoveryLocatingService.flatMap(…)` | 1 | `InstanceDiscoveryLocatingService.expandGroup` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193` |
| `InstanceDiscoveryLocatingService.filter(…)` | 1 | `InstanceDiscoveryLocatingService.isInside` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:200` |
| `InstanceDiscoveryLocatingService.map(…)` | 1 | `InstanceDiscoveryLocatingService.deriveLocationSubstitutions` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:264` |
| `InstanceDiscoveryMatchingService.map(…)` | 1 | `RenderingService.createPlaceholderValue` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:71` |
| `InstanceDiscoveryMatchingService.buildSubstitutions` | 1 | `RenderingService.buildNameSubstitutions` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:87` |
| `InstanceDiscoveryMatchingService.toSorted(…)` | 1 | `InstanceDiscoveryMatchingService.compareMatches` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:189` |
| `InstanceDiscoveryService.flatMap(…)` | 1 | `InstanceDiscoveryService.readWorkspaceGroups` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:69` |
| `InstanceDiscoveryService.findGroupInstances` | 1 | `InstanceDiscoveryLocatingService.findGroupInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:108` |
| `InstanceDiscoveryService.findInstances` | 1 | `InstanceDiscoveryLocatingService.findInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:113` |
| `InstanceDiscoveryService.matchInstances` | 1 | `InstanceDiscoveryMatchingService.matchInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:118` |
| `InstanceDiscoveryService.prepareDocuments` | 1 | `InstanceDiscoveryService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:129` |
| `InstanceDiscoveryService.map(…)` | 1 | `TemplateDiscoveryService.prepareDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:140` |
| `InstanceDiscoveryService.readWorkspaceGroups` | 1 | `InstanceDiscoveryService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:159` |
| `InstanceDiscoveryService.filter(…)` | 1 | `InstanceGroupService.isProjectScoped` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:162` |
| `InstanceDiscoveryService.resolveInstanceFiles` | 1 | `InstanceDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:168` |
| `InstanceDiscoveryService.flatMap(…)` | 1 | `InstanceDiscoveryService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:169` |
| `InstanceDiscoveryService.map(…)` | 1 | `TemplateDiscoveryService.resolveInstanceFilePath` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:170` |
| `InstanceDiscoveryService.map(…)` | 1 | `InstanceDiscoveryService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:200` |
| `InstanceDiscoveryService.map(…)` | 1 | `InstanceDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:226` |
| `InstanceDiscoveryService.flatMap(…)` | 1 | `InstanceDiscoveryService.find(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:227` |
| `InstanceDiscoveryService.map(…)` | 1 | `InstanceDiscoveryService.weighInstance` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:265` |
| `InstanceDiscoveryDirectoriesService.some(…)` | 1 | `InstanceDiscoveryDirectoriesService.matchesSegments` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:37` |
| `InstanceDiscoveryDirectoriesService.toSegmentExpression` | 1 | `InstanceDiscoveryDirectoriesService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:63` |
| `InstanceDiscoveryDirectoriesService.matchesDirectoryPattern` | 1 | `InstanceDiscoveryDirectoriesService.matchesSegments` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:79` |
| `InstanceDiscoveryDirectoriesService.staticDirectoryPrefix` | 1 | `InstanceDiscoveryDirectoriesService.findIndex(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:90` |
| `ScoringService.sumWeights` | 1 | `ScoringService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/scoring/scoring.service.ts:45` |
| `JsonComparisonService.captureString` | 1 | `RenderingService.capturePlaceholderValues` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:67` |
| `JsonComparisonService.combine` | 1 | `JsonComparisonService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:85` |
| `JsonComparisonService.map(…)` | 1 | `JsonComparisonService.captureString` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:113` |
| `JsonComparisonService.map(…)` | 1 | `JsonComparisonService.compare` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:154` |
| `JsonComparisonService.map(…)` | 1 | `JsonComparisonService.compareArrayItem` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:177` |
| `JsonComparisonService.reduce(…)` | 1 | `JsonComparisonService.countNodes` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:238` |
| `JsonComparisonService.reduce(…)` | 1 | `JsonComparisonService.countNodes` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:244` |
| `JsonComparisonService.formatPath` | 1 | `JsonComparisonService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:253` |
| `JsonComparisonService.pickClosestMatch` | 1 | `JsonComparisonService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:280` |
| `JsonComparisonService.reduce(…)` | 1 | `ScoringService.sumWeights` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:281` |
| `JsonService.validateDocument` | 1 | `JsonComparisonService.compare` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/json.service.ts:39` |
| `MarkdownNodesService.code` | 1 | `MarkdownNodesService.sameField` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:32` |
| `MarkdownNodesService.heading` | 1 | `MarkdownNodesService.readText` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:38` |
| `MarkdownNodesService.html` | 1 | `MarkdownNodesService.sameField` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:44` |
| `MarkdownNodesService.image` | 1 | `MarkdownNodesService.sameField` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:47` |
| `MarkdownNodesService.inlineCode` | 1 | `MarkdownNodesService.sameField` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:53` |
| `MarkdownNodesService.table` | 1 | `MarkdownNodesService.readColumnCount` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:65` |
| `MarkdownNodesService.tableRow` | 1 | `MarkdownNodesService.readChildren` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:71` |
| `MarkdownNodesService.text` | 1 | `MarkdownNodesService.sameField` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:77` |
| `MarkdownNodesService.readColumnCount` | 1 | `MarkdownNodesService.readChildren` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:88` |
| `MarkdownNodesService.reduce(…)` | 1 | `MarkdownNodesService.countSubtree` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:147` |
| `MarkdownNodesService.filterNodes` | 1 | `MarkdownNodesService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:153` |
| `MarkdownTreeService.captureFirst` | 1 | `MarkdownNodesService.capture` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:52` |
| `MarkdownTreeService.reduce(…)` | 1 | `ScoringService.sumWeights` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:115` |
| `MarkdownTreeService.findCandidates` | 1 | `MarkdownTreeService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:147` |
| `MarkdownTreeService.filter(…)` | 1 | `MarkdownNodesService.capture` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:148` |
| `DifferencesService.resolveDifferenceType` | 1 | `DifferencesService.find(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/differences/differences.service.ts:75` |
| `DifferencesService.resolveErrorLanguage` | 1 | `DifferencesService.find(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/differences/differences.service.ts:88` |
| `PythonBridgeService.readLocations` | 1 | `PythonBridgeService.readNumber` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:80` |
| `PythonBridgeService.readValues` | 1 | `PythonBridgeService.readString` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:117` |
| `PythonBridgeService.map(…)` | 1 | `PythonBridgeService.toConformetryDifference` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:178` |
| `JupyterNotebookService.readCellSource` | 1 | `JupyterNotebookService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:57` |
| `JupyterNotebookService.parseNotebook` | 1 | `JupyterNotebookService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:119` |
| `JupyterService.attributeToCell` | 1 | `JupyterService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:50` |
| `JupyterService.weighMissingCell` | 1 | `JupyterService.validateCell` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:156` |
| `JupyterService.map(…)` | 1 | `JupyterService.weighMissingCell` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:189` |
| `JupyterService.map(…)` | 1 | `JupyterService.validateCell` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:204` |
| `PythonService.validateDocument` | 1 | `PythonBridgeService.validatePythonSource` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/python.service.ts:38` |
| `TextService.captureLine` | 1 | `RenderingService.capturePlaceholderValues` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/text/text.service.ts:43` |
| `TypescriptNodesService.readDecoratorKey` | 1 | `TypescriptNodesService.buildDottedName` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:73` |
| `TypescriptNodesService.readNamedKey` | 1 | `TypescriptNodesService.isNode` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:141` |
| `TypescriptNodesService.reduce(…)` | 1 | `TypescriptNodesService.countSubtree` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:172` |
| `TypescriptNodesService.readChildren` | 1 | `TypescriptNodesService.forEachChild(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:178` |
| `TypescriptTreeService.map(…)` | 1 | `TypescriptTreeService.compareTree` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:62` |
| `TypescriptTreeService.reduce(…)` | 1 | `ScoringService.sumWeights` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:74` |
| `TypescriptTreeService.map(…)` | 1 | `TypescriptTreeService.compareChild` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:171` |
| `TypescriptService.map(…)` | 1 | `TypescriptService.readLocation` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/typescript.service.ts:81` |
| `TypescriptService.map(…)` | 1 | `TypescriptService.readLocation` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/typescript.service.ts:116` |
| `LanguagesService.validateDocument` | 1 | `TextService.validateDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:74` |
| `LanguagesService.filter(…)` | 1 | `LanguagesService.some(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:88` |
| `FilesService.countExpectedFiles` | 1 | `FilesService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/files/files.service.ts:74` |
| `RunnerService.captureDocuments` | 1 | `RunnerService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:68` |
| `RunnerService.reduce(…)` | 1 | `RunnerService.find(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:73` |
| `RunnerService.find(…)` | 1 | `RunnerService.claimsDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:74` |
| `RunnerService.filter(…)` | 1 | `RunnerService.claimsDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:96` |
| `RunnerService.map(…)` | 1 | `RunnerService.validateDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:99` |
| `ValidationDeduplicationService.selectOwners` | 1 | `ValidationDeduplicationService.compareInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:50` |
| `ValidationDeduplicationService.flatMap(…)` | 1 | `ValidationDeduplicationService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:82` |
| `ValidationDeduplicationService.filter(…)` | 1 | `ValidationDeduplicationService.resolveFindingKey` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:83` |
| `ValidationFindingsService.resolveTemplatesRootPath` | 1 | `ValidationFindingsService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:55` |
| `ValidationFindingsService.map(…)` | 1 | `ValidationFindingsService.describeReason` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:72` |
| `ValidationFindingsService.map(…)` | 1 | `ValidationFindingsService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:116` |
| `ValidationFindingsService.filter(…)` | 1 | `ValidationFindingsService.some(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:119` |
| `ValidationScoringService.scoreFileResults` | 1 | `ValidationScoringService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:60` |
| `ValidationScoringService.reduce(…)` | 1 | `ScoringService.sumWeights` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:113` |
| `ValidationScoringService.some(…)` | 1 | `ValidationScoringService.some(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:130` |
| `ValidationService.map(…)` | 1 | `RunnerService.runValidator` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:103` |
| `ValidationService.readClaimedExtensions` | 1 | `ValidationService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:171` |
| `ValidationService.readTemplateExtensions` | 1 | `ValidationService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:180` |
| `ValidationService.flatMap(…)` | 1 | `ValidationService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:183` |
| `ValidationService.selectValidators` | 1 | `ValidationService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:193` |
| `rejectMissingTemplate` | 1 | `rejectCommandLine` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.constants.ts:51` |
| `rejectUnknownTemplate` | 1 | `rejectCommandLine` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.constants.ts:59` |
| `RunSelectionService.flatMap(…)` | 1 | `InstanceDiscoveryService.findInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:56` |
| `RunSelectionService.filter(…)` | 1 | `InstanceDiscoveryService.readWorkspaceGroups` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:103` |
| `RunService.map(…)` | 1 | `ReportingService.formatPercentage` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:119` |
| `RunService.generateInstance` | 1 | `GenerationService.runGenerator` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:291` |

</details>
<!-- callidescope:end -->
