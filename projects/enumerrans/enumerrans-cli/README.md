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

One transaction brings the catalog (tags, measures, metrics and OEIS sequences),
the `numbers` table with its divisor and aliquot edges and the `number_tags` links
up to date, then runs `analyze` on the numbers' tables. A number links to the tags
it carries itself; a branch such as "In a loop" gets its numbers through the
`tag_trees` view. A rerun keeps every catalog id, because the catalog is upserted
by slug. A tag the catalog no longer names is deleted, with its links. The edges
between tags are rewritten each run, so one the catalog reverses is replaced.

The numbers are computed and written 10,000 at a time, and only what differs is
written: a row that is new or changed is inserted or updated, and one that is gone,
or past `--max`, is deleted. Nothing is truncated, so no reader waits and each sees
the old rows until the commit.

## `--max` and its cap

`--max <n>` is the largest number to ingest, a whole number up to 1,000,000, which
is also the default. Write it without commas.

The bound appears in four places, each on purpose: this command's default
(`DEFAULT_MAX`), the Job's `args` in `infrastructure/helm-values.yaml`, the workflow's
`max` input default, and `enumerrans-web`'s not-found bound (`MAX_NUMBER` in
`number-page.constants.ts`). Change them together.

## At 1,000,000

Measured in a container limited to
1,536 MiB and 1 CPU, which the Job is not, against the repository's Postgres image limited to 1 GB
and 2 CPUs on the same machine. It writes 1,000,000 numbers, 9,249,518 tag links,
2,853,708 divisor edges and 1,921,500 aliquot edges.

| Run                        | Time         | Peak memory of the Job | WAL written |
| -------------------------- | ------------ | ---------------------- | ----------- |
| Into an empty database     | 178 to 282 s | 174 to 191 MiB         |             |
| Rerun                      | 51 to 72 s   | 175 to 226 MiB         | under 1 MB  |
| Back down to `--max 10000` | 37 to 78 s   | 121 MiB                |             |

The ranges are two passes on a machine shared with other work. A rerun straight after the
first load also writes about 1.3 GB of WAL, once, as Postgres marks the loaded rows as
committed. The database is then 2.1 GB, 1.4 GB of it `number_tags`, and the DuckLake
folder held 143 MB after three rewrites: the current 44 MB copy and two superseded ones
that a later ingest cleans up. The copy job took up to 31 s.

Deleting and reinserting every row instead, measured inside the server alone, took over
4 minutes, wrote 6.5 GB of WAL and left the database at 4.3 GB. Computing every row
before writing ran out of heap after 36 s.

## Environment

Only the database is configured, through `ENUMERRANS_POSTGRES_*` (database, host,
password, port, schema and username), validated on startup and defaulting to the
local Docker Postgres as `.env.default` lists. The unprefixed `POSTGRES_*` admin
login is never read.

## Staging, then production

Start a run from Actions, then **enumerrans-cli**, then **Run workflow**. Its inputs are
`environment`, the database to fill, and `max`. `enumerrans-api` reads
`enumerrans_production`, so fill `staging` first, check it, then run `production`.

Each run is one transaction, so the site shows the old data until the new data is
complete. Do not copy staging to production with `copy-data` or
`enumerrans-db:sync`: a merge deletes nothing, so a number would keep a tag it has lost,
and `--mode replace` blocks every reader of the tables until it ends.

A green run means the Job was created, not that the ingest finished: follow the Job with
the commands the run summary prints.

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
