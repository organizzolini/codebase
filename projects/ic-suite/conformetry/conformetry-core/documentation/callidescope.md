<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/conformetry/conformetry-core`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 410 |
| Files | 110 |
| Calls traced | 505 |
| Call stacks | 77 |
| Deepest stack | 22 |
| Stacks through recursion | 17 |
| Unfollowable calls | 5 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 24 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `RunService.validate`** — depth ≥ 22 · exported

```text
🚀 RunService.validate(args: ValidateRunArguments): Promise<ValidateOutcome> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:401]
   ↳ Narrows the run to the selected templates and instances, then validates.
  └─> RunService.validateInstances(args: ValidateInstancesArguments): ValidatedRun [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:446]
     ↳ Measures instances against the configured templates and renders the report.
    └─> ValidationService.validate(args: RunValidationArguments): RunValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:230]
       ↳ Validates every instance and returns the differences found.
      └─> ValidationService.map(…)(instance: MatchedInstance): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:247]
        └─> ValidationService.compareInstance(…): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:99]
           ↳ Checks one instance's files exist, then compares the documents the validators claim.
          └─> ValidationService.map(…)(validator: ConformetryLanguageValidator): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:112]
            └─> RunnerService.runValidator(args: RunLanguageValidatorArguments): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:98]
               ↳ Compares the documents a validator claims and returns its aggregated result.
              └─> RunnerService.map(…)(document: PreparedValidationDocument): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:105]
                └─> RunnerService.validateDocument(…): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:47]
                   ↳ Compares one document and keeps its findings with its requirement size.
                  └─> JupyterService.validateDocument(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:192]
                     ↳ Reports every notebook difference: envelope, missing cells, cell contents.
                    └─> JupyterService.map(…)(cell: PairedCells): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:213]
                      └─> JupyterService.reportMissingCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:115]
                         ↳ Reports a cell the notebook lacks, weighed against an empty instance.
                        └─> JupyterService.validateCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:146]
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

**2. `RunService.validateInstances`** — depth ≥ 21 · exported

```text
🚀 RunService.validateInstances(args: ValidateInstancesArguments): ValidatedRun [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:446]
   ↳ Measures instances against the configured templates and renders the report.
  └─> ValidationService.validate(args: RunValidationArguments): RunValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:230]
     ↳ Validates every instance and returns the differences found.
    └─> ValidationService.map(…)(instance: MatchedInstance): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:247]
      └─> ValidationService.compareInstance(…): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:99]
         ↳ Checks one instance's files exist, then compares the documents the validators claim.
        └─> ValidationService.map(…)(validator: ConformetryLanguageValidator): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:112]
          └─> RunnerService.runValidator(args: RunLanguageValidatorArguments): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:98]
             ↳ Compares the documents a validator claims and returns its aggregated result.
            └─> RunnerService.map(…)(document: PreparedValidationDocument): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:105]
              └─> RunnerService.validateDocument(…): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:47]
                 ↳ Compares one document and keeps its findings with its requirement size.
                └─> JupyterService.validateDocument(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:192]
                   ↳ Reports every notebook difference: envelope, missing cells, cell contents.
                  └─> JupyterService.map(…)(cell: PairedCells): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:213]
                    └─> JupyterService.reportMissingCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:115]
                       ↳ Reports a cell the notebook lacks, weighed against an empty instance.
                      └─> JupyterService.validateCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:146]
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

**3. `ValidationService.validate`** — depth ≥ 20 · exported

```text
🚀 ValidationService.validate(args: RunValidationArguments): RunValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:230]
   ↳ Validates every instance and returns the differences found.
  └─> ValidationService.map(…)(instance: MatchedInstance): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:247]
    └─> ValidationService.compareInstance(…): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:99]
       ↳ Checks one instance's files exist, then compares the documents the validators claim.
      └─> ValidationService.map(…)(validator: ConformetryLanguageValidator): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:112]
        └─> RunnerService.runValidator(args: RunLanguageValidatorArguments): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:98]
           ↳ Compares the documents a validator claims and returns its aggregated result.
          └─> RunnerService.map(…)(document: PreparedValidationDocument): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:105]
            └─> RunnerService.validateDocument(…): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:47]
               ↳ Compares one document and keeps its findings with its requirement size.
              └─> JupyterService.validateDocument(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:192]
                 ↳ Reports every notebook difference: envelope, missing cells, cell contents.
                └─> JupyterService.map(…)(cell: PairedCells): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:213]
                  └─> JupyterService.reportMissingCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:115]
                     ↳ Reports a cell the notebook lacks, weighed against an empty instance.
                    └─> JupyterService.validateCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:146]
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

<details>
<summary>74 more call stacks</summary>

**4. `RunnerService.runValidator`** — depth 16 · exported

```text
🚀 RunnerService.runValidator(args: RunLanguageValidatorArguments): LanguageValidatorResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:98]
   ↳ Compares the documents a validator claims and returns its aggregated result.
  └─> RunnerService.map(…)(document: PreparedValidationDocument): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:105]
    └─> RunnerService.validateDocument(…): ValidationFileResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:47]
       ↳ Compares one document and keeps its findings with its requirement size.
      └─> JupyterService.validateDocument(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:192]
         ↳ Reports every notebook difference: envelope, missing cells, cell contents.
        └─> JupyterService.map(…)(cell: PairedCells): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:213]
          └─> JupyterService.reportMissingCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:115]
             ↳ Reports a cell the notebook lacks, weighed against an empty instance.
            └─> JupyterService.validateCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:146]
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

**5. `RunnerService.captureDocuments`** — depth 15 · exported

```text
🚀 RunnerService.captureDocuments(…): Record<string, string> [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:73]
   ↳ Collects the placeholder captures of every document, keyed by value. The first capture of a value wins.
  └─> RunnerService.reduce(…)(…): { [x: string]: string; } [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:79]
    └─> JupyterService.validateDocument(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:192]
       ↳ Reports every notebook difference: envelope, missing cells, cell contents.
      └─> JupyterService.map(…)(cell: PairedCells): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:213]
        └─> JupyterService.reportMissingCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:115]
           ↳ Reports a cell the notebook lacks, weighed against an empty instance.
          └─> JupyterService.validateCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:146]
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

**6. `RunService.listInstances`** — depth ≥ 14 · exported

```text
🚀 RunService.listInstances(args: ListInstancesArguments): Promise<RejectedRun | string> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:324]
   ↳ The listing of every instance found, the sentence saying there are none, or a refusal.
  └─> InstanceDiscoveryService.resolveInventoriedInstances(args: ResolveInventoryArguments): InventoriedInstance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:227]
     ↳ Lists every instance found, paired with the templates that explain it. `templateNames` narrows the pairing, dropping…
    └─> InstanceDiscoveryService.takeInventory(…): { templates: TemplateDefinition[]; weighed: { instance: Instance; pairings: InventoriedPairing[]; }[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:289]
       ↳ Weighs every instance the globs find against every declared template.
      └─> InstanceDiscoveryService.map(…)(instance: Instance): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:301]
        └─> InstanceDiscoveryService.weighInstance(…): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:81]
           ↳ Weighs one instance against every template, best fit first.
          └─> InstanceDiscoveryMatchingService.matchTemplates(…): TemplateMatch[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158]
             ↳ Weighs every template sharing a file with the instance, best-first.
            └─> InstanceDiscoveryMatchingService.map(…)(…): { placeholderValues: Substitutions; substitutions: Substitutions; matchedFileCount: number; matchRatio: number; template: TemplateDefinition; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164]
              └─> TemplateDiscoveryService.countMatchingFiles(…): number [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:218]
                 ↳ Counts how many of a template's files the instance path already has.
                └─> TemplateDiscoveryService.filter(…)(templateFilePath: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:227]
                  └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
                     ↳ Maps a template file path to the instance file path it governs.
                    └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
                       ↳ Renders a template path with mustache.
                      └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
                         ↳ Refuses to render a template asking for a value nobody supplied.
                        └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                           ↳ Every placeholder a template interpolates, deduplicated.
                          └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**7. `RunService.listTemplates`** — depth ≥ 14 · exported

```text
🚀 RunService.listTemplates(args: ListTemplatesArguments): Promise<RejectedRun | string> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:358]
   ↳ The listing of every template declared, the sentence saying there are none, or a refusal.
  └─> InstanceDiscoveryService.resolveInventoriedTemplates(args: ResolveInventoryArguments): InventoriedTemplate[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:250]
     ↳ Lists every template declared, paired with the instances it explains. `instancePatterns` narrows which instances count.
    └─> InstanceDiscoveryService.takeInventory(…): { templates: TemplateDefinition[]; weighed: { instance: Instance; pairings: InventoriedPairing[]; }[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:289]
       ↳ Weighs every instance the globs find against every declared template.
      └─> InstanceDiscoveryService.map(…)(instance: Instance): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:301]
        └─> InstanceDiscoveryService.weighInstance(…): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:81]
           ↳ Weighs one instance against every template, best fit first.
          └─> InstanceDiscoveryMatchingService.matchTemplates(…): TemplateMatch[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158]
             ↳ Weighs every template sharing a file with the instance, best-first.
            └─> InstanceDiscoveryMatchingService.map(…)(…): { placeholderValues: Substitutions; substitutions: Substitutions; matchedFileCount: number; matchRatio: number; template: TemplateDefinition; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164]
              └─> TemplateDiscoveryService.countMatchingFiles(…): number [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:218]
                 ↳ Counts how many of a template's files the instance path already has.
                └─> TemplateDiscoveryService.filter(…)(templateFilePath: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:227]
                  └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
                     ↳ Maps a template file path to the instance file path it governs.
                    └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
                       ↳ Renders a template path with mustache.
                      └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
                         ↳ Refuses to render a template asking for a value nobody supplied.
                        └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                           ↳ Every placeholder a template interpolates, deduplicated.
                          └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**8. `InstanceDiscoveryService.resolveInventoriedInstances`** — depth ≥ 13 · exported

```text
🚀 InstanceDiscoveryService.resolveInventoriedInstances(args: ResolveInventoryArguments): InventoriedInstance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:227]
   ↳ Lists every instance found, paired with the templates that explain it. `templateNames` narrows the pairing, dropping…
  └─> InstanceDiscoveryService.takeInventory(…): { templates: TemplateDefinition[]; weighed: { instance: Instance; pairings: InventoriedPairing[]; }[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:289]
     ↳ Weighs every instance the globs find against every declared template.
    └─> InstanceDiscoveryService.map(…)(instance: Instance): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:301]
      └─> InstanceDiscoveryService.weighInstance(…): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:81]
         ↳ Weighs one instance against every template, best fit first.
        └─> InstanceDiscoveryMatchingService.matchTemplates(…): TemplateMatch[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158]
           ↳ Weighs every template sharing a file with the instance, best-first.
          └─> InstanceDiscoveryMatchingService.map(…)(…): { placeholderValues: Substitutions; substitutions: Substitutions; matchedFileCount: number; matchRatio: number; template: TemplateDefinition; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164]
            └─> TemplateDiscoveryService.countMatchingFiles(…): number [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:218]
               ↳ Counts how many of a template's files the instance path already has.
              └─> TemplateDiscoveryService.filter(…)(templateFilePath: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:227]
                └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
                   ↳ Maps a template file path to the instance file path it governs.
                  └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
                     ↳ Renders a template path with mustache.
                    └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
                       ↳ Refuses to render a template asking for a value nobody supplied.
                      └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                         ↳ Every placeholder a template interpolates, deduplicated.
                        └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**9. `InstanceDiscoveryService.resolveInventoriedTemplates`** — depth ≥ 13 · exported

```text
🚀 InstanceDiscoveryService.resolveInventoriedTemplates(args: ResolveInventoryArguments): InventoriedTemplate[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:250]
   ↳ Lists every template declared, paired with the instances it explains. `instancePatterns` narrows which instances count.
  └─> InstanceDiscoveryService.takeInventory(…): { templates: TemplateDefinition[]; weighed: { instance: Instance; pairings: InventoriedPairing[]; }[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:289]
     ↳ Weighs every instance the globs find against every declared template.
    └─> InstanceDiscoveryService.map(…)(instance: Instance): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:301]
      └─> InstanceDiscoveryService.weighInstance(…): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:81]
         ↳ Weighs one instance against every template, best fit first.
        └─> InstanceDiscoveryMatchingService.matchTemplates(…): TemplateMatch[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158]
           ↳ Weighs every template sharing a file with the instance, best-first.
          └─> InstanceDiscoveryMatchingService.map(…)(…): { placeholderValues: Substitutions; substitutions: Substitutions; matchedFileCount: number; matchRatio: number; template: TemplateDefinition; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164]
            └─> TemplateDiscoveryService.countMatchingFiles(…): number [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:218]
               ↳ Counts how many of a template's files the instance path already has.
              └─> TemplateDiscoveryService.filter(…)(templateFilePath: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:227]
                └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
                   ↳ Maps a template file path to the instance file path it governs.
                  └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
                     ↳ Renders a template path with mustache.
                    └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
                       ↳ Refuses to render a template asking for a value nobody supplied.
                      └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                         ↳ Every placeholder a template interpolates, deduplicated.
                        └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**10. `JupyterService.validateDocument`** — depth 13 · exported

```text
🚀 JupyterService.validateDocument(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:192]
   ↳ Reports every notebook difference: envelope, missing cells, cell contents.
  └─> JupyterService.map(…)(cell: PairedCells): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:213]
    └─> JupyterService.reportMissingCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:115]
       ↳ Reports a cell the notebook lacks, weighed against an empty instance.
      └─> JupyterService.validateCell(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:146]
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

**11. `InstanceDiscoveryService.takeInventory`** — depth ≥ 12 · exported

```text
🚀 InstanceDiscoveryService.takeInventory(…): { templates: TemplateDefinition[]; weighed: { instance: Instance; pairings: InventoriedPairing[]; }[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:289]
   ↳ Weighs every instance the globs find against every declared template.
  └─> InstanceDiscoveryService.map(…)(instance: Instance): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:301]
    └─> InstanceDiscoveryService.weighInstance(…): { instance: Instance; pairings: InventoriedPairing[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:81]
       ↳ Weighs one instance against every template, best fit first.
      └─> InstanceDiscoveryMatchingService.matchTemplates(…): TemplateMatch[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158]
         ↳ Weighs every template sharing a file with the instance, best-first.
        └─> InstanceDiscoveryMatchingService.map(…)(…): { placeholderValues: Substitutions; substitutions: Substitutions; matchedFileCount: number; matchRatio: number; template: TemplateDefinition; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164]
          └─> TemplateDiscoveryService.countMatchingFiles(…): number [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:218]
             ↳ Counts how many of a template's files the instance path already has.
            └─> TemplateDiscoveryService.filter(…)(templateFilePath: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:227]
              └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
                 ↳ Maps a template file path to the instance file path it governs.
                └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
                   ↳ Renders a template path with mustache.
                  └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
                     ↳ Refuses to render a template asking for a value nobody supplied.
                    └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                       ↳ Every placeholder a template interpolates, deduplicated.
                      └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**12. `JsonService.validateDocument`** — depth 12 · exported

```text
🚀 JsonService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/json.service.ts:39]
   ↳ Reports every key or value the template requires and the instance lacks.
  └─> JsonComparisonService.compareArrayItem(…): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:99]
     ↳ Matches one required array entry against the instance array.
    └─> JsonComparisonService.map(…)(instanceItem: JsonValue, index: number): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:154]
      └─> JsonComparisonService.compareArrays(…): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:170]
         ↳ Compares two arrays. Scalars may appear anywhere; objects match the entry with the fewest differences.
        └─> JsonComparisonService.map(…)(templateItem: JsonValue): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:177]
          └─> JsonComparisonService.compareObjects(…): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:184]
             ↳ Compares two objects, requiring every template key to be present.
            └─> JsonComparisonService.map(…)([key, templateValue]: [string, JsonValue]): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:193]
              └─> JsonComparisonService.compare(args: CompareJsonArguments): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:295]
                 ↳ Compares a template value against an instance value, returning every way the instance fails to contain what the…
                └─> JsonComparisonService.countNodes(value: JsonValue): number (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:236]
                   ↳ Counts a JSON value and every value nested inside it.
                  └─> JsonComparisonService.reduce(…)(total: number, item: JsonValue): number (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:238]
                    └─> JsonComparisonService.reduce(…)(total: number, nested: JsonValue): number (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:244]
                      └─> JsonComparisonService.isJsonObject(value: JsonValue): value is Record<string, JsonValue> [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:264]
                         ↳ Returns whether a value is a plain JSON object.
```

**13. `TypescriptService.validateDocument`** — depth 12 · exported

```text
🚀 TypescriptService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/typescript.service.ts:168]
   ↳ Reports every declaration and comment the template requires.
  └─> TypescriptService.validateStructure(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/typescript.service.ts:107]
     ↳ Compares the syntax trees and describes each missing declaration.
    └─> TypescriptTreeService.compareBestCandidate(…): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:57]
       ↳ Descends into whichever candidate leaves the least of the template unaccounted for.
      └─> TypescriptTreeService.map(…)(…): { differences: TypescriptComparisonError[]; totalWeight: number; captures: { [x: string]: string; }; } (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:62]
        └─> TypescriptTreeService.compareChild(…): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:83]
           ↳ Matches one template child against the instance's children.
          └─> TypescriptTreeService.compareTree(args: CompareTreeArguments): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:164]
             ↳ Compares one level of two trees, descending into every match.
            └─> TypescriptTreeService.map(…)(templateChild: Node): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:171]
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

**14. `InstanceDiscoveryService.matchInstances`** — depth ≥ 11 · exported

```text
🚀 InstanceDiscoveryService.matchInstances(…): ResolvedInstances [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:147]
   ↳ Resolves every instance to the template, or templates, that explain it.
  └─> InstanceDiscoveryMatchingService.matchInstances(…): ResolvedInstances [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:100]
     ↳ Resolves every instance to the template, or templates, that explain it.
    └─> InstanceDiscoveryMatchingService.matchTemplates(…): TemplateMatch[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158]
       ↳ Weighs every template sharing a file with the instance, best-first.
      └─> InstanceDiscoveryMatchingService.map(…)(…): { placeholderValues: Substitutions; substitutions: Substitutions; matchedFileCount: number; matchRatio: number; template: TemplateDefinition; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164]
        └─> TemplateDiscoveryService.countMatchingFiles(…): number [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:218]
           ↳ Counts how many of a template's files the instance path already has.
          └─> TemplateDiscoveryService.filter(…)(templateFilePath: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:227]
            └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
               ↳ Maps a template file path to the instance file path it governs.
              └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
                 ↳ Renders a template path with mustache.
                └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
                   ↳ Refuses to render a template asking for a value nobody supplied.
                  └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                     ↳ Every placeholder a template interpolates, deduplicated.
                    └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**15. `JsonComparisonService.compare`** — depth 11 · exported

```text
🚀 JsonComparisonService.compare(args: CompareJsonArguments): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:295]
   ↳ Compares a template value against an instance value, returning every way the instance fails to contain what the…
  └─> JsonComparisonService.compareArrayItem(…): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:99]
     ↳ Matches one required array entry against the instance array.
    └─> JsonComparisonService.map(…)(instanceItem: JsonValue, index: number): JsonComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:154]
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

**16. `TypescriptTreeService.compareTree`** — depth 10 · exported

```text
🚀 TypescriptTreeService.compareTree(args: CompareTreeArguments): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:164]
   ↳ Compares one level of two trees, descending into every match.
  └─> TypescriptTreeService.map(…)(templateChild: Node): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:171]
    └─> TypescriptTreeService.compareBestCandidate(…): TreeComparison (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:57]
       ↳ Descends into whichever candidate leaves the least of the template unaccounted for.
      └─> TypescriptTreeService.map(…)(…): { differences: TypescriptComparisonError[]; totalWeight: number; captures: { [x: string]: string; }; } (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:62]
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

**17. `RunService.generate`** — depth ≥ 10 · exported

```text
🚀 RunService.generate(args: GenerateRunArguments): Promise<GenerateOutcome> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:247]
   ↳ Resolves the template's inputs and writes its files.
  └─> RunService.resolveInputs(…): Promise<RejectedRun | { inputs: Record<string, string>; optionalInputNames: string[]; }> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:215]
     ↳ The template's inputs from the command line or a prompt, or a refusal naming the bad one.
    └─> ConfigurationService.resolveGeneratorInputs(args: ResolveGeneratorInputsArguments): Promise<Record<string, string>> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/configuration.service.ts:205]
       ↳ Resolves generator inputs from raw command-line arguments.
      └─> InputService.resolveGeneratorInputs(args: ResolveGeneratorInputsArguments): Promise<Record<string, string>> [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:126]
         ↳ Resolves a generator's inputs from raw command-line arguments, prompting for a missing one.
        └─> InputService.acceptProvidedValue(args: { input: SchemaInput; value: string; }): string [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input/input.service.ts:36]
           ↳ Validates a value the caller already had, throwing if it is invalid.
          └─> InputSchemaService.validateValue(args: { input: SchemaInput; value: unknown; }): string | true [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:192]
             ↳ Validates a value, returning `true` or the reason it failed. An empty value fails only when the input is required.
            └─> InputSchemaService.validateEnum(args: { input: SchemaInput; value: string; }): string | true [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:44]
               ↳ Validates a value against a schema `enum`, when one is declared.
              └─> InputSchemaService.readEnumValues(propertySchema: unknown): string[] [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:158]
                 ↳ Reads the string members of a schema `enum`.
                └─> InputSchemaService.readSchemaProperty(propertySchema: unknown, key: string): unknown [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:31]
                   ↳ Reads one property off a schema fragment when it is an object.
                  └─> InputSchemaService.find(…)([entryKey]: [string, any]): boolean [projects/ic-suite/conformetry/conformetry-input/src/modules/configuration/modules/input-schema/input-schema.service.ts:36]
```

**18. `InstanceDiscoveryService.findDescribedFiles`** — depth ≥ 9 · exported

```text
🚀 InstanceDiscoveryService.findDescribedFiles(…): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:112]
   ↳ Finds the instances' files that any template describes, once each. A validation reads no others.
  └─> InstanceDiscoveryService.flatMap(…)(this: undefined, instance: Instance): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:122]
    └─> TemplateDiscoveryService.findDescribedFiles(…): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:244]
       ↳ The files an instance has that any template of the tree describes, the only ones a validation reads.
      └─> TemplateDiscoveryService.walkTemplateTree(…): string[] (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:90]
         ↳ Finds a template tree's files in a folder, every placeholder supplied.
        └─> TemplateDiscoveryService.flatMap(…)(this: undefined, [templateName, subtree]: [string, TemplateTree]): string[] (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:95]
          └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
             ↳ Renders a template path with mustache.
            └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
               ↳ Refuses to render a template asking for a value nobody supplied.
              └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                 ↳ Every placeholder a template interpolates, deduplicated.
                └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**19. `InstanceDiscoveryService.findGroupInstances`** — depth 9 · exported

```text
🚀 InstanceDiscoveryService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:137]
   ↳ Expands instance groups into the instances inside one folder.
  └─> InstanceDiscoveryLocatingService.findGroupInstances(args: FindGroupInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193]
     ↳ Expands groups into the instances inside one folder.
    └─> InstanceDiscoveryLocatingService.flatMap(…)(this: undefined, group: ConformetryInstanceGroup): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:197]
      └─> InstanceDiscoveryLocatingService.expandGroup(…): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63]
         ↳ Expands one group's globs, reusing an earlier expansion of the same request.
        └─> InstanceDiscoveryLocatingService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:229]
           ↳ Expands every pattern into one instance per distinct path, name, and scope kind.
          └─> InstanceDiscoveryLocatingService.globEntries(…): fs.Dirent<string>[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93]
             ↳ Expands one pattern, leaving out every path an exclude glob matches.
            └─> InstanceDiscoveryLocatingService.filter(…)(entry: fs.Dirent<string>): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:104]
              └─> InstanceDiscoveryLocatingService.isExcluded(…): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:113]
                 ↳ Whether an exclude glob matches a found path, workspace-relative.
                └─> InstanceDiscoveryLocatingService.some(…)(pattern: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:123]
```

**20. `InstanceDiscoveryService.prepareDocuments`** — depth ≥ 9 · exported

```text
🚀 InstanceDiscoveryService.prepareDocuments(args: PrepareDocumentsArguments): PreparedInstanceDocuments[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:158]
   ↳ Prepares the rendered template and instance document pairs for each matched instance, restricted to the extensions the…
  └─> InstanceDiscoveryService.map(…)(…): { documents: PreparedValidationDocument[]; instance: MatchedInstance; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:163]
    └─> InstanceDiscoveryService.map(…)(templateFilePath: string): PreparedValidationDocument | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:169]
      └─> TemplateDiscoveryService.prepareDocument(…): PreparedValidationDocument | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:261]
         ↳ Pairs one template file with its instance, rendering the template.
        └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
           ↳ Maps a template file path to the instance file path it governs.
          └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
             ↳ Renders a template path with mustache.
            └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
               ↳ Refuses to render a template asking for a value nobody supplied.
              └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                 ↳ Every placeholder a template interpolates, deduplicated.
                └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**21. `MarkdownService.validateDocument`** — depth 9 · exported

```text
🚀 MarkdownService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/markdown.service.ts:48]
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

**22. `FilesService.checkInstanceFiles`** — depth ≥ 9 · exported

```text
🚀 FilesService.checkInstanceFiles(args: CheckInstanceFilesArguments): FilesCheckResult [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/files/files.service.ts:90]
   ↳ Reports every file a matched instance's template requires but the instance lacks.
  └─> InstanceDiscoveryService.resolveInstanceFiles(instances: MatchedInstance[]): InstanceFile[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:197]
     ↳ Lists every file a matched instance's template requires it to have.
    └─> InstanceDiscoveryService.flatMap(…)(…): { instance: MatchedInstance; instanceFilePath: string; templateFilePath: string; }[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:198]
      └─> InstanceDiscoveryService.map(…)(…): { instance: MatchedInstance; instanceFilePath: string; templateFilePath: string; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:199]
        └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
           ↳ Maps a template file path to the instance file path it governs.
          └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
             ↳ Renders a template path with mustache.
            └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
               ↳ Refuses to render a template asking for a value nobody supplied.
              └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
                 ↳ Every placeholder a template interpolates, deduplicated.
                └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**23. `TemplateDiscoveryService.collectTemplates`** — depth 8 · exported

```text
🚀 TemplateDiscoveryService.collectTemplates(…): TemplateDefinition[] [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:197]
   ↳ Reads every configured generator's template folder, resolving each path once.
  └─> TemplateDiscoveryService.map(…)(generator: ConformetryGeneratorDefinition): TemplateDefinition [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:201]
    └─> TemplateDiscoveryService.collectTemplate(…): TemplateDefinition [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:175]
       ↳ Reads one template folder.
      └─> TemplateDiscoveryService.collectPlaceholderNames(args: { directoryPath: string; filePaths: string[]; }): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:68]
         ↳ Every placeholder a template's file contents and paths interpolate.
        └─> TemplateDiscoveryService.flatMap(…)(this: undefined, filePath: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:74]
          └─> TemplateDiscoveryService.flatMap(…)(this: undefined, template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:78]
            └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
               ↳ Every placeholder a template interpolates, deduplicated.
              └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**24. `InstanceDiscoveryService.resolveInstanceFiles`** — depth ≥ 8 · exported

```text
🚀 InstanceDiscoveryService.resolveInstanceFiles(instances: MatchedInstance[]): InstanceFile[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:197]
   ↳ Lists every file a matched instance's template requires it to have.
  └─> InstanceDiscoveryService.flatMap(…)(…): { instance: MatchedInstance; instanceFilePath: string; templateFilePath: string; }[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:198]
    └─> InstanceDiscoveryService.map(…)(…): { instance: MatchedInstance; instanceFilePath: string; templateFilePath: string; } [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:199]
      └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
         ↳ Maps a template file path to the instance file path it governs.
        └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
           ↳ Renders a template path with mustache.
          └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
             ↳ Refuses to render a template asking for a value nobody supplied.
            └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
               ↳ Every placeholder a template interpolates, deduplicated.
              └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**25. `MarkdownTreeService.compareChildren`** — depth 8 · exported

```text
🚀 MarkdownTreeService.compareChildren(args: CompareChildrenArguments): CompareChildrenResult (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:161]
   ↳ Compares one level of two trees, descending into containers.
  └─> MarkdownTreeService.compareContainer(args: CompareNodeArguments): CompareNodeResult (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:71]
     ↳ Matches a container node, then descends into it.
    └─> MarkdownTreeService.map(…)(…): { captures: { [x: string]: string; }; differences: MarkdownComparisonError[]; lastMatchedNode: MarkdownNode; totalWeight: number; } (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:98]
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

**26. `RunService.generateInstance`** — depth ≥ 8 · exported

```text
🚀 RunService.generateInstance(args: GenerateInstanceArguments): Promise<RunGeneratorResult> [projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:296]
   ↳ Renders one configured template into a directory, through the host's own filesystem and formatter when it brings them.
  └─> GenerationService.runGenerator(args: RunGeneratorArguments): Promise<RunGeneratorResult> [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:197]
     ↳ Runs preGenerate, render, postGenerate, and format, then returns the file paths.
    └─> GenerationService.renderDirectory(…): Promise<string[]> [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:110]
       ↳ Recursively renders a template tree, returning every generated file path.
      └─> GenerationService.renderFile(…): Promise<string> [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:159]
         ↳ Renders one template file and writes it, returning the written path.
        └─> RenderingService.renderContent(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:148]
           ↳ Renders template contents with mustache, HTML escaping disabled.
          └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
             ↳ Refuses to render a template asking for a value nobody supplied.
            └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
               ↳ Every placeholder a template interpolates, deduplicated.
              └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**27. `GenerationService.runGenerator`** — depth ≥ 7 · exported

```text
🚀 GenerationService.runGenerator(args: RunGeneratorArguments): Promise<RunGeneratorResult> [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:197]
   ↳ Runs preGenerate, render, postGenerate, and format, then returns the file paths.
  └─> GenerationService.renderDirectory(…): Promise<string[]> [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:110]
     ↳ Recursively renders a template tree, returning every generated file path.
    └─> GenerationService.renderFile(…): Promise<string> [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:159]
       ↳ Renders one template file and writes it, returning the written path.
      └─> RenderingService.renderContent(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:148]
         ↳ Renders template contents with mustache, HTML escaping disabled.
        └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
           ↳ Refuses to render a template asking for a value nobody supplied.
          └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
             ↳ Every placeholder a template interpolates, deduplicated.
            └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**28. `TemplateDiscoveryService.countMatchingFiles`** — depth ≥ 7 · exported

```text
🚀 TemplateDiscoveryService.countMatchingFiles(…): number [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:218]
   ↳ Counts how many of a template's files the instance path already has.
  └─> TemplateDiscoveryService.filter(…)(templateFilePath: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:227]
    └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
       ↳ Maps a template file path to the instance file path it governs.
      └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
         ↳ Renders a template path with mustache.
        └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
           ↳ Refuses to render a template asking for a value nobody supplied.
          └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
             ↳ Every placeholder a template interpolates, deduplicated.
            └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**29. `TemplateDiscoveryService.findDescribedFiles`** — depth ≥ 7 · exported

```text
🚀 TemplateDiscoveryService.findDescribedFiles(…): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:244]
   ↳ The files an instance has that any template of the tree describes, the only ones a validation reads.
  └─> TemplateDiscoveryService.walkTemplateTree(…): string[] (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:90]
     ↳ Finds a template tree's files in a folder, every placeholder supplied.
    └─> TemplateDiscoveryService.flatMap(…)(this: undefined, [templateName, subtree]: [string, TemplateTree]): string[] (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:95]
      └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
         ↳ Renders a template path with mustache.
        └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
           ↳ Refuses to render a template asking for a value nobody supplied.
          └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
             ↳ Every placeholder a template interpolates, deduplicated.
            └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**30. `TemplateDiscoveryService.collectTemplate`** — depth 6 · exported

```text
🚀 TemplateDiscoveryService.collectTemplate(…): TemplateDefinition [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:175]
   ↳ Reads one template folder.
  └─> TemplateDiscoveryService.collectPlaceholderNames(args: { directoryPath: string; filePaths: string[]; }): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:68]
     ↳ Every placeholder a template's file contents and paths interpolate.
    └─> TemplateDiscoveryService.flatMap(…)(this: undefined, filePath: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:74]
      └─> TemplateDiscoveryService.flatMap(…)(this: undefined, template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:78]
        └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
           ↳ Every placeholder a template interpolates, deduplicated.
          └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**31. `TemplateDiscoveryService.prepareDocument`** — depth ≥ 6 · exported

```text
🚀 TemplateDiscoveryService.prepareDocument(…): PreparedValidationDocument | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:261]
   ↳ Pairs one template file with its instance, rendering the template.
  └─> TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
     ↳ Maps a template file path to the instance file path it governs.
    └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
       ↳ Renders a template path with mustache.
      └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
         ↳ Refuses to render a template asking for a value nobody supplied.
        └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
           ↳ Every placeholder a template interpolates, deduplicated.
          └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**32. `InstanceDiscoveryService.findInstances`** — depth 6 · exported

```text
🚀 InstanceDiscoveryService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:142]
   ↳ Expands instance globs into the instances that exist.
  └─> InstanceDiscoveryLocatingService.findInstances(args: FindInstancesArguments): Instance[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:229]
     ↳ Expands every pattern into one instance per distinct path, name, and scope kind.
    └─> InstanceDiscoveryLocatingService.globEntries(…): fs.Dirent<string>[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93]
       ↳ Expands one pattern, leaving out every path an exclude glob matches.
      └─> InstanceDiscoveryLocatingService.filter(…)(entry: fs.Dirent<string>): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:104]
        └─> InstanceDiscoveryLocatingService.isExcluded(…): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:113]
           ↳ Whether an exclude glob matches a found path, workspace-relative.
          └─> InstanceDiscoveryLocatingService.some(…)(pattern: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:123]
```

**33. `PythonService.validateDocument`** — depth 6 · exported

```text
🚀 PythonService.validateDocument(…): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/python.service.ts:39]
   ↳ Reports every declaration and comment the template requires.
  └─> PythonBridgeService.validatePythonSource(args: RunPythonBridgeArguments): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:195]
     ↳ Compares one Python source against its rendered template.
    └─> PythonBridgeService.map(…)(error: Readonly<Record<string, unknown>>): ConformetryDifference [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:218]
      └─> PythonBridgeService.toConformetryDifference(error: PythonBridgeError): ConformetryDifference [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:170]
         ↳ Maps one snake_case bridge error onto the shared error shape.
        └─> PythonBridgeService.readValues(error: PythonBridgeError): Partial<ConformetryDifference> [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:159]
           ↳ Reads the optional expected and actual values.
          └─> PythonBridgeService.readString(error: PythonBridgeError, key: string): string | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:149]
             ↳ Narrows an untrusted string field from the bridge payload.
```

**34. `TemplateDiscoveryService.resolveInstanceFilePath`** — depth ≥ 5 · exported

```text
🚀 TemplateDiscoveryService.resolveInstanceFilePath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287]
   ↳ Maps a template file path to the instance file path it governs.
  └─> RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
     ↳ Renders a template path with mustache.
    └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
       ↳ Refuses to render a template asking for a value nobody supplied.
      └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
         ↳ Every placeholder a template interpolates, deduplicated.
        └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**35. `InstanceDiscoveryDirectoriesService.matchesDirectoryPattern`** — depth 5 · exported

```text
🚀 InstanceDiscoveryDirectoriesService.matchesDirectoryPattern(args: { directory: string; pattern: string; }): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:79]
   ↳ Whether a workspace-relative directory is one a pattern admits. `*` matches part of one folder name, while `**` matches…
  └─> InstanceDiscoveryDirectoriesService.some(…)(_: string, skipped: number): boolean (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:37]
    └─> InstanceDiscoveryDirectoriesService.matchesSegments(args: { directorySegments: string[]; patternSegments: string[]; }): boolean (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:25]
       ↳ Matches directory segments against pattern segments, honouring `**`.
      └─> InstanceDiscoveryDirectoriesService.toSegmentExpression(segment: string): RegExp [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:63]
         ↳ Escapes a segment so only `*` acts as a wildcard in it.
        └─> InstanceDiscoveryDirectoriesService.map(…)(part: string): string [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:66]
```

**36. `PythonBridgeService.validatePythonSource`** — depth 5 · exported

```text
🚀 PythonBridgeService.validatePythonSource(args: RunPythonBridgeArguments): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:195]
   ↳ Compares one Python source against its rendered template.
  └─> PythonBridgeService.map(…)(error: Readonly<Record<string, unknown>>): ConformetryDifference [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:218]
    └─> PythonBridgeService.toConformetryDifference(error: PythonBridgeError): ConformetryDifference [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:170]
       ↳ Maps one snake_case bridge error onto the shared error shape.
      └─> PythonBridgeService.readValues(error: PythonBridgeError): Partial<ConformetryDifference> [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:159]
         ↳ Reads the optional expected and actual values.
        └─> PythonBridgeService.readString(error: PythonBridgeError, key: string): string | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:149]
           ↳ Narrows an untrusted string field from the bridge payload.
```

**37. `ValidationScoringService.scoreInstances`** — depth 5 · exported

```text
🚀 ValidationScoringService.scoreInstances(args: ScoreInstancesArguments): InstanceScore[] [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:147]
   ↳ Scores every matched instance, reporting each instance and template pair once.
  └─> ValidationScoringService.scoreInstance(args: ScoreInstanceArguments): InstanceScore [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:113]
     ↳ Scores one matched instance against the threshold that applies to it.
    └─> ValidationScoringService.reduce(…)(total: number, fileResult: ValidationFileResult): number [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:114]
      └─> ScoringService.sumWeights(differences: readonly WeightedFinding[]): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/scoring/scoring.service.ts:45]
         ↳ Adds up what a set of findings costs, defaulting each to its own weight.
        └─> ScoringService.reduce(…)(total: number, error: WeightedFinding): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/scoring/scoring.service.ts:46]
```

**38. `ValidationScoringService.scoreRun`** — depth 5 · exported

```text
🚀 ValidationScoringService.scoreRun(args: ScoreRunArguments): ScoredRun [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:174]
   ↳ Adds the figures the report prints to a run: each file's failed weight and score, and the total across every instance.
  └─> ValidationScoringService.scoreFileResults(fileResults: ValidationFileResult[]): ScoredFileResult[] [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:61]
     ↳ Adds the failed weight and score each file result contributes to the report.
    └─> ValidationScoringService.map(…)(…): { differences: ConformetryDifference[]; filename: string; instanceFilePath: string; templateFilePath: string; totalWeight: number; failedWeight: number; score: number; } [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:64]
      └─> ScoringService.sumWeights(differences: readonly WeightedFinding[]): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/scoring/scoring.service.ts:45]
         ↳ Adds up what a set of findings costs, defaulting each to its own weight.
        └─> ScoringService.reduce(…)(total: number, error: WeightedFinding): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/scoring/scoring.service.ts:46]
```

**39. `RenderingService.renderContent`** — depth ≥ 4 · exported

```text
🚀 RenderingService.renderContent(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:148]
   ↳ Renders template contents with mustache, HTML escaping disabled.
  └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
     ↳ Refuses to render a template asking for a value nobody supplied.
    └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
       ↳ Every placeholder a template interpolates, deduplicated.
      └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**40. `RenderingService.renderPath`** — depth ≥ 4 · exported

```text
🚀 RenderingService.renderPath(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172]
   ↳ Renders a template path with mustache.
  └─> RenderingService.assertEverySubstitutionSupplied(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36]
     ↳ Refuses to render a template asking for a value nobody supplied.
    └─> RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
       ↳ Every placeholder a template interpolates, deduplicated.
      └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**41. `JupyterNotebookService.pairCells`** — depth 4 · exported

```text
🚀 JupyterNotebookService.pairCells(…): { missingCells: PairedCells[]; pairedCells: PairedCells[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:80]
   ↳ Pairs template cells with instance cells of the same kind. Cells have no identifiers, so pairing is positional.
  └─> JupyterNotebookService.groupSourcesByKind(cells: NotebookCell[]): Map<NotebookCellKind, string[]> [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:31]
     ↳ Buckets each cell's text by kind, preserving notebook order.
    └─> JupyterNotebookService.readCellSource(cell: NotebookCell): string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:57]
       ↳ Joins a cell's `source` line array back into text.
      └─> JupyterNotebookService.filter(…)(line: unknown): line is string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:70]
```

**42. `TextService.validateDocument`** — depth 4 · exported

```text
🚀 TextService.validateDocument(document: PreparedValidationDocument): DocumentValidationResult [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/text/text.service.ts:115]
   ↳ Reports every template line missing from the instance.
  └─> TextService.findMissingLines(document: PreparedValidationDocument): LineComparison [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/text/text.service.ts:78]
     ↳ Finds template lines the instance does not supply often enough.
    └─> TextService.captureLine(…): Record<string, string> | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/text/text.service.ts:43]
       ↳ Captures what a template line's placeholder values stand for, taking the first unclaimed instance line that fits it as…
      └─> RenderingService.capturePlaceholderValues(…): Record<string, string> | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:76]
         ↳ Reads what each placeholder value in `templateText` stands for in `instanceText`.
```

**43. `TypescriptNodesService.countSubtree`** — depth 4 · exported

```text
🚀 TypescriptNodesService.countSubtree(node: Node): number (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:171]
   ↳ Counts a node and everything beneath it: what a missing declaration costs.
  └─> TypescriptNodesService.reduce(…)(total: number, child: Node): number (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:172]
    └─> TypescriptNodesService.readChildren(node: Node): Node[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:178]
       ↳ Reads a node's direct children, skipping the end-of-file token.
      └─> TypescriptNodesService.forEachChild(…)(childNode: Node): undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:181]
```

**44. `ValidationDeduplicationService.deduplicate`** — depth 4 · exported

```text
🚀 ValidationDeduplicationService.deduplicate(groups: InstanceFileResults[]): ValidationFileResult[] [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:78]
   ↳ One finding per instance file, from the smallest reporting template.
  └─> ValidationDeduplicationService.flatMap(…)(this: undefined, group: InstanceFileResults): ValidationFileResult[] [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:82]
    └─> ValidationDeduplicationService.filter(…)(fileResult: ValidationFileResult): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:83]
      └─> ValidationDeduplicationService.resolveFindingKey(fileResult: ValidationFileResult): string [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:43]
         ↳ Keys a finding by the instance and template file pair it came from.
```

**45. `ValidationFindingsService.reportMissingPlaceholders`** — depth 4 · exported

```text
🚀 ValidationFindingsService.reportMissingPlaceholders(…): InstanceFileResults [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:104]
   ↳ Adds one finding per placeholder nothing in the instance revealed. Differences quoting a stand-in value are dropped.
  └─> ValidationFindingsService.map(…)(…): { filename: string; instanceFilePath: string; templateFilePath: string; totalWeight: number; differences: ConformetryDifference[]; } [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:116]
    └─> ValidationFindingsService.filter(…)(difference: ConformetryDifference): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:119]
      └─> ValidationFindingsService.some(…)([, value]: [string, string]): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:122]
```

**46. `ValidationScoringService.scoreInstance`** — depth 4 · exported

```text
🚀 ValidationScoringService.scoreInstance(args: ScoreInstanceArguments): InstanceScore [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:113]
   ↳ Scores one matched instance against the threshold that applies to it.
  └─> ValidationScoringService.reduce(…)(total: number, fileResult: ValidationFileResult): number [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:114]
    └─> ScoringService.sumWeights(differences: readonly WeightedFinding[]): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/scoring/scoring.service.ts:45]
       ↳ Adds up what a set of findings costs, defaulting each to its own weight.
      └─> ScoringService.reduce(…)(total: number, error: WeightedFinding): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/scoring/scoring.service.ts:46]
```

**47. `InstanceDiscoveryService.readWorkspaceGroups`** — depth 3 · exported

```text
🚀 InstanceDiscoveryService.readWorkspaceGroups(groups: readonly ConformetryInstanceGroup[]): ConformetryInstanceGroup[] [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:188]
   ↳ Keeps the groups this host can locate: those without `tags`. Tagged groups need a project graph, which this host lacks.
  └─> InstanceDiscoveryService.filter(…)(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:191]
    └─> InstanceGroupService.isProjectScoped(group: ConformetryInstanceGroup): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-group/instance-group.service.ts:29]
       ↳ Whether a group locates its instances inside the hosts its tags select.
```

**48. `MarkdownNodesService.countSubtree`** — depth 3 · exported

```text
🚀 MarkdownNodesService.countSubtree(node: MarkdownNode): number (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:142]
   ↳ Counts a node and its countable descendants: what a missing node costs.
  └─> MarkdownNodesService.reduce(…)(total: number, child: MarkdownNode): number (cycle) [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:147]
    └─> MarkdownNodesService.readChildren(node: MarkdownNode): MarkdownNode[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:164]
       ↳ Reads a node's children, or an empty list for a leaf.
```

**49. `TypescriptCommentsService.compareComments`** — depth 3 · exported

```text
🚀 TypescriptCommentsService.compareComments(args: CompareCommentsArguments): CommentComparison [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-comments/typescript-comments.service.ts:41]
   ↳ Reports each template comment absent from the instance, or out of order.
  └─> TypescriptCommentsService.extractComments(sourceFile: SourceFile): ExtractedComment[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-comments/typescript-comments.service.ts:71]
     ↳ Collects every comment in a source file, in source order. Reads the trivia before each token, so no comment is missed.
    └─> TypescriptCommentsService.visit(node: Node): void [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-comments/typescript-comments.service.ts:74]
```

**50. `TypescriptNodesService.readKey`** — depth 3 · exported

```text
🚀 TypescriptNodesService.readKey(node: Node): null | string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:195]
   ↳ Reads a node's identity, or `null` when it has none. A `null` key matches by syntax kind alone.
  └─> TypescriptNodesService.readDecoratorKey(node: Decorator): null | string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:73]
     ↳ Keys a decorator by its callee, so `@Injectable()` matches `@Injectable`.
    └─> TypescriptNodesService.buildDottedName(callee: Node): null | string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:44]
       ↳ Builds a dotted name such as `Nest.Injectable` from a callee expression.
```

**51. `LanguagesService.resolveValidators`** — depth 3 · exported

```text
🚀 LanguagesService.resolveValidators(args: ResolveValidatorsArguments): ConformetryLanguageValidator[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:106]
   ↳ Resolves a validator for every extension in play.
  └─> LanguagesService.filter(…)(language: ConformetryLanguageValidator): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:109]
    └─> LanguagesService.some(…)(extension: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:110]
```

**52. `ValidationFindingsService.buildUnmatchedResults`** — depth 3 · exported

```text
🚀 ValidationFindingsService.buildUnmatchedResults(…): ValidationFileResult[] [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:66]
   ↳ Builds one finding per unmatched instance, in instance order.
  └─> ValidationFindingsService.resolveTemplatesRootPath(templates: TemplateDefinition[]): string [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:55]
     ↳ The directory the templates share, shown on unmatched findings. No single template explains an unmatched instance.
    └─> ValidationFindingsService.map(…)(template: TemplateDefinition): string [projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:56]
```

**53. `MarkdownNodesService.table`** — depth 3 · orphan-root

```text
🚀 MarkdownNodesService.table(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:65]
  └─> MarkdownNodesService.readColumnCount(node: MarkdownNode): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:88]
     ↳ Counts a table's columns from its first row.
    └─> MarkdownNodesService.readChildren(node: MarkdownNode): MarkdownNode[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:164]
       ↳ Reads a node's children, or an empty list for a leaf.
```

**54. `RenderingService.collectInterpolatedNames`** — depth 2 · exported

```text
🚀 RenderingService.collectInterpolatedNames(template: string): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112]
   ↳ Every placeholder a template interpolates, deduplicated.
  └─> RenderingService.walk(spans: TemplateSpans): void [projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:114]
```

**55. `ParentService.resolveChildFolder`** — depth 2 · exported

```text
🚀 ParentService.resolveChildFolder(patterns: readonly string[] | undefined): string | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/modules/parent/parent.service.ts:65]
   ↳ The folder a generator's new units sit in, read from its first instance pattern.
  └─> ParentService.findLast(…)(segment: string, index: number): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/modules/parent/parent.service.ts:70]
```

**56. `ParentService.resolveParentDirectory`** — depth ≥ 2 · exported

```text
🚀 ParentService.resolveParentDirectory(…): string [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/modules/parent/parent.service.ts:86]
   ↳ Finds the unit named `parent` under the scope root and returns the folder its children go in.
  └─> ParentService.findUnits(…): string[] [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/modules/parent/parent.service.ts:28]
     ↳ Collects every folder named `parent` that sits where a unit belongs.
```

**57. `TemplateDiscoveryService.assertTemplatesExist`** — depth ≥ 2 · exported

```text
🚀 TemplateDiscoveryService.assertTemplatesExist(…): void [projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:127]
   ↳ Fails when a generator's template folder is missing.
  └─> MissingTemplateError.constructor(args: { generatorName: string; templatePath: string; }): MissingTemplateError [projects/ic-suite/conformetry/conformetry-interface/src/modules/conformetry-interface/conformetry-interface.constants.ts:53]
```

**58. `InstanceDiscoveryService.resolveInstanceFolder`** — depth 2 · exported

```text
🚀 InstanceDiscoveryService.resolveInstanceFolder(instance: Instance): string [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:216]
   ↳ The folder an instance's files are in: its own, or for a file instance the one around it.
  └─> InstanceDiscoveryLocatingService.resolveInstanceFolder(instance: Instance): string [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:297]
     ↳ The folder an instance's files are in: its own, or for a file instance the one around it.
```

**59. `InstanceDiscoveryDirectoriesService.staticDirectoryPrefix`** — depth 2 · exported

```text
🚀 InstanceDiscoveryDirectoriesService.staticDirectoryPrefix(pattern: string): string [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:90]
   ↳ The folder a pattern points at before its first glob segment, extended globs included.
  └─> InstanceDiscoveryDirectoriesService.findIndex(…)(segment: string): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:92]
```

**60. `ScoringService.sumWeights`** — depth 2 · exported

```text
🚀 ScoringService.sumWeights(differences: readonly WeightedFinding[]): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/scoring/scoring.service.ts:45]
   ↳ Adds up what a set of findings costs, defaulting each to its own weight.
  └─> ScoringService.reduce(…)(total: number, error: WeightedFinding): number [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/scoring/scoring.service.ts:46]
```

**61. `MarkdownNodesService.capture`** — depth 2 · exported

```text
🚀 MarkdownNodesService.capture(…): Record<string, string> | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:109]
   ↳ Matches an instance node against a template node, returning placeholder captures.
  └─> MarkdownNodesService.readText(node: MarkdownNode): string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:169]
     ↳ Reads a node's rendered plain text.
```

**62. `MarkdownNodesService.filterNodes`** — depth 2 · exported

```text
🚀 MarkdownNodesService.filterNodes(children: readonly unknown[]): MarkdownNode[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:153]
   ↳ Narrows a raw mdast child list to the nodes this validator understands.
  └─> MarkdownNodesService.filter(…)(childNode: unknown): childNode is MarkdownNode [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:154]
```

**63. `DifferencesService.resolveDifferenceType`** — depth 2 · exported

```text
🚀 DifferencesService.resolveDifferenceType(value: unknown): ConformetryDifferenceType [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/differences/differences.service.ts:75]
   ↳ Narrows an untrusted value to a known error category, falling back to `"code"`. Falls back rather than failing the run.
  └─> DifferencesService.find(…)(differenceType: ConformetryDifferenceType): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/differences/differences.service.ts:78]
```

**64. `DifferencesService.resolveErrorLanguage`** — depth 2 · exported

```text
🚀 DifferencesService.resolveErrorLanguage(value: unknown): ConformetryDifferenceLanguage | undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/differences/differences.service.ts:88]
   ↳ Narrows an untrusted value to a known error language, or `undefined`.
  └─> DifferencesService.find(…)(language: ConformetryDifferenceLanguage): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/differences/differences.service.ts:91]
```

**65. `JupyterNotebookService.parseNotebook`** — depth 2 · exported

```text
🚀 JupyterNotebookService.parseNotebook(content: string): ParsedNotebook [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:119]
   ↳ Parses notebook JSON, reporting no cells when it is malformed.
  └─> JupyterNotebookService.filter(…)(cell: unknown): cell is NotebookCell [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:135]
```

**66. `TypescriptCommentsService.extractComments`** — depth 2 · exported

```text
🚀 TypescriptCommentsService.extractComments(sourceFile: SourceFile): ExtractedComment[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-comments/typescript-comments.service.ts:71]
   ↳ Collects every comment in a source file, in source order. Reads the trivia before each token, so no comment is missed.
  └─> TypescriptCommentsService.visit(node: Node): void [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-comments/typescript-comments.service.ts:74]
```

**67. `TypescriptNodesService.readChildren`** — depth 2 · exported

```text
🚀 TypescriptNodesService.readChildren(node: Node): Node[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:178]
   ↳ Reads a node's direct children, skipping the end-of-file token.
  └─> TypescriptNodesService.forEachChild(…)(childNode: Node): undefined [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:181]
```

**68. `LanguagesService.assertLanguagesExist`** — depth ≥ 2 · exported

```text
🚀 LanguagesService.assertLanguagesExist(languageNames: string[]): void [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:86]
   ↳ Refuses a filter naming no Language, which would leave contents unchecked.
  └─> LanguagesService.map(…)(language: ConformetryLanguageValidator): string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:88]
```

**69. `GenerationService.listDirectory`** — depth 2 · orphan-root

```text
🚀 GenerationService.listDirectory(directoryPath: string): Promise<DirectoryEntry[]> [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:37]
  └─> GenerationService.map(…)(entry: Dirent<string>): { isDirectory: boolean; name: string; } [projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:40]
```

**70. `MarkdownNodesService.code`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.code(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:32]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

**71. `MarkdownNodesService.heading`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.heading(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:38]
  └─> MarkdownNodesService.readText(node: MarkdownNode): string [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:169]
     ↳ Reads a node's rendered plain text.
```

**72. `MarkdownNodesService.html`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.html(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:44]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

**73. `MarkdownNodesService.image`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.image(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:47]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

**74. `MarkdownNodesService.inlineCode`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.inlineCode(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:53]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

**75. `MarkdownNodesService.link`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.link(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:56]
  └─> MarkdownNodesService.sameField(leftValue: string | undefined, rightValue: string | undefined): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:95]
     ↳ Compares two optional string fields, treating absent as empty.
```

**76. `MarkdownNodesService.tableRow`** — depth 2 · orphan-root

```text
🚀 MarkdownNodesService.tableRow(templateNode: MarkdownNode, instanceNode: MarkdownNode): boolean [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:71]
  └─> MarkdownNodesService.readChildren(node: MarkdownNode): MarkdownNode[] [projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:164]
     ↳ Reads a node's children, or an empty list for a leaf.
```

**77. `MarkdownNodesService.text`** — depth 2 · orphan-root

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
| `JupyterService.validateDocument` | 7 | `JupyterNotebookService.parseNotebook`, `JupyterNotebookService.pairCells`, `JsonComparisonService.compare`, `JupyterService.readEnvelope`, `JupyterService.map(…)`, `JupyterService.map(…)`, `JupyterService.combineFindings` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:192` |

<details>
<summary>224 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `RunnerService.reduce(…)` | 7 | `RunnerService.find(…)`, `JsonService.validateDocument`, `MarkdownService.validateDocument`, `JupyterService.validateDocument`, `PythonService.validateDocument`, `TextService.validateDocument`, `TypescriptService.validateDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:79` |
| `ValidationService.validate` | 7 | `InstanceDiscoveryService.matchInstances`, `ValidationService.selectValidators`, `LanguagesService.resolveValidators`, `ValidationService.readTemplateExtensions`, `ValidationService.map(…)`, `ValidationScoringService.scoreInstances`, `ValidationService.assembleResult` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:230` |
| `RunService.generate` | 7 | `RunService.some(…)`, `rejectCommandLine`, `ConfigurationService.resolveConfigurationPath`, `RunService.readConfiguration`, `RunService.chooseTemplate`, `RunService.resolveInputs`, `RunService.generateInstance` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:247` |
| `MarkdownTreeService.compareContainer` | 6 | `MarkdownTreeService.findCandidates`, `MarkdownTreeService.buildError`, `MarkdownNodesService.readChildren`, `MarkdownTreeService.captureFirst`, `MarkdownTreeService.reduce(…)`, `MarkdownTreeService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:71` |
| `PythonBridgeService.toConformetryDifference` | 6 | `PythonBridgeService.readValues`, `PythonBridgeService.readLocations`, `DifferencesService.resolveDifferenceType`, `PythonBridgeService.readString`, `DifferencesService.resolveErrorLanguage`, `PythonBridgeService.readNumber` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:170` |
| `TypescriptNodesService.readKey` | 6 | `TypescriptNodesService.readImportKey`, `TypescriptNodesService.readExportKey`, `TypescriptNodesService.readDecoratorKey`, `TypescriptNodesService.readExpressionStatementKey`, `TypescriptNodesService.readLiteralKey`, `TypescriptNodesService.readNamedKey` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/modules/typescript-nodes/typescript-nodes.service.ts:195` |
| `RunnerService.validateDocument` | 6 | `JsonService.validateDocument`, `MarkdownService.validateDocument`, `JupyterService.validateDocument`, `PythonService.validateDocument`, `TextService.validateDocument`, `TypescriptService.validateDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:47` |
| `ValidationService.assembleResult` | 6 | `ValidationScoringService.scoreRun`, `ValidationDeduplicationService.deduplicate`, `ValidationFindingsService.buildUnmatchedResults`, `ValidationService.map(…)`, `ValidationService.reduce(…)`, `ValidationService.every(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:58` |
| `ValidationService.compareInstance` | 6 | `InstanceDiscoveryService.prepareDocuments`, `ValidationService.readClaimedExtensions`, `FilesService.checkInstanceFiles`, `ValidationService.map(…)`, `ValidationService.flatMap(…)`, `ValidationService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:99` |
| `RunService.validateInstances` | 6 | `ValidationService.validate`, `TemplateDiscoveryService.collectTemplates`, `RunService.filter(…)`, `RunService.describeFailure`, `describeNothingCompared`, `ReportingService.formatReport` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:446` |
| `InstanceDiscoveryLocatingService.findInstances` | 5 | `InstanceDiscoveryLocatingService.resolveGlobSuffix`, `InstanceDiscoveryLocatingService.globEntries`, `InstanceDiscoveryLocatingService.resolveName`, `InstanceDiscoveryLocatingService.map(…)`, `InstanceDiscoveryLocatingService.toSorted(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:229` |
| `InstanceDiscoveryMatchingService.matchInstances` | 5 | `InstanceDiscoveryMatchingService.buildSubstitutions`, `InstanceDiscoveryMatchingService.matchTemplates`, `InstanceDiscoveryMatchingService.filter(…)`, `InstanceDiscoveryMatchingService.map(…)`, `InstanceDiscoveryMatchingService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:100` |
| `JupyterService.combineFindings` | 5 | `JupyterService.flatMap(…)`, `JupyterService.flatMap(…)`, `JupyterService.reduce(…)`, `JupyterService.map(…)`, `JupyterService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:64` |
| `LanguagesService.resolveValidators` | 5 | `LanguagesService.filter(…)`, `LanguagesService.claimingLanguages`, `LanguagesService.flatMap(…)`, `LanguagesService.filter(…)`, `LanguagesService.widenFallback` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:106` |
| `ValidationScoringService.scoreInstance` | 5 | `ValidationScoringService.reduce(…)`, `ScoringService.calculateScore`, `ValidationScoringService.resolveThreshold`, `ValidationScoringService.resolveInstancePath`, `ValidationScoringService.some(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:113` |
| `ValidationService.inferPlaceholders` | 5 | `InstanceDiscoveryService.prepareDocuments`, `ValidationService.readClaimedExtensions`, `RunnerService.captureDocuments`, `ValidationService.flatMap(…)`, `ValidationService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:142` |
| `RunService.validate` | 5 | `RunService.readConfiguration`, `RunSelectionService.selectTemplates`, `RunSelectionService.selectInstances`, `RunSelectionService.describeEmptySelection`, `RunService.validateInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:401` |
| `GenerationService.runGenerator` | 4 | `GenerationService.resolveAdapters`, `GenerationService.normalizeInputs`, `GenerationService.buildSubstitutions`, `GenerationService.renderDirectory` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:197` |
| `TemplateDiscoveryService.flatMap(…)` | 4 | `TemplateDiscoveryService.every(…)`, `RenderingService.collectInterpolatedNames`, `RenderingService.renderPath`, `TemplateDiscoveryService.walkTemplateTree` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:95` |
| `InstanceDiscoveryService.resolveInventoriedInstances` | 4 | `InstanceDiscoveryService.takeInventory`, `InstanceDiscoveryService.map(…)`, `InstanceDiscoveryService.filter(…)`, `InstanceDiscoveryService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:227` |
| `InstanceDiscoveryService.resolveInventoriedTemplates` | 4 | `InstanceDiscoveryService.takeInventory`, `InstanceDiscoveryService.filter(…)`, `InstanceDiscoveryService.map(…)`, `InstanceDiscoveryService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:250` |
| `InstanceDiscoveryService.takeInventory` | 4 | `TemplateDiscoveryService.collectTemplates`, `InstanceDiscoveryService.findInstances`, `InstanceDiscoveryService.readInventoryGlobs`, `InstanceDiscoveryService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:289` |
| `JsonComparisonService.map(…)` | 4 | `JsonComparisonService.formatPath`, `JsonComparisonService.countNodes`, `JsonComparisonService.buildError`, `JsonComparisonService.compare` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:193` |
| `MarkdownTreeService.compareLeaf` | 4 | `MarkdownTreeService.findCandidates`, `MarkdownNodesService.countSubtree`, `MarkdownTreeService.buildError`, `MarkdownTreeService.captureFirst` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:126` |
| `PythonBridgeService.validatePythonSource` | 4 | `PythonBridgeService.buildRunError`, `PythonBridgeService.map(…)`, `ScoringService.sumWeights`, `PythonBridgeService.buildBridgeError` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:195` |
| `TypescriptTreeService.compareChild` | 4 | `TypescriptNodesService.readKey`, `TypescriptTreeService.flatMap(…)`, `TypescriptTreeService.buildError`, `TypescriptTreeService.compareBestCandidate` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:83` |
| `LanguagesService.assertLanguagesExist` | 4 | `LanguagesService.map(…)`, `LanguagesService.claimingLanguages`, `LanguagesService.filter(…)`, `InputError.constructor` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:86` |
| `RunnerService.runValidator` | 4 | `RunnerService.map(…)`, `RunnerService.filter(…)`, `RunnerService.filter(…)`, `RunnerService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:98` |
| `RunSelectionService.resolveTemplateName` | 4 | `RunSelectionService.map(…)`, `ConfigurationService.isAtTerminal`, `rejectMissingTemplate`, `ConfigurationService.promptForTemplate` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:162` |
| `RunSelectionService.selectInstances` | 4 | `RunSelectionService.findInstances`, `RunSelectionService.flatMap(…)`, `RunSelectionService.map(…)`, `RunSelectionService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:197` |
| `RunSelectionService.selectTemplates` | 4 | `RunSelectionService.promptForTemplateNames`, `RunSelectionService.find(…)`, `rejectUnknownTemplate`, `RunSelectionService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:232` |
| `RunService.readDirectory` | 4 | `rejectCommandLine`, `missingDirectoryError`, `ParentService.resolveParentDirectory`, `ParentService.resolveChildFolder` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:175` |
| `RunService.listInstances` | 4 | `RunService.readConfiguration`, `InventoryService.shortenInstancePaths`, `InstanceDiscoveryService.resolveInventoriedInstances`, `InventoryService.describeInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:324` |
| `RunService.listTemplates` | 4 | `RunService.readConfiguration`, `InventoryService.shortenTemplatePairings`, `InstanceDiscoveryService.resolveInventoriedTemplates`, `InventoryService.describeTemplates` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:358` |
| `RenderingService.assertEverySubstitutionSupplied` | 3 | `RenderingService.filter(…)`, `RenderingService.collectInterpolatedNames`, `MissingSubstitutionError.constructor` | `projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:36` |
| `InstanceDiscoveryLocatingService.findGroupInstances` | 3 | `InstanceDiscoveryLocatingService.filter(…)`, `InstanceDiscoveryLocatingService.filter(…)`, `InstanceDiscoveryLocatingService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:193` |
| `InstanceDiscoveryMatchingService.matchTemplates` | 3 | `InstanceDiscoveryMatchingService.toSorted(…)`, `InstanceDiscoveryMatchingService.filter(…)`, `InstanceDiscoveryMatchingService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:158` |
| `InstanceDiscoveryService.readInventoryGlobs` | 3 | `InstanceDiscoveryService.flatMap(…)`, `InstanceDiscoveryService.flatMap(…)`, `InstanceDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:59` |
| `InstanceDiscoveryService.weighInstance` | 3 | `InstanceDiscoveryService.map(…)`, `InstanceDiscoveryMatchingService.matchTemplates`, `InstanceDiscoveryMatchingService.buildSubstitutions` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:81` |
| `InstanceDiscoveryService.map(…)` | 3 | `InstanceDiscoveryService.filter(…)`, `InstanceDiscoveryService.map(…)`, `InstanceDiscoveryService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:163` |
| `JsonComparisonService.countNodes` | 3 | `JsonComparisonService.reduce(…)`, `JsonComparisonService.isJsonObject`, `JsonComparisonService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:236` |
| `MarkdownTreeService.map(…)` | 3 | `MarkdownTreeService.compareChildren`, `MarkdownNodesService.readChildren`, `MarkdownTreeService.captureFirst` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:98` |
| `MarkdownService.validateDocument` | 3 | `MarkdownTreeService.compareChildren`, `MarkdownNodesService.filterNodes`, `MarkdownService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/markdown.service.ts:48` |
| `JupyterNotebookService.pairCells` | 3 | `JupyterNotebookService.groupSourcesByKind`, `JupyterNotebookService.readCellKind`, `JupyterNotebookService.readCellSource` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:80` |
| `JupyterService.validateCell` | 3 | `MarkdownService.validateDocument`, `JupyterService.attributeToCell`, `PythonBridgeService.validatePythonSource` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:146` |
| `TypescriptTreeService.compareTree` | 3 | `TypescriptNodesService.readChildren`, `TypescriptTreeService.reduce(…)`, `TypescriptTreeService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/modules/typescript-tree/typescript-tree.service.ts:164` |
| `TypescriptService.validateDocument` | 3 | `TypescriptService.parseSourceFile`, `TypescriptService.validateStructure`, `TypescriptService.validateComments` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/typescript/typescript.service.ts:168` |
| `FilesService.checkInstanceFiles` | 3 | `InstanceDiscoveryService.resolveInstanceFiles`, `FilesService.buildMissingDifference`, `FilesService.countExpectedFiles` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/files/files.service.ts:90` |
| `ValidationFindingsService.reportMissingPlaceholders` | 3 | `ValidationFindingsService.filter(…)`, `ValidationFindingsService.map(…)`, `ValidationFindingsService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:104` |
| `ValidationScoringService.totalScores` | 3 | `ValidationScoringService.reduce(…)`, `ValidationScoringService.reduce(…)`, `ScoringService.calculateScore` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:81` |
| `ValidationService.map(…)` | 3 | `ValidationService.inferPlaceholders`, `ValidationFindingsService.reportMissingPlaceholders`, `ValidationService.compareInstance` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:247` |
| `RunSelectionService.describeEmptySelection` | 3 | `RunSelectionService.map(…)`, `RunSelectionService.readTagScopedNames`, `RunSelectionService.describeSearch` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:133` |
| `RunService.chooseTemplate` | 3 | `RunSelectionService.resolveTemplateName`, `RunService.findDefinition`, `RunService.readDirectory` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:78` |
| `RunService.findDefinition` | 3 | `RunService.find(…)`, `rejectUnknownTemplate`, `RunService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:140` |
| `RunService.resolveInputs` | 3 | `ConfigurationService.describeInputs`, `ConfigurationService.resolveGeneratorInputs`, `rejectCommandLine` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:215` |
| `GenerationService.renderDirectory` | 2 | `RenderingService.renderPath`, `GenerationService.renderFile` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:110` |
| `ParentService.resolveParentDirectory` | 2 | `ParentService.findUnits`, `InputError.constructor` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/modules/parent/parent.service.ts:86` |
| `TemplateDiscoveryService.collectTemplate` | 2 | `TemplateDiscoveryService.collectFilePaths`, `TemplateDiscoveryService.collectPlaceholderNames` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:175` |
| `TemplateDiscoveryService.prepareDocument` | 2 | `TemplateDiscoveryService.resolveInstanceFilePath`, `RenderingService.renderContent` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:261` |
| `InstanceDiscoveryLocatingService.globEntries` | 2 | `InstanceDiscoveryLocatingService.readOwnEntry`, `InstanceDiscoveryLocatingService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:93` |
| `InstanceDiscoveryMatchingService.fillPlaceholders` | 2 | `InstanceDiscoveryMatchingService.map(…)`, `InstanceDiscoveryMatchingService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:64` |
| `InstanceDiscoveryMatchingService.map(…)` | 2 | `InstanceDiscoveryMatchingService.fillPlaceholders`, `TemplateDiscoveryService.countMatchingFiles` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:164` |
| `InstanceDiscoveryService.findDescribedFiles` | 2 | `TemplateDiscoveryService.buildTemplateTree`, `InstanceDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:112` |
| `InstanceDiscoveryService.flatMap(…)` | 2 | `TemplateDiscoveryService.findDescribedFiles`, `InstanceDiscoveryMatchingService.buildSubstitutions` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:122` |
| `InstanceDiscoveryDirectoriesService.matchesSegments` | 2 | `InstanceDiscoveryDirectoriesService.some(…)`, `InstanceDiscoveryDirectoriesService.toSegmentExpression` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-directories/instance-discovery-directories.service.ts:25` |
| `JsonComparisonService.compareArrays` | 2 | `JsonComparisonService.combine`, `JsonComparisonService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:170` |
| `JsonComparisonService.compareObjects` | 2 | `JsonComparisonService.combine`, `JsonComparisonService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/json/modules/json-comparison/json-comparison.service.ts:184` |
| `MarkdownNodesService.link` | 2 | `MarkdownNodesService.sameField`, `MarkdownNodesService.readText` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:56` |
| `MarkdownNodesService.capture` | 2 | `MarkdownNodesService.readText`, `RenderingService.capturePlaceholderValues` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:109` |
| `MarkdownNodesService.countSubtree` | 2 | `MarkdownNodesService.reduce(…)`, `MarkdownNodesService.readChildren` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-nodes/markdown-nodes.service.ts:142` |
| `MarkdownTreeService.buildError` | 2 | `MarkdownNodesService.readText`, `MarkdownNodesService.countSubtree` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:37` |
| `MarkdownTreeService.compareChildren` | 2 | `MarkdownTreeService.compareContainer`, `MarkdownTreeService.compareLeaf` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/markdown/modules/markdown-tree/markdown-tree.service.ts:161` |
| `JupyterNotebookService.groupSourcesByKind` | 2 | `JupyterNotebookService.readCellKind`, `JupyterNotebookService.readCellSource` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:31` |
| `JupyterService.reportMissingCell` | 2 | `JupyterService.validateCell`, `JupyterService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:115` |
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
| `ValidationScoringService.map(…)` | 2 | `ScoringService.sumWeights`, `ScoringService.calculateScore` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:64` |
| `ValidationScoringService.scoreInstances` | 2 | `ValidationScoringService.scoreInstance`, `ValidationScoringService.resolveScoreKey` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:147` |
| `ValidationScoringService.scoreRun` | 2 | `ValidationScoringService.scoreFileResults`, `ValidationScoringService.totalScores` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:174` |
| `ValidationService.selectValidators` | 2 | `LanguagesService.assertLanguagesExist`, `ValidationService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:206` |
| `RunSelectionService.findInstances` | 2 | `RunSelectionService.flatMap(…)`, `InstanceDiscoveryService.readWorkspaceGroups` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:63` |
| `RunSelectionService.promptForTemplateNames` | 2 | `ConfigurationService.isAtTerminal`, `ConfigurationService.promptForTemplates` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:93` |
| `RunSelectionService.readTagScopedNames` | 2 | `RunSelectionService.map(…)`, `RunSelectionService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:110` |
| `RunService.describeFailure` | 2 | `RunService.map(…)`, `RunService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:116` |
| `RunService.readConfiguration` | 2 | `ConfigurationService.loadConformetryConfiguration`, `rejectConfiguration` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:158` |
| `MissingSubstitutionError.constructor` | 1 | `MissingSubstitutionError.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.constants.ts:20` |
| `RenderingService.collectInterpolatedNames` | 1 | `RenderingService.walk` | `projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:112` |
| `RenderingService.renderContent` | 1 | `RenderingService.assertEverySubstitutionSupplied` | `projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:148` |
| `RenderingService.renderPath` | 1 | `RenderingService.assertEverySubstitutionSupplied` | `projects/ic-suite/conformetry/conformetry-core/src/modules/rendering/rendering.service.ts:172` |
| `GenerationService.listDirectory` | 1 | `GenerationService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:37` |
| `GenerationService.buildSubstitutions` | 1 | `RenderingService.buildNameSubstitutions` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:72` |
| `GenerationService.renderFile` | 1 | `RenderingService.renderContent` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/generation.service.ts:159` |
| `ParentService.resolveChildFolder` | 1 | `ParentService.findLast(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/generation/modules/parent/parent.service.ts:65` |
| `TemplateDiscoveryService.collectPlaceholderNames` | 1 | `TemplateDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:68` |
| `TemplateDiscoveryService.flatMap(…)` | 1 | `TemplateDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:74` |
| `TemplateDiscoveryService.flatMap(…)` | 1 | `RenderingService.collectInterpolatedNames` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:78` |
| `TemplateDiscoveryService.walkTemplateTree` | 1 | `TemplateDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:90` |
| `TemplateDiscoveryService.assertTemplatesExist` | 1 | `MissingTemplateError.constructor` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:127` |
| `TemplateDiscoveryService.collectTemplates` | 1 | `TemplateDiscoveryService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:197` |
| `TemplateDiscoveryService.map(…)` | 1 | `TemplateDiscoveryService.collectTemplate` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:201` |
| `TemplateDiscoveryService.countMatchingFiles` | 1 | `TemplateDiscoveryService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:218` |
| `TemplateDiscoveryService.filter(…)` | 1 | `TemplateDiscoveryService.resolveInstanceFilePath` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:227` |
| `TemplateDiscoveryService.findDescribedFiles` | 1 | `TemplateDiscoveryService.walkTemplateTree` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:244` |
| `TemplateDiscoveryService.resolveInstanceFilePath` | 1 | `RenderingService.renderPath` | `projects/ic-suite/conformetry/conformetry-core/src/modules/template-discovery/template-discovery.service.ts:287` |
| `InstanceDiscoveryLocatingService.expandGroup` | 1 | `InstanceDiscoveryLocatingService.findInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:63` |
| `InstanceDiscoveryLocatingService.filter(…)` | 1 | `InstanceDiscoveryLocatingService.isExcluded` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:104` |
| `InstanceDiscoveryLocatingService.isExcluded` | 1 | `InstanceDiscoveryLocatingService.some(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:113` |
| `InstanceDiscoveryLocatingService.isInside` | 1 | `InstanceDiscoveryLocatingService.resolveInstanceFolder` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:129` |
| `InstanceDiscoveryLocatingService.readOwnEntry` | 1 | `InstanceDiscoveryLocatingService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:143` |
| `InstanceDiscoveryLocatingService.resolveGlobSuffix` | 1 | `InstanceDiscoveryLocatingService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:154` |
| `InstanceDiscoveryLocatingService.flatMap(…)` | 1 | `InstanceDiscoveryLocatingService.expandGroup` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:197` |
| `InstanceDiscoveryLocatingService.filter(…)` | 1 | `InstanceDiscoveryLocatingService.isInside` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:204` |
| `InstanceDiscoveryLocatingService.map(…)` | 1 | `InstanceDiscoveryLocatingService.deriveLocationSubstitutions` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-locating/instance-discovery-locating.service.ts:268` |
| `InstanceDiscoveryMatchingService.map(…)` | 1 | `RenderingService.createPlaceholderValue` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:71` |
| `InstanceDiscoveryMatchingService.buildSubstitutions` | 1 | `RenderingService.buildNameSubstitutions` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:87` |
| `InstanceDiscoveryMatchingService.toSorted(…)` | 1 | `InstanceDiscoveryMatchingService.compareMatches` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/modules/instance-discovery-matching/instance-discovery-matching.service.ts:189` |
| `InstanceDiscoveryService.flatMap(…)` | 1 | `InstanceDiscoveryService.readWorkspaceGroups` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:69` |
| `InstanceDiscoveryService.findGroupInstances` | 1 | `InstanceDiscoveryLocatingService.findGroupInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:137` |
| `InstanceDiscoveryService.findInstances` | 1 | `InstanceDiscoveryLocatingService.findInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:142` |
| `InstanceDiscoveryService.matchInstances` | 1 | `InstanceDiscoveryMatchingService.matchInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:147` |
| `InstanceDiscoveryService.prepareDocuments` | 1 | `InstanceDiscoveryService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:158` |
| `InstanceDiscoveryService.map(…)` | 1 | `TemplateDiscoveryService.prepareDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:169` |
| `InstanceDiscoveryService.readWorkspaceGroups` | 1 | `InstanceDiscoveryService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:188` |
| `InstanceDiscoveryService.filter(…)` | 1 | `InstanceGroupService.isProjectScoped` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:191` |
| `InstanceDiscoveryService.resolveInstanceFiles` | 1 | `InstanceDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:197` |
| `InstanceDiscoveryService.flatMap(…)` | 1 | `InstanceDiscoveryService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:198` |
| `InstanceDiscoveryService.map(…)` | 1 | `TemplateDiscoveryService.resolveInstanceFilePath` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:199` |
| `InstanceDiscoveryService.resolveInstanceFolder` | 1 | `InstanceDiscoveryLocatingService.resolveInstanceFolder` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:216` |
| `InstanceDiscoveryService.map(…)` | 1 | `InstanceDiscoveryService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:236` |
| `InstanceDiscoveryService.map(…)` | 1 | `InstanceDiscoveryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:262` |
| `InstanceDiscoveryService.flatMap(…)` | 1 | `InstanceDiscoveryService.find(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:263` |
| `InstanceDiscoveryService.map(…)` | 1 | `InstanceDiscoveryService.weighInstance` | `projects/ic-suite/conformetry/conformetry-core/src/modules/instance-discovery/instance-discovery.service.ts:301` |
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
| `PythonBridgeService.buildRunError` | 1 | `PythonBridgeService.buildBridgeError` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:89` |
| `PythonBridgeService.readLocations` | 1 | `PythonBridgeService.readNumber` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:122` |
| `PythonBridgeService.readValues` | 1 | `PythonBridgeService.readString` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:159` |
| `PythonBridgeService.map(…)` | 1 | `PythonBridgeService.toConformetryDifference` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/modules/python-bridge/python-bridge.service.ts:218` |
| `JupyterNotebookService.readCellSource` | 1 | `JupyterNotebookService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:57` |
| `JupyterNotebookService.parseNotebook` | 1 | `JupyterNotebookService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/modules/jupyter-notebook/jupyter-notebook.service.ts:119` |
| `JupyterService.attributeToCell` | 1 | `JupyterService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:51` |
| `JupyterService.map(…)` | 1 | `JupyterService.reportMissingCell` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:213` |
| `JupyterService.map(…)` | 1 | `JupyterService.validateCell` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/jupyter/jupyter.service.ts:216` |
| `PythonService.validateDocument` | 1 | `PythonBridgeService.validatePythonSource` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/modules/python/python.service.ts:39` |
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
| `LanguagesService.filter(…)` | 1 | `LanguagesService.some(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/languages/languages.service.ts:109` |
| `FilesService.countExpectedFiles` | 1 | `FilesService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/files/files.service.ts:74` |
| `RunnerService.captureDocuments` | 1 | `RunnerService.reduce(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:73` |
| `RunnerService.find(…)` | 1 | `RunnerService.claimsDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:80` |
| `RunnerService.filter(…)` | 1 | `RunnerService.claimsDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:102` |
| `RunnerService.map(…)` | 1 | `RunnerService.validateDocument` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/runner/runner.service.ts:105` |
| `ValidationDeduplicationService.selectOwners` | 1 | `ValidationDeduplicationService.compareInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:50` |
| `ValidationDeduplicationService.flatMap(…)` | 1 | `ValidationDeduplicationService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:82` |
| `ValidationDeduplicationService.filter(…)` | 1 | `ValidationDeduplicationService.resolveFindingKey` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-deduplication/validation-deduplication.service.ts:83` |
| `ValidationFindingsService.resolveTemplatesRootPath` | 1 | `ValidationFindingsService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:55` |
| `ValidationFindingsService.map(…)` | 1 | `ValidationFindingsService.describeReason` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:72` |
| `ValidationFindingsService.map(…)` | 1 | `ValidationFindingsService.filter(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:116` |
| `ValidationFindingsService.filter(…)` | 1 | `ValidationFindingsService.some(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-findings/validation-findings.service.ts:119` |
| `ValidationScoringService.scoreFileResults` | 1 | `ValidationScoringService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:61` |
| `ValidationScoringService.reduce(…)` | 1 | `ScoringService.sumWeights` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:114` |
| `ValidationScoringService.some(…)` | 1 | `ValidationScoringService.some(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/modules/validation-scoring/validation-scoring.service.ts:130` |
| `ValidationService.map(…)` | 1 | `RunnerService.runValidator` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:112` |
| `ValidationService.readClaimedExtensions` | 1 | `ValidationService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:184` |
| `ValidationService.readTemplateExtensions` | 1 | `ValidationService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:193` |
| `ValidationService.flatMap(…)` | 1 | `ValidationService.map(…)` | `projects/ic-suite/conformetry/conformetry-core/src/modules/validation/validation.service.ts:196` |
| `rejectMissingTemplate` | 1 | `rejectCommandLine` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.constants.ts:52` |
| `rejectUnknownTemplate` | 1 | `rejectCommandLine` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.constants.ts:60` |
| `RunSelectionService.flatMap(…)` | 1 | `InstanceDiscoveryService.findInstances` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:71` |
| `RunSelectionService.filter(…)` | 1 | `InstanceDiscoveryService.readWorkspaceGroups` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run-selection.service.ts:116` |
| `RunService.map(…)` | 1 | `ReportingService.formatPercentage` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:120` |
| `RunService.generateInstance` | 1 | `GenerationService.runGenerator` | `projects/ic-suite/conformetry/conformetry-core/src/modules/run/run.service.ts:296` |

</details>
<!-- callidescope:end -->
