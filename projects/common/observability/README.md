# 🪵 Logger

The shared NestJS logging package.

## Purpose

The one `LoggerService` every NestJS project in the codebase injects. Before
this package, seventeen projects each carried an identical copy of the same
`src/modules/logger` directory, so a fix to log formatting had to be applied
seventeen times.

It exports two things:

| Export          | Responsibility                                                             |
| --------------- | -------------------------------------------------------------------------- |
| `LoggerService` | Transient-scoped, `pino`-backed logger implementing Nest's `LoggerService` |
| `LoggerModule`  | `@Global()` module providing and exporting `LoggerService`                 |

## Usage

Import `LoggerModule` once in the root module. It is `@Global()`, so feature
modules inject `LoggerService` without importing anything themselves:

```ts
import { LoggerModule } from "@codebase/observability";

@Module({
  imports: [LoggerModule],
})
export class MainModule {}
```

`LoggerService` is `Scope.TRANSIENT` — each injecting class gets its own
instance. Always call `setContext` in the constructor so every line is tagged
with the originating class:

```ts
import { LoggerService } from "@codebase/observability";

@Injectable()
export class MyService {
  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(MyService.name);
  }
}
```

## Output modes

| `NODE_ENV`    | Output                                               |
| ------------- | ---------------------------------------------------- |
| `production`  | Structured JSON on stdout                            |
| anything else | Human-readable, colorized `pino-pretty` single lines |

`LOG_LEVEL` sets the pino level in both modes and defaults to `info`.

`LoggerService.logToStandardError()` sends every later line to standard error
instead, for a command whose standard output is its result. One call covers the
whole process, however many built packages carry their own copy of the class.
A call after the first logger was built for standard output only warns.

A command line's main file gives `CommandFactory.run` what
`createCommandFactoryOptions` builds: a buffered logger, and a handler that fails
the process on a thrown command error, which nest-commander alone would exit 0
on. `logsToStandardError` sends its logs to standard error, and `logsRefusals`
also logs a command line that commander refuses.

Because `pino-pretty` is named as a string transport target rather than
imported, no static analysis can see the reference. It is a real dependency of
this package so it resolves wherever `pino` does.

## Development

```bash
nx run logging:vitest
```

## License

MIT — see [LICENSE](../../LICENSE).
