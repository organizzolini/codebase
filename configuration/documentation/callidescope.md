<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `configuration`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 73 |
| Files | 19 |
| Calls traced | 45 |
| Call stacks | 10 |
| Deepest stack | 5 |
| Stacks through recursion | 0 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 17 |
| `maximumCallableBreadth` | none |

### Call stacks (depth)

**1. `anonymous`** — depth 5 · orphan-root

```text
🚀 anonymous(files: string[]): string[] [configuration/repository/lint-staged.config.ts:150]
  └─> getStagedChangeFlags(files: string[]): string [configuration/repository/lint-staged.config.ts:92]
     ↳ Hands `nx affected` the staged changes: template flags when a template is staged, otherwise two revisions.
    └─> getStagedTemplateFlags(files: string[]): string | undefined [configuration/repository/lint-staged.config.ts:76]
       ↳ Flags every conformetry instance when a template is staged, else `undefined`. `.nxignore` hides templates from Nx, so…
      └─> getStagedFilesFlags(files: string[]): string [configuration/repository/lint-staged.config.ts:33]
         ↳ Renders staged paths as one `--files=` flag each.
        └─> map(…)(file: string): string [configuration/repository/lint-staged.config.ts:35]
```

**2. `createRolldownApplicationConfig`** — depth 5 · orphan-root

```text
🚀 createRolldownApplicationConfig(…): BuildOptions [configuration/typescript/rolldown.application.config.ts:78]
   ↳ Compiles an application's TypeScript and workspace packages to one ESM file per module, beside a `node_modules` of…
  └─> declaredDependencies(packageDirectory: string): string[] [configuration/typescript/rolldown.application.config.ts:341]
     ↳ The names under `dependencies` that are not workspace packages.
    └─> filter(…)(name: string): boolean [configuration/typescript/rolldown.application.config.ts:349]
      └─> isInstalledSpecifier(specifier: string): boolean [configuration/typescript/rolldown.application.config.ts:353]
         ↳ Whether a specifier names a package that stays installed at run time.
        └─> some(…)(…): boolean [configuration/typescript/rolldown.application.config.ts:358]
```

**3. `writeBundle`** — depth 5 · orphan-root

```text
🚀 writeBundle(): void [configuration/typescript/rolldown.application.config.ts:109]
  └─> copyProductionModules(…): void [configuration/typescript/rolldown.application.config.ts:155]
     ↳ Copies `packages` and the dependencies they need out of the pnpm store into `<outputDirectory>/node_modules`, keeping…
    └─> collectPackages(roots: readonly string[]): Set<string> [configuration/typescript/rolldown.application.config.ts:205]
       ↳ `roots` and every package they need at run time: dependencies, optional dependencies, and peers that are not optional.
      └─> neededDependencies(packageDirectory: string): Set<string> [configuration/typescript/rolldown.application.config.ts:320]
         ↳ The dependencies, optional ones, and required peers a package declares.
        └─> filter(…)(name: string): boolean [configuration/typescript/rolldown.application.config.ts:330]
```

<details>
<summary>7 more call stacks</summary>

**4. `findProjectRoots`** — depth 3 · orphan-root

```text
🚀 findProjectRoots(tags: readonly string[]): string[] [configuration/eslint.config.ts:60]
   ↳ The absolute root of every project whose `project.json` carries all of `tags`.
  └─> filter(…)(file: string): boolean [configuration/eslint.config.ts:66]
    └─> every(…)(tag: string): boolean [configuration/eslint.config.ts:71]
```

**5. `resolveId`** — depth 3 · orphan-root

```text
🚀 resolveId(…): { external: true; id: string; } | null [configuration/typescript/rolldown.application.config.ts:98]
  └─> isInstalledSpecifier(specifier: string): boolean [configuration/typescript/rolldown.application.config.ts:353]
     ↳ Whether a specifier names a package that stays installed at run time.
    └─> some(…)(…): boolean [configuration/typescript/rolldown.application.config.ts:358]
```

**6. `words`** — depth 2 · orphan-root

```text
🚀 words(): (string | RegExp)[] [configuration/ic-suite/coinagerie.config.ts:3274]
  └─> flatMap(…)(this: undefined, [project, words]: [string, string[]]): string[] [configuration/ic-suite/coinagerie.config.ts:3281]
```

**7. `selectAllLabels`** — depth 2 · orphan-root

```text
🚀 selectAllLabels(statistics: readonly CodometerCustomStatistic[]): string[] [configuration/ic-suite/codometer.config.ts:109]
   ↳ Every custom statistic's own label, in declaration order.
  └─> map(…)(statistic: CodometerCustomStatistic): string [configuration/ic-suite/codometer.config.ts:112]
```

**8. `bodyCoAuthoredOnly`** — depth 2 · orphan-root

```text
🚀 bodyCoAuthoredOnly(parsed: Commit): RuleOutcome [configuration/repository/commitlint.config.ts:30]
   ↳ Non-empty body lines must all be trailers, matched case-insensitively.
  └─> filter(…)(line: string): boolean [configuration/repository/commitlint.config.ts:35]
```

**9. `footerCoAuthoredOnly`** — depth 2 · orphan-root

```text
🚀 footerCoAuthoredOnly(parsed: Commit): RuleOutcome [configuration/repository/commitlint.config.ts:48]
   ↳ Non-empty footer lines must all be trailers, matched case-insensitively.
  └─> filter(…)(line: string): boolean [configuration/repository/commitlint.config.ts:51]
```

**10. `external`** — depth ≥ 2 · orphan-root

```text
🚀 external(id: string): boolean [configuration/typescript/vite.library.config.ts:77]
  └─> some(…)(pattern: RegExp | string): boolean [configuration/typescript/vite.library.config.ts:82]
```

</details>

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `copyProductionModules` | 5 | `map(…)`, `collectPackages`, `map(…)`, `dependencyLinks`, `storeEntry` | `configuration/typescript/rolldown.application.config.ts:155` |
| `collectPackages` | 4 | `neededDependencies`, `dependencyLinks`, `storeEntry`, `isRuntimePackage` | `configuration/typescript/rolldown.application.config.ts:205` |
| `createRolldownApplicationConfig` | 3 | `declaredDependencies`, `map(…)`, `globbedEntries` | `configuration/typescript/rolldown.application.config.ts:78` |

<details>
<summary>20 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `declaredDependencies` | 3 | `filter(…)`, `map(…)`, `filter(…)` | `configuration/typescript/rolldown.application.config.ts:341` |
| `findProjectRoots` | 2 | `map(…)`, `filter(…)` | `configuration/eslint.config.ts:60` |
| `bodyCoAuthoredOnly` | 2 | `filter(…)`, `every(…)` | `configuration/repository/commitlint.config.ts:30` |
| `footerCoAuthoredOnly` | 2 | `filter(…)`, `every(…)` | `configuration/repository/commitlint.config.ts:48` |
| `getStagedRevisionFlags` | 2 | `runGit`, `getStagedFilesFlags` | `configuration/repository/lint-staged.config.ts:43` |
| `getStagedTemplateFlags` | 2 | `some(…)`, `getStagedFilesFlags` | `configuration/repository/lint-staged.config.ts:76` |
| `getStagedChangeFlags` | 2 | `getStagedTemplateFlags`, `getStagedRevisionFlags` | `configuration/repository/lint-staged.config.ts:92` |
| `resolveId` | 2 | `isInstalledSpecifier`, `packageName` | `configuration/typescript/rolldown.application.config.ts:98` |
| `writeBundle` | 2 | `map(…)`, `copyProductionModules` | `configuration/typescript/rolldown.application.config.ts:109` |
| `map(…)` | 2 | `locatePackage`, `flatMap(…)` | `configuration/typescript/rolldown.application.config.ts:111` |
| `words` | 1 | `flatMap(…)` | `configuration/ic-suite/coinagerie.config.ts:3274` |
| `filter(…)` | 1 | `every(…)` | `configuration/eslint.config.ts:66` |
| `selectAllLabels` | 1 | `map(…)` | `configuration/ic-suite/codometer.config.ts:109` |
| `getStagedFilesFlags` | 1 | `map(…)` | `configuration/repository/lint-staged.config.ts:33` |
| `anonymous` | 1 | `getStagedChangeFlags` | `configuration/repository/lint-staged.config.ts:150` |
| `map(…)` | 1 | `storeEntry` | `configuration/typescript/rolldown.application.config.ts:162` |
| `neededDependencies` | 1 | `filter(…)` | `configuration/typescript/rolldown.application.config.ts:320` |
| `filter(…)` | 1 | `isInstalledSpecifier` | `configuration/typescript/rolldown.application.config.ts:349` |
| `isInstalledSpecifier` | 1 | `some(…)` | `configuration/typescript/rolldown.application.config.ts:353` |
| `external` | 1 | `some(…)` | `configuration/typescript/vite.library.config.ts:77` |

</details>
<!-- callidescope:end -->
