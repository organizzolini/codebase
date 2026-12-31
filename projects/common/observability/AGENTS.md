# observability

**Type**: NestJS library package (`@codebase/observability`)

**Purpose**: The single `LoggerService` every NestJS project in the codebase
injects. Seventeen projects each carried an identical copy of
`src/modules/observability`, so a change to log formatting had to land seventeen
times. This package owns that code; consumers import it and declare nothing
about `pino`.

This package's own code is a graph leaf — `src/` must never import another
workspace package, or every consumer inherits that edge. Only the
`@codebase/observability/testing` entry imports `@codebase/testing/nestjs`,
and `implicitDependencies: ["!testing"]` keeps that edge out of the Nx graph.

```text
src/
  index.ts                          # Public API — LoggerService, LoggerModule, createCommandFactoryOptions
  modules/
    logger/
      logger.service.ts             # Transient pino LoggerService
      logger.module.ts              # @Global() LoggerModule (exports LoggerService)
      logger.constants.ts
      logger.types.ts
      logger.utilities.ts           # createCommandFactoryOptions, for a command line's main file
testing/
  index.ts                          # The @codebase/observability/testing entry
  testing-module/                   # expectLoggerContext, on @codebase/testing/nestjs's builder
```

## Consuming this package

Add the dependency, then import `LoggerModule` once in the root module:

```jsonc
// package.json
"dependencies": { "@codebase/observability": "workspace:*" }
```

```ts
import { LoggerModule } from "@codebase/observability";

@Module({
  imports: [ConfigModule.forRoot({ ... }), LoggerModule],
})
export class MainModule {}
```

`LoggerModule` is `@Global()`, so feature modules inject `LoggerService`
without importing the module themselves.

`LoggerService` is `Scope.TRANSIENT` — each injecting class gets its own
instance. Always call `setContext` in the constructor, and always with
`MyClass.name` rather than a string literal:

Inject `LoggerService` as the **last** constructor parameter, after
repository and domain dependencies.

### Output modes

| `NODE_ENV`    | Output                               |
| ------------- | ------------------------------------ |
| `production`  | Structured JSON on stdout            |
| anything else | Colorized `pino-pretty` single lines |

`LOG_LEVEL` sets the pino level in both modes and defaults to `info`.

`LoggerService.logToStandardError()` sends every later line to standard error
instead, for a command whose standard output is its result. One call covers the
whole process, however many built packages carry their own copy of the class.

A command line's main file gives `CommandFactory.run` what
`createCommandFactoryOptions` builds: a buffered logger, and a handler that
fails the process on a thrown command error, which nest-commander alone would
exit 0 on. Its `logsToStandardError` option makes the call above first.

`pino-pretty` is named as a **string** transport target, never imported, so
static analysis cannot see the reference. It is declared here as a real
dependency so it resolves from wherever `pino` lives, and it is excluded from
knip and `@nx/dependency-checks` by name.

## Testing helpers

`@codebase/observability/testing` exports `expectLoggerContext`, built on
`buildTestingModule` from `@codebase/testing/nestjs`, which mocks this
package's `LoggerService`. That closes a cycle with `testing`, allowed by the
module-boundary rule; `implicitDependencies: ["!testing"]` in `project.json`
keeps observability's build from waiting on testing's, so `build` has no task
cycle. Dropping that edge also drops testing's files from this project's
cache keys, so `project.json` adds them back as the `testing-source` named
input, folded into `default` and `typescript-files` and into `type-coverage`'s
inputs. Keep both together: a change to `buildTestingModule` must still
invalidate observability's cached build, typecheck, and tests.

```bash
nx run logging:lint           # ESLint
nx run logging:typecheck      # tsc --noEmit
nx run logging:format         # oxfmt formatting
nx run logging:build          # Compile for production
nx run logging:test           # Vitest
```

`LoggerService` is exercised through `Test.createTestingModule` and
`module.resolve` — `resolve`, not `get`, because the provider is transient.
Level routing is asserted by swapping the private `child` pino logger for a
mock; the `NODE_ENV` branches are covered by re-importing the module under a
mutated environment with `vi.resetModules()`.

- **Never add a workspace dependency here** — every consumer inherits it.
- **Do not widen the public API casually** — `src/index.ts` is a contract for
  every consuming project; each new export is one more thing to keep working.
- **Changes ripple** — a behavior change to log shape affects every
  application and package at once. Prefer additive methods.

- **`LoggerService` resolves to a stale context** — the provider is
  `Scope.TRANSIENT`; use `module.resolve(LoggerService)` in tests, not
  `module.get(LoggerService)`.
- **Logs are unformatted in development** — `pino-pretty` is not resolvable
  from where `pino` was loaded; it is a dependency of this package.
- **Dependency injection failure in a consumer** — confirm `LoggerModule` is
  imported in that project's root module; `@Global()` only applies once the
  module is registered somewhere.

- [src/index.ts](src/index.ts): Public API
- [src/modules/logger/logger.service.ts](src/modules/logger/logger.service.ts): pino-backed logger
- [src/modules/logger/logger.module.ts](src/modules/logger/logger.module.ts): `@Global()` `LoggerModule`
- [project.json](project.json): Nx targets (`build`, `test`, `lint`, `typecheck`, `format`)
