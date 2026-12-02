# affirmancy-cli

The `nest-commander` application over `@codebase/affirmancy-db` and
`@codebase/affirmancy-core`. It holds only thin commands: the logic belongs in
the `affirmancy-db` and `affirmancy-core` packages, so an API and a web UI can import it later.

## Commands

- `seed` (`src/modules/seed`): loads the grammar and every subject category into
  an empty database. See "Seed command".
- `generate` and `semantics` are added by later commits; see "Adding a command".

## Seed command

- `SeedCommand` opens ONE transaction on the `DataSource` and runs every seeding
  service of `affirmancy-db` through it, in the order `SEED_STEPS`
  (`seed.constants.ts`) lists: subject categories, elements, astrology,
  Kabbalah, cards, body, hand, Christianity, grammar. That is the order
  `affirmancy-db` documents under "Seeding order", and
  `full-seeding.service.integration.test.ts` there runs the same sequence. Steps
  1 to 5 must stay in that order, since each reads rows an earlier step wrote.
- `affirmancy-db` has no aggregate entry point, so the orchestration lives in
  the command and `affirmancy-db` was not changed. Each service has a public
  `seed(entityManager)` and the command resolves it by class through
  `ModuleRef` with `strict: false`, so the command takes three constructor
  parameters whatever the step count.
- It logs `🌱 Seeding <step>` before each step and `✅ Seeded <step>` with the rows
  it added (`count`) and the database's total, then a grand total. The count is
  the growth of the row total across every mapped table, so a step that only
  updates rows reports 0: that makes the second run's `count: 0` on every step
  the evidence that it added nothing.
- A step that throws is logged by name (`💥 Seeding <step> failed`) and its error
  is rethrown, which rolls the whole transaction back: the database is never
  half-seeded. `main`'s `serviceErrorHandler` logs the error and sets
  `process.exitCode = 1`; nest-commander's default handler would exit 0.
- Tests: the unit test records the transaction (begin, steps, commit or
  rollback) and the logs against stub services; the integration test boots the
  real `MainModule` against a Postgres 18 test container migrated by
  `AFFIRMANCY_DATABASE_MIGRATIONS`, runs `seed` through nest-commander's real
  runner, and compares every table (ids and timestamps included) between the
  first and second run. It also breaks `GrammarService` to prove an earlier
  step's rows roll back. The integration test imports `MainModule` only after
  setting the environment, because `ConfigModule.forRoot` validates when the
  module file loads, and passes `abortOnError: false` because Nest otherwise
  aborts the process on a failed start.

## Environment

`environmentSchema` is core's `affirmancyEnvironmentSchema` with the two
OpenRouter variables made optional: the database (`AFFIRMANCY_POSTGRES_*`,
defaults for the local container), `SEARXNG_HOST` (default
`http://localhost:8889`), and `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` when
set. They cannot be required here for two reasons. `ConfigModule.forRoot`
validates when the module file loads, and the workspace's `codependix-bound`
gate loads every module file with no key set, so a required key fails
`guard-code` everywhere; and `seed` calls no model, so it should start without
one. `InferenceService` reads them with `getOrThrow` on the first model call, so
`generate` and `semantics` fail naming the missing variable (they should also
check up front, so the failure comes before any SearxNG work). An empty value
still fails validation, which is why `.env.default` leaves them commented out.

## Adding a command

1. Generate it: `nx g conformetry:nestjs-command-module --name=<command>
--project=affirmancy-cli` (command, module, constants, types, unit test).
2. Give its `@Command` a `description`, and import the modules it needs in its
   own module: `generate` and `semantics` import `DatabaseModule` from
   `@codebase/affirmancy-db` and the graph modules from
   `@codebase/affirmancy-core` (`AffirmationGraphModule`, `ResearchGraphModule`,
   `SemanticGraphModule`), which bring `InferenceModule`, `ResearchModule` and
   `LoggerModule` with them. `MainModule` does not import them itself.
3. Import the module in `MainModule` (`src/affirmancy-cli.module.ts`).
4. Add a configuration under `start` in `project.json`, as `seed` has.

## Generator output corrected by hand

- `project.json` had no `projectType`, `build` or `start`; `package.json` had no
  `name` and the wrong dependency set; the generated `main` file logged only the
  message. All were aligned with `lexico-cli` and `meanderaw-cli`.
- The workspace globs, the root `tsconfig.json` reference and the
  `codebase-structure.json` entry already existed from `affirmancy-db`.
- `CLAUDE.md` is a symlink to this file; the generator does not emit it.
