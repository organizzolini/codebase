<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/conformetry/conformetry-output`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 31 |
| Files | 16 |
| Calls traced | 30 |
| Call stacks | 5 |
| Deepest stack | 6 |
| Stacks through recursion | 0 |
| Unfollowable calls | 0 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 6 |
| `maximumCallableBreadth` | 4 |

### Call stacks (depth)

**1. `ReportingService.formatReport`** — depth 6 · exported

```text
🚀 ReportingService.formatReport(args: FormatReportArguments): string [projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:243]
   ↳ Renders every failing file as one report, with a score summary above it.
  └─> ReportingService.formatScores(…): string[] [projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:183]
     ↳ Renders the summary of instances that did not score perfectly. The fraction shows the scale a percentage hides.
    └─> ReportingService.map(…)(score: InstanceScore): string [projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:198]
      └─> ReportingService.formatScore(args: { score: InstanceScore; workingDirectory: string; }): string [projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:162]
         ↳ Renders one instance's score as a fraction, a percentage, and a verdict.
        └─> ReportingService.formatVerdict(score: InstanceScore): string [projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:221]
           ↳ Says whether a score passed, or that part of the instance could not be checked.
          └─> ReportingService.formatPercentage(score: number): string [projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:234]
             ↳ Renders a 0-to-1 score as a percentage.
```

**2. `InventoryService.describeInstances`** — depth 5 · exported

```text
🚀 InventoryService.describeInstances(instances: InventoriedInstance[]): string[] [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:66]
   ↳ Renders every instance found, with the templates that explain each.
  └─> InventoryService.flatMap(…)(this: undefined, instance: InventoriedInstance): string[] [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:67]
    └─> InventoryService.map(…)(template: InventoriedPairing): string [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:71]
      └─> InventoryService.describePairing(pairing: InventoriedPairing): string [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:40]
         ↳ Renders one pairing as an indented line beneath its entry.
        └─> InventoryService.formatRatio(matchRatio: number): string [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:51]
           ↳ Renders a file-overlap ratio as a whole percentage.
```

**3. `InventoryService.describeTemplates`** — depth 5 · exported

```text
🚀 InventoryService.describeTemplates(args: { showInstances: boolean; templates: InventoriedTemplate[]; }): string[] [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:81]
   ↳ Renders every declared template, with the instances each explains.
  └─> InventoryService.flatMap(…)(this: undefined, template: InventoriedTemplate): string[] [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:85]
    └─> InventoryService.map(…)(instance: InventoriedPairing): string [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:96]
      └─> InventoryService.describePairing(pairing: InventoriedPairing): string [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:40]
         ↳ Renders one pairing as an indented line beneath its entry.
        └─> InventoryService.formatRatio(matchRatio: number): string [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:51]
           ↳ Renders a file-overlap ratio as a whole percentage.
```

<details>
<summary>2 more call stacks</summary>

**4. `InventoryService.shortenTemplatePairings`** — depth 4 · exported

```text
🚀 InventoryService.shortenTemplatePairings(…): InventoriedTemplate[] [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:123]
   ↳ Shortens the path naming each instance a template explains.
  └─> InventoryService.map(…)(…): { description: string; name: string; templatePath: string; instances: { matchedFileCount: number; matchRatio: number; templateFileCount: number; name: string; }[]; } [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:127]
    └─> InventoryService.map(…)(…): { matchedFileCount: number; matchRatio: number; templateFileCount: number; name: string; } [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:130]
      └─> InventoryService.shortenPath(args: { absolutePath: string; workingDirectory: string; }): string [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:56]
         ↳ Shortens an absolute path against the directory a host was run in.
```

**5. `InventoryService.shortenInstancePaths`** — depth 3 · exported

```text
🚀 InventoryService.shortenInstancePaths(…): InventoriedInstance[] [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:107]
   ↳ Shortens the path naming each instance found.
  └─> InventoryService.map(…)(…): { templates: InventoriedPairing[]; path: string; } [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:111]
    └─> InventoryService.shortenPath(args: { absolutePath: string; workingDirectory: string; }): string [projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:56]
       ↳ Shortens an absolute path against the directory a host was run in.
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ReportingService.formatScores` | 3 | `ReportingService.filter(…)`, `ReportingService.map(…)`, `ReportingService.formatTotal` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:183` |
| `ReportingService.formatFileResult` | 2 | `ReportingService.formatFraction`, `ReportingService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:94` |
| `ReportingService.formatScore` | 2 | `ReportingService.formatVerdict`, `ReportingService.formatFraction` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:162` |

<details>
<summary>20 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ReportingService.formatTotal` | 2 | `ReportingService.filter(…)`, `ReportingService.formatFraction` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:214` |
| `ReportingService.formatReport` | 2 | `ReportingService.formatScores`, `ReportingService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:243` |
| `InventoryService.describePairing` | 1 | `InventoryService.formatRatio` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:40` |
| `InventoryService.describeInstances` | 1 | `InventoryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:66` |
| `InventoryService.flatMap(…)` | 1 | `InventoryService.map(…)` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:67` |
| `InventoryService.map(…)` | 1 | `InventoryService.describePairing` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:71` |
| `InventoryService.describeTemplates` | 1 | `InventoryService.flatMap(…)` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:81` |
| `InventoryService.flatMap(…)` | 1 | `InventoryService.map(…)` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:85` |
| `InventoryService.map(…)` | 1 | `InventoryService.describePairing` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:96` |
| `InventoryService.shortenInstancePaths` | 1 | `InventoryService.map(…)` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:107` |
| `InventoryService.map(…)` | 1 | `InventoryService.shortenPath` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:111` |
| `InventoryService.shortenTemplatePairings` | 1 | `InventoryService.map(…)` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:123` |
| `InventoryService.map(…)` | 1 | `InventoryService.map(…)` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:127` |
| `InventoryService.map(…)` | 1 | `InventoryService.shortenPath` | `projects/ic-suite/conformetry/conformetry-output/src/modules/inventory/inventory.service.ts:130` |
| `ReportingService.formatError` | 1 | `ReportingService.formatLocation` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:50` |
| `ReportingService.flatMap(…)` | 1 | `ReportingService.formatError` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:112` |
| `ReportingService.formatFraction` | 1 | `ReportingService.formatPercentage` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:127` |
| `ReportingService.map(…)` | 1 | `ReportingService.formatScore` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:198` |
| `ReportingService.formatVerdict` | 1 | `ReportingService.formatPercentage` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:221` |
| `ReportingService.flatMap(…)` | 1 | `ReportingService.formatFileResult` | `projects/ic-suite/conformetry/conformetry-output/src/modules/reporting/reporting.service.ts:258` |

</details>
<!-- callidescope:end -->
