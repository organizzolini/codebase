<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `configuration`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 89 |
| Files | 21 |
| Calls traced | 52 |
| Call stacks | 12 |
| Deepest stack | 5 |
| Stacks through recursion | 0 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | 8 |

### Call stacks (depth)

**1. `*`** — depth 5 · orphan-root

```text
🚀 *(files: string[]): string[] [configuration/repository/lint-staged.config.ts:175]
  └─> getStagedChangeFlags(files: string[]): string [configuration/repository/lint-staged.config.ts:118]
     ↳ Hands `nx affected` the staged changes: template flags when a template is staged, otherwise two revisions.
    └─> getStagedTemplateFlags(files: string[]): string | undefined [configuration/repository/lint-staged.config.ts:102]
       ↳ Flags every conformetry instance when a template is staged, else `undefined`. `.nxignore` hides templates from Nx, so…
      └─> getStagedFilesFlags(files: string[]): string [configuration/repository/lint-staged.config.ts:59]
         ↳ Renders staged paths as one `--files=` flag each.
        └─> map(…)(file: string): string [configuration/repository/lint-staged.config.ts:61]
```

**2. `createRolldownApplicationConfig`** — depth 5 · orphan-root

```text
🚀 createRolldownApplicationConfig(…): BuildOptions [configuration/typescript/rolldown.application.config.ts:81]
   ↳ Compiles an application's TypeScript and workspace packages to one ESM file per module, beside a `node_modules` of…
  └─> declaredDependencies(packageDirectory: string): string[] [configuration/typescript/rolldown.application.config.ts:362]
     ↳ The names under `dependencies` that are not workspace packages.
    └─> filter(…)(name: string): boolean [configuration/typescript/rolldown.application.config.ts:370]
      └─> isInstalledSpecifier(specifier: string): boolean [configuration/typescript/rolldown.application.config.ts:374]
         ↳ Whether a specifier names a package that stays installed at run time.
        └─> some(…)(…): boolean [configuration/typescript/rolldown.application.config.ts:379]
```

**3. `writeBundle`** — depth 5 · orphan-root

```text
🚀 writeBundle(_options: NormalizedOutputOptions, bundle: OutputBundle): void [configuration/typescript/rolldown.application.config.ts:114]
  └─> copyProductionModules(…): void [configuration/typescript/rolldown.application.config.ts:170]
     ↳ Copies `packages` and the dependencies they need out of the pnpm store into `<outputDirectory>/node_modules`, keeping…
    └─> collectPackages(roots: readonly string[]): Set<string> [configuration/typescript/rolldown.application.config.ts:220]
       ↳ `roots` and every package they need at run time: dependencies, optional dependencies, and peers that are not optional.
      └─> neededDependencies(packageDirectory: string): Set<string> [configuration/typescript/rolldown.application.config.ts:341]
         ↳ The dependencies, optional ones, and required peers a package declares.
        └─> filter(…)(name: string): boolean [configuration/typescript/rolldown.application.config.ts:351]
```

<details>
<summary>9 more call stacks</summary>

**4. `findProjectRoots`** — depth 3 · orphan-root

```text
🚀 findProjectRoots(tags: readonly string[]): string[] [configuration/eslint.config.ts:69]
   ↳ The absolute root of every project whose `project.json` carries all of `tags`.
  └─> filter(…)(file: string): boolean [configuration/eslint.config.ts:75]
    └─> every(…)(tag: string): boolean [configuration/eslint.config.ts:80]
```

**5. `resolveId`** — depth 3 · orphan-root

```text
🚀 resolveId(…): { external: true; id: string; } | null [configuration/typescript/rolldown.application.config.ts:101]
  └─> isInstalledSpecifier(specifier: string): boolean [configuration/typescript/rolldown.application.config.ts:374]
     ↳ Whether a specifier names a package that stays installed at run time.
    └─> some(…)(…): boolean [configuration/typescript/rolldown.application.config.ts:379]
```

**6. `createViteLibraryConfig`** — depth 3 · orphan-root

```text
🚀 createViteLibraryConfig(options: ViteLibraryConfigOptions): UserConfig [configuration/typescript/vite.library.config.ts:67]
   ↳ Creates the shared Vite library build for publishable packages.
  └─> map(…)(name: string): [string, string[]] [configuration/typescript/vite.library.config.ts:97]
    └─> builtDeclarations(packageDirectory: string, name: string): string [configuration/typescript/vite.library.config.ts:43]
       ↳ Where a workspace package's build writes its declarations.
```

**7. `customStatisticsFor`** — depth 2 · exported

```text
🚀 customStatisticsFor(): CodometerCustomStatistic[] [configuration/ic-suite/codometer.config.ts:181]
   ↳ Every counter a project measures, including the fixed directory ceilings.
  └─> treeStatisticsFor(): CodometerCustomStatistic[] [configuration/ic-suite/codometer.config.ts:161]
     ↳ Directory ceilings each project gates: entries per folder, and depth.
```

**8. `words`** — depth 2 · orphan-root

```text
🚀 words(): (string | RegExp)[] [configuration/ic-suite/coinagerie.config.ts:3275]
  └─> flatMap(…)(this: undefined, [project, words]: [string, string[]]): string[] [configuration/ic-suite/coinagerie.config.ts:3282]
```

**9. `selectAllLabels`** — depth 2 · orphan-root

```text
🚀 selectAllLabels(statistics: readonly CodometerCustomStatistic[]): string[] [configuration/ic-suite/codometer.config.ts:114]
   ↳ Every custom statistic's own label, in declaration order.
  └─> map(…)(statistic: CodometerCustomStatistic): string [configuration/ic-suite/codometer.config.ts:117]
```

**10. `bodyCoAuthoredOnly`** — depth 2 · orphan-root

```text
🚀 bodyCoAuthoredOnly(parsed: Commit): RuleOutcome [configuration/repository/commitlint.config.ts:30]
   ↳ Non-empty body lines must all be trailers, matched case-insensitively.
  └─> filter(…)(line: string): boolean [configuration/repository/commitlint.config.ts:35]
```

**11. `footerCoAuthoredOnly`** — depth 2 · orphan-root

```text
🚀 footerCoAuthoredOnly(parsed: Commit): RuleOutcome [configuration/repository/commitlint.config.ts:48]
   ↳ Non-empty footer lines must all be trailers, matched case-insensitively.
  └─> filter(…)(line: string): boolean [configuration/repository/commitlint.config.ts:51]
```

**12. `external`** — depth ≥ 2 · orphan-root

```text
🚀 external(id: string): boolean [configuration/typescript/vite.library.config.ts:114]
  └─> some(…)(pattern: RegExp | string): boolean [configuration/typescript/vite.library.config.ts:119]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `writeBundle` | 5 | `map(…)`, `flatMap(…)`, `filter(…)`, `map(…)`, `copyProductionModules` | `configuration/typescript/rolldown.application.config.ts:114` |
| `copyProductionModules` | 5 | `map(…)`, `collectPackages`, `map(…)`, `dependencyLinks`, `storeEntry` | `configuration/typescript/rolldown.application.config.ts:170` |
| `collectPackages` | 4 | `neededDependencies`, `dependencyLinks`, `storeEntry`, `isRuntimePackage` | `configuration/typescript/rolldown.application.config.ts:220` |

<details>
<summary>24 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `createRolldownApplicationConfig` | 3 | `declaredDependencies`, `map(…)`, `globbedEntries` | `configuration/typescript/rolldown.application.config.ts:81` |
| `declaredDependencies` | 3 | `filter(…)`, `map(…)`, `filter(…)` | `configuration/typescript/rolldown.application.config.ts:362` |
| `findProjectRoots` | 2 | `map(…)`, `filter(…)` | `configuration/eslint.config.ts:69` |
| `bodyCoAuthoredOnly` | 2 | `filter(…)`, `every(…)` | `configuration/repository/commitlint.config.ts:30` |
| `footerCoAuthoredOnly` | 2 | `filter(…)`, `every(…)` | `configuration/repository/commitlint.config.ts:48` |
| `getStagedRevisionFlags` | 2 | `runGit`, `getStagedFilesFlags` | `configuration/repository/lint-staged.config.ts:69` |
| `getStagedTemplateFlags` | 2 | `some(…)`, `getStagedFilesFlags` | `configuration/repository/lint-staged.config.ts:102` |
| `getStagedChangeFlags` | 2 | `getStagedTemplateFlags`, `getStagedRevisionFlags` | `configuration/repository/lint-staged.config.ts:118` |
| `resolveId` | 2 | `isInstalledSpecifier`, `packageName` | `configuration/typescript/rolldown.application.config.ts:101` |
| `map(…)` | 2 | `locatePackage`, `flatMap(…)` | `configuration/typescript/rolldown.application.config.ts:126` |
| `words` | 1 | `flatMap(…)` | `configuration/ic-suite/coinagerie.config.ts:3275` |
| `filter(…)` | 1 | `every(…)` | `configuration/eslint.config.ts:75` |
| `selectAllLabels` | 1 | `map(…)` | `configuration/ic-suite/codometer.config.ts:114` |
| `customStatisticsFor` | 1 | `treeStatisticsFor` | `configuration/ic-suite/codometer.config.ts:181` |
| `getStagedFilesFlags` | 1 | `map(…)` | `configuration/repository/lint-staged.config.ts:59` |
| `*` | 1 | `getStagedChangeFlags` | `configuration/repository/lint-staged.config.ts:175` |
| `map(…)` | 1 | `packageName` | `configuration/typescript/rolldown.application.config.ts:121` |
| `map(…)` | 1 | `storeEntry` | `configuration/typescript/rolldown.application.config.ts:177` |
| `neededDependencies` | 1 | `filter(…)` | `configuration/typescript/rolldown.application.config.ts:341` |
| `filter(…)` | 1 | `isInstalledSpecifier` | `configuration/typescript/rolldown.application.config.ts:370` |
| `isInstalledSpecifier` | 1 | `some(…)` | `configuration/typescript/rolldown.application.config.ts:374` |
| `createViteLibraryConfig` | 1 | `map(…)` | `configuration/typescript/vite.library.config.ts:67` |
| `map(…)` | 1 | `builtDeclarations` | `configuration/typescript/vite.library.config.ts:97` |
| `external` | 1 | `some(…)` | `configuration/typescript/vite.library.config.ts:114` |

</details>
<!-- callidescope:end -->
