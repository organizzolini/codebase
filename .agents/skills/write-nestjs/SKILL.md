---
name: write-nestjs
description: "NestJS conventions for this codebase: the module, service, constants, and types files, logger context, env validation, and registering a module. Use when adding or changing a NestJS module, service, command, or resolver, or when a dependency fails to inject."
license: MIT
---

# Write NestJS

The conventions every NestJS project here shares: the service and command libraries and CLIs of the IC suite, `compliance`, `integration`, the GraphQL APIs, and the database packages. Project `AGENTS.md` files say only what is specific to their project and link here for the rest.

**Scaffold, then fill in.** Generate the files with [conformetry-generate](../conformetry-generate/SKILL.md) rather than writing them by hand; the generator output is what `conformetry-validate` holds every module to.

```bash
nx g conformetry:nestjs-service-module --name=<domain>   # module, service, unit test
nx g conformetry:nestjs-command-module --name=<domain>   # a nest-commander command beside them
nx g conformetry:nestjs-graphql-module --name=<domain>   # resolver, dataloader, entities, args; see references/graphql.md
nx g conformetry:nestjs-entity-module --name=<entity> --tableName=<entities> --tableComment=<comment>   # a TypeORM entity folder with no service: <entity>.entities.ts
nx g conformetry:nestjs-entity-file --name=<entity> --tableName=<entities> --tableComment=<comment> --module=<domain> --project=<project>   # <entity>.entities.ts in an existing module of a database project
nx g conformetry:typescript-types-file --name=<domain> --module=<domain> --project=<project>       # <domain>.types.ts
nx g conformetry:typescript-constants-file --name=<domain> --module=<domain> --project=<project>   # <domain>.constants.ts
nx g conformetry:typescript-utilities-file --name=<domain> --module=<domain> --project=<project>   # <domain>.utilities.ts and its unit test
```

## A Module's Files

Each domain is a folder `src/modules/<domain>/` holding one file per concern, named `<domain>.<concern>.ts`:

| File                      | Holds                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------- |
| `<domain>.module.ts`      | The `@Module`: providers, imports, exports, and a JSDoc line on what it owns        |
| `<domain>.service.ts`     | The domain logic, the only place it lives                                           |
| `<domain>.constants.ts`   | Regular expressions, enums, Zod schemas, static values: no inline magic values      |
| `<domain>.types.ts`       | Types and interfaces scoped to this module                                          |
| `<domain>.entities.ts`    | TypeORM or GraphQL classes, with the enums and connections they use                 |
| `<domain>.utilities.ts`   | Only functions a module-load caller needs, with a `<domain>.utilities.unit.test.ts` |
| `<domain>.<tier>.test.ts` | Tests beside the service or command; a module or constants file has no unit test    |

The constants, types, entities and utilities files are optional: generate one only when the module needs it. A database project's entities file holds one class, named after the file, under a `// 🧬 Entities` banner. It is documented and declares its table's `name` and `comment`, and a `@Unique("<table>_natural_key", …)` on the columns that say which row is the same in two databases, never the random `id`. Two kinds of file differ, each listed in `configuration/ic-suite/conformetry.config.ts`: an entity whose primary key already is that key goes in `NATURAL_PRIMARY_KEY_FILES`, and an abstract base, a `@ChildEntity()` or a `@ViewEntity()`, which has no table of its own, goes in `EXCLUDED_ENTITY_FILES` and is not checked. A constants file always carries both banners, non-exported constants under `// 🔐 Private Constants` ahead of the exported ones under `// 🔑 Public Constants`, even when one section is empty; a utilities file puts exported functions under `// 🌎 Public Functions` first, then the rest under `// 🔏 Private Functions`.

> ✅ **Best practice:** Put logic in a service method, never a utilities file: injection is cheap, and a service past 512 lines splits into child services under `modules/`. A utilities file stays only for a caller that cannot inject, such as a function run at module load (a decorator argument or a `*.constants.ts` value), and says so in its header. A dependency cycle is broken by a third service, not by keeping the free function.
>
> ✅ **Best practice:** Declare a GraphQL enum as an `as const` object plus a union type of the same name and pass the object to `registerEnumType`; the `no-enum` rule rejects `enum`.
>
> ⚠️ **Warning:** Splitting a service changes every test module that provides it: list each new child service as a provider, or `buildTestingModule` fails with an unresolved dependency.

A class file holds its imports and the class, nothing else at top level: helper types go to `.types.ts`, constants to `.constants.ts`, and a type is imported from where it is declared, never re-exported through the class file. One service per module; when a service grows, split a sub-domain into its own module.

The module provides its service and exports it, so consumers can inject it, and imports `LoggerModule`:

```ts
/** Owns the lexeme lookup. */
@Module({
  controllers: [],
  exports: [LexemeService],
  imports: [LoggerModule],
  providers: [LexemeService],
})
export class LexemeModule {}
```

## A Service's Layout

Section comments keep a large service scannable ([write-comments](../write-comments/SKILL.md) has the emoji list), and every injected dependency is `private readonly`:

```ts
@Injectable()
export class LexemeService {
  // 🏗 Dependency Injection
  constructor(
    private readonly repository: LexemeRepository,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(LexemeService.name);
  }

  // 🔐 Private Fields
  // 🔑 Public Fields
  // 🔏 Private Methods
  // 🌎 Public Methods
}
```

- **`setContext(Class.name)` in every constructor**, never a string literal: it is how a log line says where it came from.
- **`LoggerService` is the last constructor parameter**, after the domain and repository dependencies.
- **Private methods first**, and expose only what callers need.
- **A shared package's service or repository offers its domain's general methods**, named as that domain names them (`findAncestors`, `findPaths`), and each caller shapes the plain result to its own need. A method shaped like one caller's screen or menu belongs in that caller, since the next caller cannot use it.

## Logging

`LoggerService` and `LoggerModule` come from `@codebase/observability`, a pino-backed logger that prints JSON when `NODE_ENV=production` and readable lines otherwise. A project never defines its own: list `"@codebase/observability": "workspace:*"` in its `dependencies`. `LoggerService` is transient, so each class gets its own instance, which is why `setContext` belongs in the constructor. Log with `this.logger.error(message, trace, context)` and `info`, not `console`, except in a script with no container.

**A command that can run for more than a minute reports and saves as it goes.** Log the start with the total, then a line at most every ten seconds with the count, percentage, and minutes elapsed. Commit in batches, so another connection can see it working; write in one transaction only when a reader must never see part of the result, and say so in the project's `AGENTS.md`. Time it against `main` on the same machine, alternating the two, because one machine's timings do not carry to another.

## Environment

Declare every environment variable once, as a Zod schema in the root module's constants file, and read it through `ConfigService`, never `process.env`. Add the variable to the project's `configuration/.env.default` too, or startup validation fails for the next person. A missing variable fails at boot with the schema's message, not at first use. A new command-line project reads none, so its generator leaves the schema and `ConfigModule` out: add both with the first variable.

## Registering a Module

Import the new module in the project's root module, beside `ConfigModule.forRoot(...)` and `LoggerModule`:

```ts
@Module({
  imports: [ConfigModule.forRoot({ ... }), LoggerModule, LexemeModule],
})
export class MainModule {}
```

A command-line project's `<name>.main.ts` only calls `CommandFactory.run`, and a server's only reads its environment and calls `bootstrapApi` from `@codebase/interface/bootstrap`: no logic lives there. A library has neither, and exports its public surface from `src/index.ts` only.

## Nesting a Module

A module used by one other module sits in that module's `modules/`, and one used by several sits under their nearest shared owner. Read the callers from the [callidescope call stacks](../callidescope-measure/SKILL.md) or the imports, not from the subject the names share.

- **Correct placement outranks folder breadth.** Never park a module above its owner to free a slot, and never add a parent that only groups or re-exports. A parent has a service of its own that calls its children.
- **Shrink a full folder in this order**: delete empty scaffolding; turn `*.utilities.ts` into service methods, porting each test case to the service's test; then move a secondary service or dataloader, with its tests, into a child module. Never combine the tests of different units.
- **Ask before splitting a GraphQL module** only to lower its file count: one module with its resolver and service together is preferred.
- **Name the folder for the service it holds**, and never after its parent, because conformetry derives the class names from it.
- **Give a class a name that no package it imports uses.** `codependix` keys modules by class name, so an application's `AddressModule` and a core package's merge into one node, and the graph shows cycles that do not exist. No gate reports it. Search the imported packages for `class <Name>Module` first.
- **Call each method of an interface from one place.** `callidescope` counts such a call once per class that implements it, so a service calling one method of a seven-class interface twice has 14 callees. It shows only when the implementing project is in the trace: run `callidescope-measure` for both projects together.
- **In a published package, a provider exported through a module has that module as its caller.** Split out, it becomes the module's direct child, and the module re-exports it so the public contract holds.

After a move, search for the old path where no typecheck looks: `vi.mock` specifiers, `import.meta.glob` patterns, callidescope entry points, codependix rules, conformetry patterns, `project.json`, Dockerfiles, and `AGENTS.md`. Then boot the real container, since a missing provider passes the unit tests.

## When Injection Fails

| Symptom                                      | Check                                                                                                                |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Nest can't resolve dependencies of X`       | `X` is `@Injectable()`, the provider is in its module's `providers`, and that module is imported where `X` lives     |
| A dependency resolves in the app, not a test | The test gave `buildTestingModule` a `mocks` entry or `providers` for it, per [write-tests](../write-tests/SKILL.md) |
| Env validation fails on startup              | The variable is in the schema and in `configuration/.env.default`                                                    |
| A resolver is never called                   | It is in a module's `providers` and that module reaches the root module                                              |
| `Unrecognized` flag on a command             | The `@Option()` decorators on the command class match the flag names passed                                          |
| A TypeORM entity is not found                | The module that uses it registers it with `TypeOrmModule.forFeature([Entity])`                                       |

## A Project's AGENTS.md

The generator leaves only a title and a `Modules` (or `Commands`) heading, and conformetry holds every instance to those headings. Fill them with what only this project knows:

- what it is for and what it deliberately is not;
- each module or command, in a line, from its code's own JSDoc;
- the environment, ports, and data it depends on, and the gotchas and decisions a reader cannot see from the code.

Leave out whatever a skill already owns: the logger, the module layout, the test kinds. Claude Code loads the nearest `CLAUDE.md` when it works in a folder, and every project's is a symlink to its `AGENTS.md`, so each word here is read whenever someone edits the project.

## References

- [graphql.md](references/graphql.md) — resolvers, dataloaders, and Relay connections
- [write-typescript](../write-typescript/SKILL.md) — strict typing, naming, and error handling every module follows
- [write-tests](../write-tests/SKILL.md) — `buildTestingModule` and `bootModule`
