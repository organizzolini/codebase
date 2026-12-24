# meanderaw-cli

## 🏛️ Before You Change a Meander

**A meander is a row in the `meanders` table of the Postgres database `MEANDERAW_POSTGRES_DATABASE` names
(`meanderaw_development`, schema `meanderaw`, by default), addressed by its lattice address — its Code, its rows, and its columns — and nothing else.** The formatted
Code spells out all three, so `code` alone is its identity; the row's `id` is a uuidv7
the database assigns, which changes on every draw run and must never reach committed output. There is no `output/` tree of SVG
files, no procedural motif service, and no `--type`/`--modifier` command line.
Generation is lattice-first: a budgeted enumeration produces every structurally distinct
repeat within reach, one generic renderer draws each one from its decoded Code, and what a
meander is gets _measured off_ the result rather than chosen before it. See "One Command" and "Output" in [README.md](./README.md).

**The corpus is two halves that partition it, and the partition is load-bearing.**
Rows with `isHardcoded` true hold the meanders of the historical corpus past the sixteen
edges it was extracted against, extracted once as Codes from the retired file tree;
`CorpusService.isPreserved` is the filter, by shape against the fixed
`HISTORICAL_CORPUS_EDGE_BUDGET` rather than the draw run's own budget, so raising
`EDGE_BUDGET` never drops one. Rows with it false hold what `EnumerationService` walks, one
meander per symmetry class. A historical Code that is also enumerated is stored once, as
hardcoded. Only enumerated meanders are folded by symmetry: a hardcoded mirror or flip of an
enumerated meander stays a row of its own. `draw-enumeration.service.integration.test.ts`
pins how many there are of each.

**What bounds the enumeration is one edge budget, not a column cap.** A repeat of `rows` by
`columns` holds `columns * (2 * rows - 1)` edges, its only degrees of freedom — so a shape
holds `2 ** edges` repeats and rows and columns are not independent knobs. `EDGE_BUDGET`
caps that edge count at 24, overridable through `DRAW_EDGE_BUDGET`, `DRAW_MINIMUM_ROWS`
sets the floor at 2, and single columns stop at `DRAW_MAXIMUM_SINGLE_COLUMN_ROWS`, 8.
`enumeration.service.unit.test.ts` asserts the shapes, and that they total 1,484,759
meanders by the symmetry formula. A shape past the budget is refused rather than enumerated
slowly. The suites that run a whole draw run pin their own budget of 12 through
`DRAW_TEST_EDGE_BUDGET` in `testing/draw-run-budget.ts`, so raising the default does not
slow them.

**A draw run keeps one meander per symmetry class, and measures them across threads.**
`TileEnumerationService.orbitMinima` walks every edge assignment as a bitmask and keeps
only those no element of the symmetry group sends lower — one per class, without building
the rest — and `canonicalTile` folds each to the representative the corpus stores. The
rest of the class is recorded, not lost: `symmetricalCodes` holds the Codes of its mirror,
flip, and both, each at its own canonical rotation (a column shift is already folded by
`canonicalRotation`). `DrawEnumerationService` goes shape by shape, by rows then columns:
it has `DrawPoolService` spell the shape's Codes, sorts them with the historical ones,
numbers them, then has them measured. The pool deals batches to `DRAW_WORKERS` threads
booted from `src/worker.ts`, answers in batch order, and holds at most two batches a thread
ahead of the writer. `DRAW_WORKERS=0` computes in-process, which every whole-draw suite
pins; `draw-pool.service.integration.test.ts` and
`draw-enumeration.service.integration.test.ts` drive real threads. Numbers must be the same
on every run and for any number of workers.

**A draw is one transaction on one connection.** `DrawRunService` deletes, writes through
`DrawWriteService`, and runs `PatternsService.refreshTagsAndPatterns` last. Delete, never `TRUNCATE`: it
takes an exclusive lock, so readers would not keep the old rows until the commit. Only
`VACUUM ANALYZE` comes after it. A draw writes no file.

**There are no families: a meander is filtered by its Attributes.** No row stores a
label. An Attribute is either _measured_ from the drawing by its own evaluator service, or
_combined_ from other Attributes, `rows`, `columns` (the repeating unit's width) and
constants. A combined one is an expression tree under `modules/attribute-expressions/`,
its only definition, which `AttributeExpressionsService` evaluates; never write it an
evaluator too. A _pattern attribute_ is a combined boolean such as `isWhirl`, listed in
`PATTERN_ATTRIBUTE_KEYS`. A meander can hold several patterns or none. Adding one means
adding its tree and its key, never a motif service or a stored column.

**Every attribute is also a tag.** `TagsService.sync` writes the catalog, `rows` and
`columns` into `tags` under `modules/tags/`, and `addValues` adds a tag per value found. A new
key that is not a letter, a comparison or a pattern must be listed in `ROOT_ATTRIBUTE_KEYS`.
`toSlugs` leaves pattern tags to their definitions. A value's slug spells its point as `-`
(`density-0-25`), since a query's path names tags by slug.

**A named pattern is one entry of `PATTERN_DEFINITIONS`** (`meanderaw-db`): tag rules that decide
its links, and a view filtering on its tag. It must agree with its evaluator, which
`patterns.service.integration.test.ts` checks at sixteen edges and on the historical corpus.
`PatternsService.refreshTagsAndPatterns(manager)` brings tags, trees, links and views up to date; call it last in a draw's transaction.

**A hardcoded row is measured, never labelled.** The historical corpus keeps only each
entry's Code and shape; the directory a drawing was once filed under is gone, so a hardcoded
meander holds a pattern for exactly the reason an enumerated one does.

**No row stores its drawing.** The renderer draws each meander from its Code, rows, and
columns, so a renderer change needs no database change at all. Nothing currently checks the
database against a fresh draw run, either; a Code's uniqueness is the one property the
schema enforces.

### The charter, and what became of its gate

Meander geometry is governed by a charter of seven invariants, five of which are fixed.
They were extracted by measuring the 9,877 SVG files this repository used to commit, so
they are facts about output rather than intentions in source. The full charter, with the
measurements behind it, is in [README.md](./README.md), under "Meander Charter".

**The property test that gated them is gone with the corpus it drawn.** It measured every
drawing the procedural draw run produced, and that draw run no longer exists; the structural
facts it asserted are now computed per row by `AttributesService` and stored in the
bridge's rows (`meander_characteristics`), so they are queryable rather than gated.
Rebuilding a gate over the database is open work, not something this project claims to
have.

**A full draw fills only tags; `--code` still writes the old catalog and bridge rows**, where a
missing row means zero or `false`. No Attribute has a column of its own, so adding one needs no
schema change.
Raw SQL reads one by joining `meander_characteristics` to `characteristics` on its key; a
meander with no row for it holds 0, so a zero filter needs an anti-join.

The three invariants that most often catch a change:

- **Space-filling.** Every interior white channel is exactly one stroke width — which
  equals half a grid unit. `GridGeometryService` derives stroke width and offset from the
  grid unit for this reason; setting either independently breaks the invariant silently.
- **No branching and no crossing.** These are the charter's two negotiable invariants, and
  the lattice-first corpus relaxes both wholesale: the enumerated space is every subset of
  a repeat's edges, junctions and crossings included. `forkCount` and `crossCount`, and the
  four directional fork counts behind them (`northForkCount`/`southForkCount`/
  `eastForkCount`/`westForkCount`), are recorded in each row's `attributes` map
  rather than forbidden.
- **Band, not field.** Canvas height is fixed and `rows` sets density, not size. These
  patterns are meant for borders.

Two things that look like defects and are not:

- **Gaps wider than one stroke where a band terminates** are expected, and owned by
  [#338](https://github.com/Organizzolini/codebase/issues/338). Do not chase them.
- **Most enumerated rows holding no pattern attribute at all** is the design.
  Enumeration produces every structurally distinct repeat within budget, and which patterns
  hold is measured afterwards.

### Module Graph

The modules this project defines and the imports between them are exported by
[codependix](https://github.com/Organizzolini/codebase/tree/main/projects/ic-suite/codependix/codependix-cli)
into the `## 🕸️ Codependix` section of [README.md](README.md), alongside this
project's Nx neighborhood and its file-level import graph. Regenerate all three
with:

```bash
nx run configuration:codependix:write
```

```bash
nx run persistence:postgres:up     # The local Postgres the database lives in
nx run meanderaw-cli:start                    # Replace every meander row with a fresh draw
nx run meanderaw-cli:typecheck-code,lint-code,format-code,deprecate-code,guard-code   # Every static check, in one graph
nx run meanderaw-cli:typecheck       # tsc --noEmit
nx run meanderaw-cli:oxfmt           # Formatting
```

This application has **one default command, `draw`**, so `start` runs it,
and it always writes the database `MEANDERAW_POSTGRES_DATABASE` names. With no arguments it
delegates to `DrawRunService`, which replaces that database's meander rows with every meander
the application can draw. With `--rows`, `--columns`, and `--code`, `DrawCodeService` draws that
one in one transaction: catalog, row, tags, pattern links and tag trees. A meander without tags
cannot be shown, so nothing stores one without them.

**Nothing but `start` runs the command**, so no aggregate target — `guard-code`, `lint-code`,
or any other — rewrites the database as a side effect. Keep it that way: a `dependsOn` on
`start` would run a full draw run on every check.

**The database lives in Postgres, not in the repository.** Meanderaw uses the shared convention
from `@codebase/persistence`: the local Docker init creates the `meanderaw_development` database,
the `meanderaw` schema inside it, and the `meanderaw_username` role that owns both, the defaults
of `MEANDERAW_POSTGRES_DATABASE`, `MEANDERAW_POSTGRES_SCHEMA`, and `MEANDERAW_POSTGRES_USERNAME`. Every
meanderaw variable carries the `MEANDERAW_` prefix, so the unprefixed `POSTGRES_*` the root
`.env` sets as the container's admin login — which Nx loads into every task — never reaches it.

**The `meanders` table is built by migrations, never by synchronizing.** `Meander` extends
`PostgresqlUpdatableEntity`, so its `uuidv7()` id and audit columns come from the shared package, and the
migrations live in `projects/meanderaw/meanderaw-db/migrations/`. After changing the entity run
`nx run meanderaw-db:migration:generate`; every command applies the pending migrations as it
starts (`nx run meanderaw-db:migration:run` does so by hand). The CLI reads its
data source from `@codebase/meanderaw-db`, whose `migration` target finds it through the `module` option.

Integration suites start
their own throwaway `persistence-postgres:local` container, migrated by the real migrations, through
`startDatabaseTestingModule` from `@codebase/persistence/testing` against `meanderaw_testing`, so Docker
must be running to test them; build the image first with `nx run persistence:postgres-image:build`. `DatabaseModule` is the project's own database module and
is passed to that helper as `database`.

**The cluster runs the image as a Job**, from the `meanderaw-cli` workflow and `infrastructure/helm-values.yaml`
(see [Drawing in the Cluster](#drawing-in-the-cluster)). `nx run meanderaw-cli:docker` builds the image.
Even `--help` connects to Postgres first.

The other command, `patterns`, draws nothing; there is no other flag — see "One Command" and
"Output" in [README.md](./README.md).

## Drawing in the Cluster

**Start a run**: Actions, then **meanderaw-cli**, then **Run workflow**. The `environment` input picks the database, `staging` by default or `production`. The `command` input is `draw` (replace every meander, then link the named patterns) or `patterns` (link them again). The `edges` input is the draw's edge budget, 16 by default; 24 is the whole corpus. The workflow installs one release per environment, `meanderaw-cli-<environment>`, into the `meanderaw` namespace. It refuses while that release's Job is running, and otherwise removes the finished release first, with its Job and logs. A green run means the Job was created, not that it finished: follow it with the commands in the run summary. The CLI applies pending migrations as it starts, and writes through `postgres-rw`.

**Failure**: a draw is one transaction, so a failed one leaves the old meanders, and the pod retries once (`backoffLimit: 1`). `activeDeadlineSeconds` stops the Job after 12 hours. The draw sits idle in its transaction for minutes while it spells a shape, so never set `idle_in_transaction_session_timeout` on the `meanderaw_username` role or its databases.

**Duration**: 16 edges takes about a minute on a fast core. 24 edges is estimated, not measured, at about an hour there, about 12 GB of disk while old and new rows both exist, and longer on the shared node. Postgres reuses that space for later draws but mostly does not return it to the volume.
