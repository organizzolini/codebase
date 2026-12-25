---
type: Reference
title: Shared Common Packages
description: Documents the seven shared packages under projects/common/ (persistence, interface, presentation, observability, testing, inference, processes) that application domains depend on. Covers exports, consumption patterns, conventions, and integration summary.
tags: ["architecture", "shared-packages", "persistence", "interface", "presentation", "observability", "testing", "inference", "processes", "nestjs", "graphql", "react", "typescript"]
verified:
  - by: openwiki/0.9.0
    at: 2026-12-25T20:00:29.801Z
sources:
  - id: openwiki-source-89127662ea91ae45c4384236
    resource: repo://projects/affirmancy/affirmancy-cli/package.json
  - id: openwiki-source-97b8ba0093d74795c0f6ca40
    resource: repo://projects/affirmancy/affirmancy-core/package.json
  - id: openwiki-source-462a423b2a33de17f26bd3d6
    resource: repo://projects/affirmancy/affirmancy-db/package.json
  - id: openwiki-source-a9231b3f14bbb51e16884760
    resource: repo://projects/caelundas/caelundas-api/package.json
  - id: openwiki-source-039291aeeab1bbae104c97a2
    resource: repo://projects/caelundas/caelundas-cli/package.json
  - id: openwiki-source-9d54f069f5e71cdb54296d41
    resource: repo://projects/caelundas/caelundas-db/package.json
  - id: openwiki-source-36479a80e22b61585b1d9433
    resource: repo://projects/caelundas/caelundas-web/package.json
  - id: openwiki-source-de7e4afea343b6591b515a1a
    resource: repo://projects/common/inference/README.md
  - id: openwiki-source-5a866c14f012ebcda60ef861
    resource: repo://projects/common/inference/src/index.ts
  - id: openwiki-source-cffe8ea3d9a4c39bbbf89d4a
    resource: repo://projects/common/interface/README.md
  - id: openwiki-source-6228a9f29d999a77afe10ec5
    resource: repo://projects/common/interface/src/index.ts
  - id: openwiki-source-656ec5fd6b299f80e2256a7b
    resource: repo://projects/common/interface/testing/index.ts
  - id: openwiki-source-0a70f8b58dcb1ddda002b774
    resource: repo://projects/common/observability/README.md
  - id: openwiki-source-bd4b5f31d98b6c0775de7f91
    resource: repo://projects/common/observability/src/index.ts
  - id: openwiki-source-0e05ea22dcbd2f661a174c15
    resource: repo://projects/common/observability/src/modules/logger/logger.service.ts
  - id: openwiki-source-bb47f0ae03a5325f0d8fdea7
    resource: repo://projects/common/persistence/README.md
  - id: openwiki-source-c3821f4c6ec468f6b0393856
    resource: repo://projects/common/persistence/src/index.ts
  - id: openwiki-source-c18a7ce09889bd3ec62f1758
    resource: repo://projects/common/presentation/README.md
  - id: openwiki-source-7b85ba904058735d68cb0e02
    resource: repo://projects/common/presentation/src/index.ts
  - id: openwiki-source-4efbc68d4f2334483421d92e
    resource: repo://projects/common/processes/README.md
  - id: openwiki-source-a0ee2da8a3249b9e955f4f73
    resource: repo://projects/common/processes/src/index.ts
  - id: openwiki-source-7d76dc1f51d3cdefccb6bde3
    resource: repo://projects/common/testing/README.md
  - id: openwiki-source-affc5fef12f3dc4e6cf9d982
    resource: repo://projects/lexico/lexico-api/package.json
  - id: openwiki-source-a0800ececfc8abaee3e70bb3
    resource: repo://projects/lexico/lexico-cli/package.json
  - id: openwiki-source-44152c53675df82b77187850
    resource: repo://projects/lexico/lexico-db/package.json
  - id: openwiki-source-d29bde3ec215557ea1958feb
    resource: repo://projects/lexico/lexico-web/package.json
  - id: openwiki-source-fe3ba70f2fede89429666c72
    resource: repo://projects/meanderaw/meanderaw-cli/package.json
  - id: openwiki-source-a8f0b3f2425e1cdb34ab6b6c
    resource: repo://projects/meanderaw/meanderaw-db/package.json
  - id: openwiki-source-d1956b52e88745ef9c2e676f
    resource: repo://projects/meanderaw/meanderaw-web/package.json
generated: { by: "openwiki/0.9.0", at: "2026-12-25T20:00:29.801Z" }
---

# Shared Common Packages

The codebase maintains **seven** shared packages under `projects/common/` that the TypeScript application domains (Lexico, Caelundas, Meanderaw, Affirmancy) depend on. Each package exports a focused set of utilities, types, and modules, and applications consume them via workspace protocol imports (e.g., `@codebase/persistence`). Affirmancy is a TypeScript project (not Python) that also depends on several of them.

---

## Persistence (`@codebase/persistence`)

**Path:** `projects/common/persistence`  
**Purpose:** The single Postgres integration every database-backed project uses. It provides the environment variable schema, TypeORM connection options and NestJS module, base entities, shared columns, a Testcontainers harness, the `migration` Nx target, a `database` CLI for moving tables between Postgres databases, a `postgresql-erd` command for entity relationship diagrams, graph rendering utilities for Mermaid flowcharts, analytical ingest (DuckLake), and query SQL compilation.

### Primary Exports (PostgreSQL)

| Export | Purpose |
|--------|---------|
| `postgresEnvironmentSchema` | Zod fragment for a project's six `<PROJECT>_POSTGRES_*` variables with defaults |
| `postgresConnection` / `postgresDataSourceOptions` | Connection object and TypeORM options (snake case, schema as search path, `synchronize: false`, `migrationsRun: false`) |
| `PostgresqlModule.forRoot` / `PostgresqlModule` | NestJS module wiring TypeORM through `ConfigService` (also exported as `DatabaseModule`); optionally accepts `migrations` to apply pending ones at start under an advisory lock |
| `createDataSource` | `DataSource` a project's CLI entry exports, with migrations attached |
| `PostgresqlIdentifiableEntity` / `PostgresqlCreatableEntity` / `PostgresqlUpdatableEntity` / `PostgresqlDeletableEntity` | Base entities: uuidv7 id, created/updated/deleted timestamps, soft delete |
| `Nameable`, `Sluggable`, `Emotable`, `Describable`, `Sortable`, `Symbolizable` | Shared-column mixins adding guarded columns to abstract entities |
| `startPostgresContainer` | Testcontainers Postgres 18 container laid out like local Docker (DuckLake included) |
| `startDatabaseTestingModule` | Nest testing module connected to a migrated container |
| `PostgresqlErdModule` / `PostgresqlErdService` | Entity relationship diagram generation (Mermaid ER, JSON) |
| `Graph`, `DirectedAcyclicGraph`, `GraphEdges`, `RenderMermaidModule`, `GraphRepository` / `GraphRepositoryModule` | Graph rendering utilities and graph-walking repository |
| `PostgresqlService` / `PostgresqlService` | Database service (also exported as `DatabaseService`) |
| `installAnalyticalIngest`, `uninstallAnalyticalIngest`, `queryAnalytical`, `readAnalyticalSnapshot` | DuckLake analytical table maintenance and querying |
| `compileFilter`, `compileLevel`, `compilePage`, `QuerySqlBinder`, `QuerySqlModule` | Query SQL compilation over a project's attribute map |

### Database / Schema / Role Naming Convention (PostgreSQL)

The package enforces a consistent naming scheme so a migration generated locally applies anywhere unchanged:

| Context | Database | Schema | Role |
|---------|----------|--------|------|
| Local Docker | `<project>_development` | `<project>` | `<project>_username` / `<project>_password` |
| Testcontainers | `<project>_testing` | `<project>` | same as local |

The schema carries no environment suffix; only the database name changes.

### How Applications Consume It (PostgreSQL)

1. **Spread the environment fragment** into the application's Zod schema:
   ```ts
   import { postgresEnvironmentSchema } from "@codebase/persistence";

   export const environmentSchema = z.object({
     ...postgresEnvironmentSchema({ project: "lexico" }),
   });
   ```
   This yields variables like `LEXICO_POSTGRES_HOST`, `LEXICO_POSTGRES_DATABASE`, etc., prefixed so the root `POSTGRES_*` admin credentials never reach the application.

2. **Create a database module** at `src/modules/<project>-database/` that imports `PostgresqlModule.forRoot`:
   ```ts
   @Module({
     exports: [PostgresqlModule],
     imports: [
       PostgresqlModule.forRoot({
         entities: [Meander],
         project: "meanderaw",
       }),
     ],
   })
   export class MeanderawDatabaseModule {}
   ```

3. **Export a CLI `DataSource`** beside the module (at `data-source.constants.ts`) with migrations:
   ```ts
   export const meanderawDataSource = createDataSource({
     entities: [Meander],
     migrations: ["src/modules/database/migrations/*.ts"],
     project: "meanderaw",
   });
   ```

### Critical Conventions

- **No automatic synchronization.** `synchronize` and `migrationsRun` are both `false` in the provided options. However, `PostgresqlModule.forRoot` optionally accepts `migrations`; when given, it applies pending migrations at start under an advisory lock. Migrations otherwise run as a separate step via the `migration` Nx target.
- **Every pooled connection pins `search_path` to the project's schema alone** (no `public` fallback). Unqualified SQL lands in the project's schema or fails.
- **Project names must be lowercase letters, digits, and underscores, starting with a letter** so they can prefix variables and name databases unquoted.
- **Test helpers live under `testing/`** (not `src/`), so dependency-cruiser's `no-test-imports-in-app` rule allows only tests and testing harnesses to import them.

### Migration Target

The `migration` target is defined once in root `nx.json` defaults. A database project opts in with:
```jsonc
"migration": { "options": { "module": "src/modules/database" } }
```
Paths derived from `module`:
- `<module>/data-source.constants.ts` — the `createDataSource(...)` export
- `<module>/migrations/` — generated migrations and extracted `.sql`

Commands: `migration:generate`, `migration:run`, `migration:revert`, `migration:show`, `migration:extract-sql-latest`, `migration:extract-sql-all`. The two extract targets run the `synchronization` command `extract-typeorm-migration-sql`, and `migration:generate` ends by running `lint-code:write`.

### Database CLI

The `database` command copies selected tables between two Postgres databases via `pg_dump`/`pg_restore`. Each command names its database by URI (no `<PROJECT>_POSTGRES_*` variables needed). Requires PostgreSQL 18 client tools (`scripts/local/software/persistence.sh` installs them).

### Base Entities

Each table's entity extends the narrowest base it needs, so a table without soft deletion carries no `deletedAt`:

| Base | Adds |
|------|------|
| `PostgresqlIdentifiableEntity` | `id` — a `uuid` the database assigns with Postgres 18's `uuidv7()` |
| `PostgresqlCreatableEntity` | `createdAt` (`timestamptz`) and nullable `createdBy` (`uuid`) |
| `PostgresqlUpdatableEntity` | `updatedAt` (`timestamptz`) and nullable `updatedBy` (`uuid`) |
| `PostgresqlDeletableEntity` | `deletedAt` (`timestamptz`, soft delete) and nullable `deletedBy` |

They are plain TypeORM, with no GraphQL; a project that exposes them over GraphQL adds its `@Field` decorators in a thin layer of its own. Nothing fills the `*By` columns but the application, so a command-line writer with no user identity leaves them empty. No entity names a schema: it comes from `<PROJECT>_POSTGRES_SCHEMA`.

### Integration Tests

`@codebase/persistence/testing` starts a throwaway `persistence-postgres:local`, laid out the way the local container is: a `<project>_username` role owning a `<project>_testing` database with a `<project>` schema in it. It then builds the schema by running the project's real migrations, so every integration suite exercises them too.

```ts
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

const database = await startDatabaseTestingModule({
  entities: [Meander],
  imports: [DrawingModule],
  migrations: [InitialMigration1767225600000],
  project: "meanderaw",
  providers: [DrawCommand],
  validate: (config) => environmentSchema.parse(config),
});

const meanders = database.repository(Meander);
const command = database.module.get(DrawCommand);
// … database.dataSource, database.container

await database.close();
```

`startPostgresContainer` alone suits a suite that needs no Nest module. Docker must be running.

---

## Interface (`@codebase/interface`)

**Path:** `projects/common/interface`  
**Purpose:** Shared GraphQL package for the workspace's APIs and their clients. It has two independent modules behind separate entry points so a client never imports the NestJS decorators a server needs. It also holds shared query input/output types validated with Zod, and a GraphQL schema-writing command line.

### GraphQL Server (`@codebase/interface`)

For an API built on `@nestjs/graphql`:

| Export | Purpose |
|--------|---------|
| `PageInfo` | Relay page info object type |
| `Paginated`, `createEdgeType`, `Numbered` | Mixins that build a node's Relay connection, edge, and numbered page object types |
| `PageInfo`, `NumberedPageInfo`, `NumberedPageInput` | Page info object types and abstract page input |
| `GraphqlServerModule`, `GraphqlServerService` | Injectable service: connections, cursors, and relation mapping |
| `createConnection`, `createEdge`, `mapConnection` | Build and map Relay connections |
| `toCursor`, `fromCursor`, `fromCursorSafe`, `encodeOffsetCursor`, `decodeOffsetCursor` | Opaque and offset cursors |
| `mapRelation`, `mapRelations`, `mapRelationConnection`, `mapNullable*` | Map an entity's relations, keeping `null` and unjoined relations |
| `expandRoots` | Replaces a root in grouping/sorting levels with its attributes |
| `Connection`, `Edge`, `NumberedPage`, `GraphQLFields`, `GraphQLObjectOf`, `MappedFields`, `RelationKey`, `ClassConstructor`, `DeletableEntityFields`, `DeletableFields`, `GraphQLObjectViolations`, `Related` | Types, including the entity-to-GraphQL-object contract |

### Query Inputs / Outputs

Also exported from `@codebase/interface`:

| Export | Purpose |
|--------|---------|
| `QueryInput`, `FilteringInput`, `GroupingInput`, `SortingInput`, `SelectingInput`, `PaginationInput`, `ViewingInput` | Zod-validated query input shape with configurable caps |
| `queryInputSchema(limits)` | Builds a query input schema once per application with configurable caps |
| `ConditionOperator`, `SortOrder`, `FilterConditionInput`, `FilterNodeInput` | Query input types |
| `Heading`, `HeadingMetric`, `LevelPage`, `LevelPageInfo`, `CatalogAttribute`, `CatalogLimits`, `QueryStrip` | Query output object types |
| `Attributes` | Answers everything a query can name in one read (from `@codebase/interface/attributes`) |

### GraphQL Client (`@codebase/interface/client`)

For a web client of such an API:

| Export | Purpose |
|--------|---------|
| `createGraphqlCodegenConfig` | GraphQL Code Generator configuration every client shares. A client's `codegen.ts` passes only the schema its API emits and gets typed operations and Zod validators. Pass `validators: false` to skip validators. |

### Testing (`@codebase/interface/testing`)

| Context | Exports |
|---------|---------|
| Client | `graphqlMockServer`, `graphqlTestServer`, `startGraphqlMockServer`, `resetGraphqlMockServer`, `stopGraphqlMockServer`, `serveGraphqlApi`, `settleGraphqlMockServer` — MSW server tests answer GraphQL requests with typed handlers |
| Server | `paginateArray`, `paginationMatrix`, `expectedPage`, `summarize` — oracle a SQL-backed page is checked against. Types: `MatrixOptions`, `PageRequest`, `PageSummary` |

### How Applications Consume It

- **Server:** Import from `@codebase/interface` and apply decorators to entity fields in a thin layer.
- **Client:** Import `createGraphqlCodegenConfig` from `@codebase/interface/client` in the project's `codegen.ts`, passing the schema URL.
- **Tests:** Import testing helpers from `@codebase/interface/testing`.

### Server/Client Split

The package's `src/index.ts` re-exports only server-side symbols (plus query-inputs/query-outputs). The client entry point is imported explicitly as `@codebase/interface/client`. This ensures a browser bundle never pulls in `@nestjs/graphql` decorators or TypeORM metadata.

### GraphQL Schema Command

Not exported from the package: each API's `schema` target runs `src/interface.main.ts` by path, like the `erd` target runs `persistence.main.ts`:
```bash
nx run <api>:graphql-schema                      # Fail when src/schema.gql is stale
nx run <api>:graphql-schema:write                # Write src/schema.gql
```

---

## Presentation (`@codebase/presentation`)

**Path:** `projects/common/presentation`  
**Purpose:** Shared React component library built on **shadcn/ui** (New York style) and **Base UI primitives**, styled with Tailwind CSS. Provides 50+ accessible, themeable, tree-shakeable components plus query-oriented components for the API clients.

### Primary Exports (from `src/index.ts`)

**Layout & Structure:**
- `Accordion`, `Card`, `Separator`, `Tabs`, `Sidebar`, `Resizable`, `AspectRatio`, `ScrollArea`, `Collapsible`

**Form Controls:**
- `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `Label`, `InputGroup`, `InputOTP`, `Field`, `Calendar`

**Buttons & Navigation:**
- `Button`, `ButtonGroup`, `NavigationMenu`, `Breadcrumb`, `DropdownMenu`, `Command`, `ContextMenu`, `Menubar`, `Pagination`

**Feedback & Status:**
- `Badge`, `Spinner`, `Skeleton`, `Progress`, `Alert`, `Toast` (via Sonner), `AlertDialog`, `HoverCard`, `Tooltip`, `Popover`, `Drawer`, `Sheet`, `Dialog`, `Empty`, `Avatar`, `Carousel`, `Chart`, `Table`, `Toggle`, `ToggleGroup`

**ReUI Components (Advanced):**
- `Cascader`, `CascaderEmpty`, `CascaderList`, `CascaderPanel`, `CascaderStatus`, `CascaderFooter`, `CascaderBreadcrumb`, `CascaderInput`, `CascaderNav`, `CascaderVirtualItems`, `CascaderColumns`, `useCascaderState`
- `EventCalendar`, `EventCalendarContent`
- `Filters`
- `Gantt`, `GanttColumn`, `GanttProps`, `GanttRenderEventProps`, `useGanttNavigation`, `GanttView`
- `ColorPicker`, `ColorPickerContent`, `ColorPickerTrigger`, `ColorPickerProps`
- `Badge` (as `PillBadge`), `Marker`, `Sortable`

**Query Components:**
- `QueryBar`, `QueryClient`, `QueryLink`, `QueryResults`, `QueryStrip`, `QueryMenuTree`, `QueryPager` and related hooks/utilities

**Hooks:**
- `useMediaQuery`, `useMobile` / `useBreakpoint`, `useCopyToClipboard`, `useFileUpload`, `useScrollPosition`, `useSliderInput`, `useIsMobile`, `useCascaderState`, `useOpenPaths`, `useAttributeOptions`, `useQueryRead`, `useResults`

**Utilities:**
- `cn` (classname merge helper from `lib/utils`)

### How Applications Consume It

```tsx
// In a consuming application (e.g., lexico-web)
import { Button, Card, Input } from "@codebase/presentation";
import "@codebase/presentation/styles/globals.css"; // Import once in root layout
```

Add the global CSS import to the root layout (e.g., `src/routes/__root.tsx` in a TanStack Start app).

### Adding Components

1. **From shadcn registry:**
   ```bash
   cd projects/common/presentation
   pnpx shadcn@latest add <component-name>  # e.g., dropdown-menu, command, sonner
   ```
2. **Export in `src/index.ts`:** `export * from "./components/ui/dropdown-menu";`
3. **Custom project-specific components** go in `src/components/` (not `ui/`), composed from the UI primitives.

**Never modify files in `src/components/ui/` directly** — they are managed by shadcn CLI and overwritten on updates.

### Theming

- **CSS variables** in `src/styles/globals.css` define light/dark palettes (`--background`, `--foreground`, `--primary`, etc.)
- **Dark mode** via `data-theme` attribute on `<html>` or `next-themes` `ThemeProvider`
- **Tailwind config** extends shared config with component-specific content paths

### Conventions

- **WCAG 2.1 AA compliant** — keyboard navigation, focus management, ARIA attributes, color contrast
- **Base UI primitives** handle complex accessibility (focus trapping, roving focus, screen reader announcements)
- **Bundle size ratchet:** 512 KB gzipped limit (warning at 384 KB) via `codometer`; React and Base UI are bundled, not externalized

---

## Observability (`@codebase/observability`)

**Path:** `projects/common/observability`  
**Purpose:** The single `LoggerService` every NestJS project in the codebase injects. Eliminates duplication of identical `src/modules/logger` directories across projects. Observability is the only common package IC-Suite toolchains depend on.

### Primary Exports

| Export | Responsibility |
|--------|----------------|
| `LoggerService` | Transient-scoped, `pino`-backed logger implementing Nest's `LoggerService` |
| `LoggerModule` | `@Global()` module providing and exporting `LoggerService` |

Also exports types: `LogData`, `LoggerServiceContract`, `ParsedLogMessage`

### How Applications Consume It

1. **Import `LoggerModule` once in the root module:**
   ```ts
   import { LoggerModule } from "@codebase/observability";

   @Module({
     imports: [LoggerModule],
   })
   export class MainModule {}
   ```
   Because it's `@Global()`, feature modules inject `LoggerService` without importing anything.

2. **Set context in each injecting class:**
   ```ts
   import { LoggerService } from "@codebase/observability";

   @Injectable()
   export class MyService {
     constructor(private readonly logger: LoggerService) {
       this.logger.setContext(MyService.name);
     }
   }
   ```
   `LoggerService` is `Scope.TRANSIENT` — each injecting class gets its own instance. Always call `setContext` in the constructor so every line is tagged with the originating class.

### Output Modes

| `NODE_ENV` | Output |
|------------|--------|
| `production` | Structured JSON on stdout |
| anything else | Human-readable, colorized `pino-pretty` single lines |

`LOG_LEVEL` sets the pino level (defaults to `info`). `pino-pretty` is a string transport target (real dependency) so it resolves wherever `pino` does.

### Conventional Message Validation

In non-production contexts, `LoggerService` enforces a message convention: each log message must start with an emoji naming its subject, followed by a present-progressive or past-tense verb. Contexts listed in `UNVALIDATED_LOG_CONTEXTS` are exempt. This is a development-time guard; production logs never throw for malformed messages.

### File Logging

Output goes to stdout/stderr only. There are no `buildErrorLogEntry` or `createTimestampedOutputLogFilePath` methods on `LoggerService`; file-based logging is not part of this package.

---

## Testing (`@codebase/testing`)

**Path:** `projects/common/testing`  
**Purpose:** The shared test code every project's tests import, held once as subpath exports instead of copied into each project: temporary directories, output and exit-code capture, environment overrides, the fixed clock, fixtures, mocks, and NestJS/React testing helpers.

| Entry | Holds | Depends on |
|-------|-------|------------|
| `@codebase/testing` | Temporary directories, output and exit-code capture, environment overrides, the fixed clock, fixtures, mocks | nothing in the workspace |
| `@codebase/testing/setup` | The shared Vitest setup file the base config lists | nothing in the workspace |
| `@codebase/testing/end-to-end` | Tarball sandbox and Verdaccio plugin runners that test packed packages as a consumer installs them | `@codebase/processes`, Verdaccio |
| `@codebase/testing/file-system` | The `mockFileSystem` factory helper, kept free of `node:fs` imports | nothing in the workspace |
| `@codebase/testing/nestjs` | The testing-module builder, module-wiring assertions, and the Nx workspace tree | `@codebase/observability` |
| `@codebase/testing/react` | The route-render helper and the `matchMedia` stand-in | TanStack Router |
| `@codebase/testing/react/setup` | The shared jsdom setup: `matchMedia` and `ResizeObserver` stand-ins, cleanup | Testing Library |
| `@codebase/testing/test-server` | `registerTestServer`, for a mock server the React setup runs | nothing in the workspace |

Most TypeScript projects list it as a development dependency. Its `nestjs` entry depends on `@codebase/observability`, and `@codebase/observability/testing` imports `@codebase/testing/nestjs` back, forming a workspace dependency cycle that pnpm warns about. The module-boundary rule allows this one cycle, and observability's `implicitDependencies: ["!testing"]` keeps it out of the task graph: this package's build waits on observability's, never the reverse.

---

## Inference (`@codebase/inference`)

**Path:** `projects/common/inference`  
**Purpose:** OpenRouter-backed inference service for chat completions and embeddings, with rate limiting, retries, timeouts, and LangGraph-based checkpointer/thread/graph-run machinery.

### Primary Exports

| Export | Purpose |
|--------|---------|
| `InferenceModule`, `InferenceService` | OpenRouter chat completion service |
| `inferenceEnvironmentSchema`, `InferenceMissError`, `INFERENCE_TIER_TEMPERATURES` | Environment schema and inference constants |
| `CheckpointerModule`, `CheckpointerService` | LangGraph Postgres saver for graph thread checkpoints |
| `ThreadModule`, `ThreadService` | Reads threads back from the checkpointer |
| `GraphRunsModule`, `GraphRunsService` | Makes a long command a resumable LangGraph thread |
| `DailyQuotaExhaustedError`, `ThreadNotFoundError` | Error types |

### Key Behaviors

- **Retry/timeout:** The model is built with `maxRetries: 0`; each attempt is aborted after `INFERENCE_TIMEOUT_MILLISECONDS` (two minutes), and the resulting `TimeoutError` is retried like any other transient failure.
- **Reasoning:** `OPENROUTER_REASONING_TOKENS` caps reasoning at that many tokens; `0` turns reasoning off.
- **Embeddings:** Texts go in batches of 500; a 5xx halves a batch, and rate limits/network failures retry with jittered backoff (ten attempts, up to a minute apart). A token bucket (20 requests/minute, 1,000/day) sits in front of every embedding and chat request. `embedOnce` is for callers that cannot wait (single request, never retried, with `signal`).
- **Checkpointer/threads:** `CheckpointerModule.forRoot({ project })` gives a LangGraph Postgres saver; `ThreadModule.forRoot({ project })` provides `ThreadService`. Thread statuses: `completed`, `failed`, `incomplete`.
- **Graph runs:** `GraphRunsModule` provides `GraphRunsService` with `batchLoop`, `run`, `runFile`, and `recordOnce`. The run key is a hash of the arguments with sorted keys (`stableHash`).

---

## Processes (`@codebase/processes`)

**Path:** `projects/common/processes`  
**Purpose:** Runs child processes for every project: no shell, never throws, and every outcome comes back as a result.

### Primary Exports

| Export | Purpose |
|--------|---------|
| `ProcessesModule` | Root module |
| `ExecutionModule`, `ExecutionService` | `execute`, `executeAsync`, `executeOrThrow` — return `{ status, stdout, stderr, timedOut, failure? }` |
| `GitModule`, `GitService` | Git operations |
| `GithubModule`, `GithubService` | GitHub API operations |
| `HelmModule`, `HelmService` | Helm operations |
| `LocatorModule`, `LocatorService` | Locator operations |
| `NxModule`, `NxService` | Nx operations |
| `SupervisorModule`, `SupervisorService` | Supervisor operations |
| `Command`, `ExecutionFailure`, `ExecutionOptions`, `ExecutionOutput`, `ExecutionResult` | Types |

### Key Behaviors

- A command that never started or died to a signal reports status 1 with `failure`.
- `executeOrThrow` throws `❌ <command> exited <status>: <stderr>` unless the command exits 0.
- Options: `cwd`, `env` (extends or replaces this process's environment), `input`, `timeout`, `maxBuffer` (64 MiB default), and `output` of `capture`, `inherit`, `tee` (capture and relay), or `{ file }.

---

## Integration Summary

```mermaid
graph LR
  subgraph "Application Domains"
    Lexico[Lexico API / Web / CLI / DB]
    Caelundas[Caelundas API / Web / CLI / DB]
    Meanderaw[Meanderaw CLI / Web / Core / DB]
    Affirmancy[Affirmancy Core / CLI / DB]
  end

  subgraph "Common Packages"
    Persistence[🐘 persistence]
    Interface[✉️ interface]
    Presentation[🎨 presentation]
    Observability[👀 observability]
    Testing[🧪 testing]
    Inference[🧠 inference]
    Processes[⚙️ processes]
  end

  Lexico --> Persistence
  Lexico --> Interface
  Lexico --> Presentation
  Lexico --> Observability

  Caelundas --> Persistence
  Caelundas --> Interface
  Caelundas --> Presentation
  Caelundas --> Observability

  Meanderaw --> Persistence
  Meanderaw --> Presentation
  Meanderaw --> Observability

  Affirmancy --> Persistence
  Affirmancy --> Observability
  Affirmancy --> Inference

  Persistence --> Observability
  Testing --> Observability
  Testing --> Processes
```

Which project in each domain depends on which package (from each `package.json`):

- **Persistence:** `lexico-api`, `lexico-cli`, `lexico-db`, `caelundas-api`, `caelundas-cli`, `caelundas-db`, `meanderaw-cli`, `meanderaw-db`, `affirmancy-core`, `affirmancy-cli`, `affirmancy-db`
- **Interface:** `lexico-api`, `lexico-web`, `caelundas-web`, `meanderaw-web` (dev dependency)
- **Presentation:** `lexico-web`, `caelundas-web`, `meanderaw-web`
- **Observability:** `lexico-api`, `lexico-cli`, `caelundas-api`, `caelundas-cli`, `meanderaw-cli`, `affirmancy-core`, `affirmancy-cli`, and `persistence` itself
- **Interface:** `lexico-web`, `meanderaw-web` (dev dependency)
- **Testing:** all `lexico-*`, `caelundas-*`, `meanderaw-*`, `affirmancy-*` projects, and the `interface`, `observability`, `persistence`, and `processes` packages
- **Inference:** `lexico-api`, `lexico-cli`, `affirmancy-core`, `affirmancy-cli` (dev)
- **Processes:** `testing` (end-to-end entry)

</parameter=file>
