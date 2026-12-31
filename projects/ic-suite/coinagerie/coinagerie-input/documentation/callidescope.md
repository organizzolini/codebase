<!-- callidescope:start -->

## 🔬 Callidescope

Call stacks traced through `projects/ic-suite/coinagerie/coinagerie-input`, deepest first. Each frame shows what it takes, what it returns, and what its documentation says.

| Measure | Value |
| --- | --- |
| Callables | 15 |
| Files | 12 |
| Calls traced | 20 |
| Call stacks | 3 |
| Deepest stack | 3 |
| Stacks through recursion | 0 |
| Unfollowable calls | 2 |

### Limits

What this project is judged against, as declared in its own `callidescope.config.ts`.

| Limit | Value |
| --- | --- |
| `maximumCallableDepth` | 3 |
| `maximumCallableBreadth` | 3 |

### Call stacks (depth)

**1. `ConfigurationService.listOutputPaths`** — depth ≥ 3 · exported

```text
🚀 ConfigurationService.listOutputPaths(args: LoadConfigurationArguments): Promise<string[]> [projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:301]
   ↳ The absolute path of each destination the named file configures, the excluded words left unread.
  └─> ConfigurationService.locate(args: LoadConfigurationArguments): string [projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:90]
     ↳ The absolute path of the named file, which must exist; nothing is searched for.
    └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:359]
```

**2. `ConfigurationService.loadConfiguration`** — depth ≥ 3 · exported

```text
🚀 ConfigurationService.loadConfiguration(args: LoadConfigurationArguments): Promise<ResolvedCoinagerieConfiguration> [projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:317]
   ↳ Loads the run's configuration from the file it names.
  └─> ConfigurationService.locate(args: LoadConfigurationArguments): string [projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:90]
     ↳ The absolute path of the named file, which must exist; nothing is searched for.
    └─> ConfigurationFileNotFoundError.constructor(filePath: string): ConfigurationFileNotFoundError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:359]
```

**3. `ConfigurationService.anonymous`** — depth ≥ 2 · orphan-root

```text
🚀 ConfigurationService.anonymous(word: string): string [projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:64]
  └─> InvalidConfigurationError.constructor(filePath: string, reason: string): InvalidConfigurationError [projects/ic-suite/coinagerie/coinagerie-interface/src/modules/coinagerie-interface/coinagerie-interface.constants.ts:385]
```

### Breadth

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ConfigurationService.read` | 3 | `InvalidConfigurationError.constructor`, `ConfigurationService.describe`, `ConfigurationService.resolveWords` | `projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:146` |
| `ConfigurationService.resolve` | 3 | `InvalidConfigurationError.constructor`, `ConfigurationService.override`, `ConfigurationService.guardFold` | `projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:189` |
| `ConfigurationService.listOutputPaths` | 3 | `ConfigurationService.locate`, `ConfigurationService.read`, `ConfigurationService.map(…)` | `projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:301` |

<details>
<summary>3 more callables</summary>

| Callable | Breadth | Calls directly | Location |
| --- | --- | --- | --- |
| `ConfigurationService.loadConfiguration` | 3 | `ConfigurationService.locate`, `ConfigurationService.resolve`, `ConfigurationService.read` | `projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:317` |
| `ConfigurationService.anonymous` | 2 | `InvalidConfigurationError.constructor`, `ConfigurationService.describe` | `projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:64` |
| `ConfigurationService.locate` | 1 | `ConfigurationFileNotFoundError.constructor` | `projects/ic-suite/coinagerie/coinagerie-input/src/modules/configuration/configuration.service.ts:90` |

</details>
<!-- callidescope:end -->
