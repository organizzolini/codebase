# 🧮 enumerrans-cli

**Fill the Enumerrans database with the numbers from 1 to `--max`.**

Enumerrans is a number explorer. This command line computes the number theory in
`enumerrans-core` for every number up to a bound and writes the result to Postgres,
where `enumerrans-api` reads it and `enumerrans-web` shows it. It holds one command,
`ingest`.

## Quick Start

```bash
# 1. Configure the local database
cp projects/enumerrans/enumerrans-cli/configuration/.env.default projects/enumerrans/enumerrans-cli/configuration/.env

# 2. Start the local Postgres; the CLI migrates it when it starts
nx run enumerrans-db:start

# 3. Ingest the numbers from 1 to 1000
nx run enumerrans-cli:start --args="ingest --max 1000"
```

## What `ingest` does

One transaction rebuilds the catalog (groups, tags, fields, measures, metrics and
OEIS sequences), the `numbers` table with its divisor and aliquot edges, the
`number_tags` links, and every filter's roaring bitmap, then runs `analyze` on the
tables it refilled. A number links to the tags it carries itself; a branch such as
"In a loop" gets its numbers through the `tag_trees` view. A rerun keeps
every catalog id, because the catalog is upserted by slug. A slug retired from the
catalog stays until someone deletes its row by hand. The edges between
catalog rows are rewritten each run, so one the catalog reverses is replaced.

## `--max` and its cap

`--max <n>` is the largest number to ingest, 10,000 by default. It accepts a whole
number up to 50,000. The untouchable sieve inside `createRangeContext` grows faster
than the square of `n`: it took 2.1 s at 10,000, 21.5 s at 30,000 and 103 s at 50,000
on a laptop, and 100,000 ran past nine minutes before it was stopped. The cap is the
largest bound that finishes in about two minutes, and the roaring bitmap's 32-bit
limit stays far above it.

The bound appears in four places, each on purpose: this command's default
(`DEFAULT_MAX`), the Job's `args` in `infrastructure/helm-values.yaml`, the workflow's
`max` input default, and `enumerrans-web`'s not-found bound (`MAX_NUMBER` in
`number-page.constants.ts`). Change them together.

## Environment

Only the database is configured, through `ENUMERRANS_POSTGRES_*` (database, host,
password, port, schema and username), validated on startup and defaulting to the
local Docker Postgres as `.env.default` lists. The unprefixed `POSTGRES_*` admin
login is never read.

## Staging, then production

The cluster Job writes `enumerrans_staging`, while `enumerrans-api` reads
`enumerrans_production`, so a run changes nothing the site shows until its data is
promoted. After the Job finishes, copy staging to production, with `--dry-run` first:

```bash
nx run enumerrans-db:sync -- --source staging --target production --dry-run
nx run enumerrans-db:sync -- --source staging --target production
```

The default merge only adds and updates rows. If a later run used a lower `--max`, or
a filter or heading disappeared, production keeps the stale rows: sync with
`--mode replace` instead (with `--dry-run` first).

Start a run from Actions, then **enumerrans-cli**, then **Run workflow**; its one input
is `max`. A green run means the Job was created, not that the ingest finished: follow
the Job with the commands the run summary prints. The `sync` target is described in
the [infrastructure guide](../../../infrastructure/AGENTS.md) and the
[persistence README](../../common/persistence/README.md#syncing-with-the-cluster).

## OEIS fixtures

The number theory is checked against sequences from the OEIS, the On-Line Encyclopedia
of Integer Sequences, which `enumerrans-core` keeps as text fixtures beside the code
that computes them. See its README. The CLI adds none.

## Test

```bash
nx run enumerrans-cli:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../../configuration/ic-suite/conformetry-templates/nestjs-command-project) conformetry template.
