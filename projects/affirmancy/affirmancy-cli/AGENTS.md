# affirmancy-cli

The `nest-commander` application over `@codebase/affirmancy-db` and
`@codebase/affirmancy-core`. It holds only thin commands: the logic belongs in
the `affirmancy-db` and `affirmancy-core` packages, so an API and a web UI can import it later.

## Commands

- `seed` (`src/modules/seed`): loads the grammar and every subject table into
  an empty database. See "Seed command".
- `generate-affirmations` (`src/modules/generate-affirmations`): researches the chosen subjects and writes
  their affirmations, one new thread each. See "Generate affirmations command".
- `threads` (`src/modules/thread/modules/threads`) and `thread` (`src/modules/thread`):
  list and read earlier threads from the LangGraph checkpoints. See "Thread commands".

## Seed command

- `SeedCommand` opens ONE transaction on the `DataSource` and runs every seeding
  service of `affirmancy-db` through it, in the order `SEED_STEPS`
  (`seed.constants.ts`) lists: Kabbalah worlds, elements, astrology, Solfeggio,
  chakras, Sefirot and Hebrew letters, runes, cards, body, hand, Christianity,
  music (pitches and the Guidonian hand), grammar. That is the order
  `affirmancy-db` documents under "Seeding order", and
  `testing/database-seeding.integration.test.ts` there runs the same sequence. Steps
  1 to 6 and 8 must stay in that order, since each reads rows an earlier step wrote.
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
  real `AffirmancyCliModule` against a Postgres 18 test container migrated by
  `AFFIRMANCY_DATABASE_MIGRATIONS`, runs `seed` through nest-commander's real
  runner, and compares every table (ids and timestamps included) between the
  first and second run. It also breaks `GrammarService` to prove an earlier
  step's rows roll back. The integration test imports `AffirmancyCliModule` only after
  setting the environment, because `ConfigModule.forRoot` validates when the
  module file loads, and passes `abortOnError: false` because Nest otherwise
  aborts the process on a failed start.

## Generate affirmations command

- `GenerateAffirmationsCommand` selects subjects, checks its settings, then calls
  `AffirmationGraphService.run(subjectId, { grammarIds? })` for each subject in
  turn. The graph owns the work: it starts a LangGraph thread, saves every step as
  checkpoints, and stores the passing affirmations; the command adds no graph logic. The
  thread id is what the user sees and passes to `thread`.
- **Order, so nothing is created for nothing:** select the subjects (database only: no
  flag, unknown or ambiguous slug fail here), check `OPENROUTER_API_KEY` and
  `OPENROUTER_MODEL`, check SearxNG once, then run. The OpenRouter variables are optional
  in this CLI's schema (see Environment), so the check is `PreflightService`, not
  validation.
- **Failure ruling:** a subject that fails (the graph rethrows a core `ThreadFailedError`
  carrying the thread id, and the failed step is already saved in the checkpoints) is logged
  with its `threadId`, the remaining subjects still run, and the command throws
  `GenerationFailedError` once at the end, naming each failed subject and `(see: thread
<thread id>)` (`describeFailedSubject` in `generate-affirmations.utilities.ts` reads the id; an error from
  before the thread started, such as a missing subject, has none); `main`'s
  `serviceErrorHandler` turns it into exit code 1. Stopping at the first failure
  would waste a long batch over one bad page, and a bad subject says nothing about the
  next. A mid-batch SearxNG outage therefore fails every later subject quickly; the
  upfront check only covers the start. A grammar that exhausts its attempts is not a
  failure: the outcome says so and the thread succeeds.
- Output goes through the logger (`✅ Generated <type name> / <subject> (<type>/<slug>):
thread <thread id>, N affirmations kept[, M grammars exhausted][, R rewritten for distinctness][, K known repeat(s)], T tokens (I input, O output)`), then one `🔁 Stayed as written: "<text>" / "<text>"` row per known repeat group,
  with the numbers also as structured fields. The logger requires a message to begin
  with a verb, after the emoji, which is why failures read `Failed <subject>: ...`.

### Shared input

- `InputModule` / `InputService` resolves what every command was asked to do. The order is
  the command line, then the environment variable, then the default. A variable is
  `AFFIRMANCY_<FLAG>`, the long flag name in upper snake case (`--limit` is `AFFIRMANCY_LIMIT`;
  `variableName(flag)` builds it, `INPUT_VARIABLE_PREFIX` and `COMMAND_FLAGS` in
  `affirmancy-cli.constants.ts` hold the prefix and each command's flags). A list variable is
  comma separated, a switch takes `1`, `true`, `0` or `false`, and an empty variable counts as
  unset. Because two commands each have a `--subject`, `AFFIRMANCY_SUBJECT` serves both.
- Every `@Option` method hands the flag's text straight on; the service checks it, so a wrong
  value fails with `InputError` naming both the flag and the variable (`--limit
  (or AFFIRMANCY_LIMIT) must be a whole number of at least 1, not "0"`), whichever of the two
  supplied it. The generic readers are `list`, `text`, `choice`, `wholeNumber` and `switchOn`;
  `generateAffirmationsInput`, `threadInput` and `threadsInput` apply them to one command's flags.
- `selectSubjects({ typeNames, subjectSlugs })` turns the type and subject input into
  `SelectedSubject` values (`subjectId`, `subjectType`, `name`, `slug`): types first in the
  order given, each by `rank`, then the named subjects, deduplicated by type and id. The known
  types are `SUBJECT_TYPES`, derived in `affirmancy-db` from the concrete entities that extend
  the abstract `Subject`. It fails with `InputError` for no input, an unknown type (listing the
  known types), a type with no subjects (it would do nothing and exit 0), an unknown subject, a
  malformed selector (more than one slash, or an empty part), or a slug shared by several types
  (listing `type/slug` choices). A subject slug is unique only per type table, hence the
  `<type>/<subject>` form.
- `collectValues(value, previous)` is the parser for a repeatable, comma-separated flag; each
  list `@Option` method returns it.
- `PreflightModule` / `PreflightService`: `requireInferenceSettings()` and
  `requireSearxng()`. `generate-affirmations`, the command that calls a model, uses them.

## Thread commands

- `ThreadsCommand` and `ThreadCommand` call core's `ThreadsService.renderThreads` and `renderThread`; each
  module imports `ThreadsModule`, `InputModule` and `LoggerModule`, so they need Postgres and nothing else
  (no OpenRouter, no SearxNG, no preflight).
- Their result is data, so it goes to standard output with `process.stdout.write`, not the logger,
  whose messages must begin with an emoji and a verb and carry a prefix. The logger is injected for
  the project's command shape and writes only debug lines.
- `threads` options: `--kind` (one of core's `THREAD_KINDS`, or `AFFIRMANCY_KIND`), `--subject <slug>`
  (`AFFIRMANCY_SUBJECT`), `--limit` (a whole number of at least 1, default 20, `AFFIRMANCY_LIMIT`). A
  bad value throws `InputError`. The aligned table is core's `ThreadsService.renderThreads`.
- `thread <thread id>` rejects an id that is not a UUID with `InvalidThreadIdError` before any query;
  an unknown id is inference's `ThreadNotFoundError`, naming the id. `--messages`
  (`AFFIRMANCY_MESSAGES`) sets `includeMessages`. `--format json|markdown` (`AFFIRMANCY_FORMAT`, default
  markdown; anything else throws `InputError`) picks the text. The command only calls `ThreadsService.renderThread`: the formatting lives in core
  (`formatThreadView`), which leaves out each section that has nothing.
- Tests: unit tests per command and per service, plus integration tests against a Postgres
  container. `testing/run-command.ts` runs a command through the real runner and captures standard
  output; the `generate-affirmations` integration test uses it to check `threads` and `thread`
  after a command. The OpenRouter-key test makes `ConfigService.get` return nothing for the key, because
  the application caches what it read from `configuration/.env` when its module loads.

## Environment

`environmentSchema` is core's `affirmancyEnvironmentSchema` with the two
OpenRouter variables made optional: the database (`AFFIRMANCY_POSTGRES_*`,
defaults for the local container), `SEARXNG_HOST` (default
`http://localhost:8889`), and `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` when
set. They cannot be required here for two reasons. `ConfigModule.forRoot`
validates when the module file loads, and the workspace's `codependix-measure`
gate loads every module file with no key set, so a required key fails
`guard-code` everywhere; and `seed` calls no model, so it should start without
one. `InferenceService` reads them with `getOrThrow` on the first model call, so
`generate-affirmations` fails naming the missing variable (it also checks up front,
so the failure comes before any SearxNG work). An empty value
still fails validation, which is why `.env.default` leaves them commented out.

## Adding a command

1. Generate it: `nx g conformetry:nestjs-command-module --name=<command>
--project=affirmancy-cli` (command, module, constants, types, unit test).
2. Give its `@Command` a `description`, and import the modules it needs in its
   own module: `generate-affirmations` imports `DatabaseModule` from
   `@codebase/affirmancy-db` and the graph modules from
   `@codebase/affirmancy-core` (`AffirmationGraphModule`, `ResearchGraphModule`), which bring `InferenceModule`, `ResearchModule` and
   `LoggerModule` with them. `AffirmancyCliModule` does not import them itself.
3. Import the module in `AffirmancyCliModule` (`src/affirmancy-cli.module.ts`).
4. Add a configuration under `start` in `project.json`, as `seed` has.

## Generator output corrected by hand

- `project.json` had no `projectType`, `build` or `start`; `package.json` had no
  `name` and the wrong dependency set; the generated `main` file logged only the
  message. All were aligned with `lexico-cli` and `meanderaw-cli`.
- The workspace globs, the root `tsconfig.json` reference and the
  `codebase-structure.json` entry already existed from `affirmancy-db`.
- `CLAUDE.md` is a symlink to this file; the generator does not emit it.
