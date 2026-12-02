## Start

```bash
nx run persistence:postgres:up
nx run affirmancy-db:migration:run
nx run affirmancy-cli:start --args="seed"
```

Copy `configuration/.env.default` to `configuration/.env` first. The connection is
the `AFFIRMANCY_POSTGRES_HOST`, `AFFIRMANCY_POSTGRES_PORT`,
`AFFIRMANCY_POSTGRES_USERNAME`, `AFFIRMANCY_POSTGRES_PASSWORD`,
`AFFIRMANCY_POSTGRES_DATABASE` and `AFFIRMANCY_POSTGRES_SCHEMA` variables, which
default to the local container's `affirmancy_username` role, its
`affirmancy_development` database and its `affirmancy` schema. The tables come from
migrations, never from synchronizing, so run `affirmancy-db:migration:run` before the
first command.

## Environment

| Variable                | Default                 | Used by                                                 |
| ----------------------- | ----------------------- | ------------------------------------------------------- |
| `AFFIRMANCY_POSTGRES_*` | the local container     | every command                                           |
| `OPENROUTER_API_KEY`    | none                    | the commands that call a model; `seed` does not need it |
| `OPENROUTER_MODEL`      | none                    | the commands that call a model; `seed` does not need it |
| `SEARXNG_HOST`          | `http://localhost:8889` | research (`nx run infrastructure:searxng:up`)           |

Set the OpenRouter variables to a real value or leave them out of `.env`: an empty value
fails validation.

## 🌱 Seed

```bash
nx run affirmancy-cli:start --args="seed"
```

`seed` loads the grammar and every subject category (astrology, elements, Kabbalah,
tarot and Lenormand, body, hand, Christianity and the grammatical combinations) into
the database in one transaction, in dependency order. It logs each module with the rows
it added and the database's total. It is idempotent: against a seeded database every
module adds 0 rows and no row changes. If any module fails, the whole run rolls back and
the command exits non-zero, so a database is never left half-seeded.

## ✨ Generate

```bash
nx run infrastructure:searxng:up
nx run affirmancy-cli:start:generate --args="--category rune"
nx run affirmancy-cli:start:generate --args="--subject tarot-card/the-fool --subject rune/fehu"
nx run affirmancy-cli:start:generate --args="--category chakra,rune --subject metal/mercury"
```

`generate` researches each chosen subject and writes validated affirmations for every
grammatical combination, one subject after another. Each subject gets a new
`generation_run`; running it again never overwrites an earlier run.

| Flag                    | Meaning                                                                                                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `-c, --category <slug>` | Every subject of the category, in its `order`. Repeatable, or a comma list.                                                                                                                                  |
| `-s, --subject <slug>`  | One subject. A slug is unique only within its category, so write `<category>/<subject>` when another category shares it (an ambiguous slug is an error that lists the choices). Repeatable, or a comma list. |
| `--combination <id>`    | Write only for the grammatical combinations with these ids (default: all 16). Repeatable, or a comma list.                                                                                                   |

At least one of `--category` and `--subject` is required, and a category or subject that
does not exist is an error naming it. Categories run first, in the order given, then the
named subjects; a subject chosen twice runs once.

It needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` (checked first, naming what is
missing) and SearxNG (checked once before any subject, so no run is created for nothing;
the error names `nx run infrastructure:searxng:up`). For each subject it logs the run id, the
affirmations kept (summed over every combination), the combinations that used all their
attempts without passing (when any), and the tokens used (total, input, output).

A subject that fails is stored on its run (`generation_runs` with `status = 'failed'` and
its `failure_message`) and logged; the remaining subjects still run, and then the
command fails, naming each failed subject, so its exit code is non-zero. A combination that
exhausts its attempts is not a failure: it is reported, and the run succeeds.

## 🧭 Semantics

```bash
nx run infrastructure:searxng:up
nx run affirmancy-cli:start:semantics --args="--category rune"
nx run affirmancy-cli:start:semantics --args="--subject tarot-card/the-fool --subject rune/fehu"
```

`semantics` researches each chosen subject and writes its semantic document (the
controlled-vocabulary prose used for embeddings), one subject after another. Each subject
gets a new run of kind `semantic`; running it again never overwrites an earlier run.

It takes the same subject flags as `generate` (`--category` and `--subject`, repeatable or
comma separated, `<category>/<subject>` when a slug is shared), and at least one is required.
It has no `--combination` flag, because a semantic document is not written per combination.

It needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` and SearxNG, checked before any run exists,
as `generate` does. For each subject it logs the run id and the tokens used (total, input, output).

A subject that fails is stored on its run (`generation_runs` with `kind = 'semantic'`,
`status = 'failed'` and its `failure_message`) and logged; the remaining subjects still run, and
then the command fails, naming each failed subject, so its exit code is non-zero.

## Test

```bash
nx run affirmancy-cli:vitest
```

The integration test starts a Postgres container, so Docker must be running.

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.
