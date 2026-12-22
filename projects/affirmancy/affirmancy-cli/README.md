## Start

```bash
nx run persistence:postgres:up
nx run affirmancy-db:migration:run
nx run affirmancy-cli:start --args="seed"
nx run affirmancy-cli:start:threads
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

| Variable                      | Default                 | Used by                                                                |
| ----------------------------- | ----------------------- | ---------------------------------------------------------------------- |
| `AFFIRMANCY_POSTGRES_*`       | the local container     | every command; `seed`, `threads` and `thread` need only this           |
| `OPENROUTER_API_KEY`          | none                    | `generate-affirmations` (the command that calls a model)               |
| `OPENROUTER_MODEL`            | none                    | `generate-affirmations` (the command that calls a model)               |
| `OPENROUTER_REASONING_TOKENS` | none (the model's own)  | `generate-affirmations`: caps every call's reasoning; `0` turns it off |
| `SEARXNG_HOST`                | `http://localhost:8889` | `generate-affirmations` (`nx run infrastructure:searxng:up`)           |

Set the OpenRouter variables to a real value or leave them out of `.env`: an empty value
fails validation.

### Flags as variables

Every command flag may also be given as an environment variable named `AFFIRMANCY_` and the
long flag name in upper snake case. The command line wins, then the variable, then the default.
A list takes commas, a switch takes `1`, `true`, `0` or `false`, and a wrong value fails naming
both the flag and the variable.

| Variable              | Flag         | Command                            |
| --------------------- | ------------ | ---------------------------------- |
| `AFFIRMANCY_TYPE`     | `--type`     | `generate-affirmations`            |
| `AFFIRMANCY_SUBJECT`  | `--subject`  | `generate-affirmations`, `threads` |
| `AFFIRMANCY_GRAMMAR`  | `--grammar`  | `generate-affirmations`            |
| `AFFIRMANCY_KIND`     | `--kind`     | `threads`                          |
| `AFFIRMANCY_LIMIT`    | `--limit`    | `threads`                          |
| `AFFIRMANCY_FORMAT`   | `--format`   | `thread`                           |
| `AFFIRMANCY_MESSAGES` | `--messages` | `thread`                           |

For example, `AFFIRMANCY_TYPE=rune nx run affirmancy-cli:start:generate-affirmations` is the
same as `--type rune`.

## 🌱 Seed

```bash
nx run affirmancy-cli:start --args="seed"
```

`seed` loads the grammar and every subject table (Kabbalah worlds, elements,
astrology, Solfeggio, chakras, Sefirot and Hebrew letters, runes, tarot and Lenormand, body, hand, Christianity, pitches and the Guidonian hand, and the grammars) into
the database in one transaction, in dependency order. It logs each module with the rows
it added and the database's total. It is idempotent: against a seeded database every
module adds 0 rows and no row changes. If any module fails, the whole run rolls back and
the command exits non-zero, so a database is never left half-seeded.

## ✨ Generate affirmations

```bash
nx run infrastructure:searxng:up
nx run affirmancy-cli:start:generate-affirmations --args="--type rune"
nx run affirmancy-cli:start:generate-affirmations --args="--subject tarot-card/the-fool --subject rune/fehu"
nx run affirmancy-cli:start:generate-affirmations --args="--type chakra,rune --subject metal/mercury"
```

`generate-affirmations` researches each chosen subject and writes validated affirmations for every
grammar, one subject after another. Each subject gets a new
thread, saved as LangGraph checkpoints under a new thread id; running it again never overwrites an
earlier thread. Only the affirmations that passed both validators are stored in the database
(`affirmations`, with the thread id and the subject); everything else about the thread
(sources, documents, rejected attempts and their verdicts, model messages, tokens) stays in the
checkpoints, and `thread` shows it.

| Flag                   | Meaning                                                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `-t, --type <type>`    | Every subject of the type, in its `rank`. Repeatable, or a comma list.                                                                                                                           |
| `-s, --subject <slug>` | One subject. A slug is unique only within its type, so write `<type>/<subject>` when another type shares it (an ambiguous slug is an error that lists the choices). Repeatable, or a comma list. |
| `--grammar <id>`       | Write only for the grammars with these ids (default: all 16). Repeatable, or a comma list.                                                                                                       |

At least one of `--type` and `--subject` is required, and a type or subject that
does not exist is an error naming it. Types run first, in the order given, then the
named subjects; a subject chosen twice runs once.

It needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` (checked first, naming what is
missing) and SearxNG (checked once before any subject, so no thread is created for nothing;
the error names `nx run infrastructure:searxng:up`). For each subject it logs the thread id, the
affirmations kept (summed over every grammar), the grammars that used all their
attempts without passing (when any), the lines the distinctness pass rewrote (when any), the known
repeat groups that stayed as written (when any), and the tokens used (total, input, output). Each
known repeat group is then printed on one row, as `🔁 Stayed as written: "<text>" / "<text>"`.

A subject that fails is logged and its thread stays in the checkpoints as `failed`; the remaining
subjects still run, and then the command fails, naming each failed subject with the thread id to
read (`rune/fehu (see: thread <thread id>)`), so its exit code is non-zero. A grammar that
exhausts its attempts is not a failure: it is reported, and the thread succeeds.

## 📜 List threads

```bash
nx run affirmancy-cli:start:threads
nx run affirmancy-cli:start:threads --args="--kind reference --subject fehu --limit 5"
```

`threads` lists earlier threads, newest first, from the LangGraph checkpoints. It needs only
Postgres, not OpenRouter or SearxNG.

| Flag                   | Meaning                                                              |
| ---------------------- | -------------------------------------------------------------------- |
| `-k, --kind <kind>`    | Only threads of this kind: `affirmations` or `reference`.            |
| `-s, --subject <slug>` | Only threads of the subject with this slug.                          |
| `-l, --limit <count>`  | How many threads at most (a whole number of at least 1; default 20). |

```text
THREAD ID                             KIND          SUBJECT    STATUS     STARTED               STEPS  TOKENS
b425eba1-1eaf-419c-9be9-647101c8fb9c  affirmations  rune/fehu  completed  2026-12-02T14:03:11Z     12    6860
21039549-0a27-4714-946e-e0fcce87cf94  affirmations  rune/fehu  failed     2026-12-02T13:58:40Z      7    6860
```

The status is derived from the newest checkpoint, never stored: `completed` when nothing is left
to run, `failed` when a step raised an error, `incomplete` when the process was killed. With no
match it prints `No threads match.`

## 🔍 View thread

```bash
nx run affirmancy-cli:start:thread --args="b425eba1-1eaf-419c-9be9-647101c8fb9c"
nx run affirmancy-cli:start:thread --args="b425eba1-1eaf-419c-9be9-647101c8fb9c --messages"
```

`thread <thread id>` prints one thread as formatted markdown: a header (kind, subject, status,
start, steps and, for a failed thread, the error), then the sources, each document the thread
wrote, the affirmations per grammar with both validators' verdicts (`kept` or `rejected`, per
attempt), the validation failures, and the token usage. `--messages` (`-m`) adds the nodes and the
model messages and answers of every step. `--format json` (`-f`) prints the same thread as JSON
instead. An id that is not a UUID is rejected before any query, and an unknown id is an error
naming it. It needs only Postgres.

````text
# Thread b425eba1-1eaf-419c-9be9-647101c8fb9c

- **Kind:** affirmations
- **Subject:** rune/fehu (3c1f0f0a-...)
- **Status:** completed
- **Started:** 2026-12-02T14:03:11.000Z
- **Steps:** 12

## Sources

```text
rendered sources
```

## Document: Reference document

```text
the document
```

## Affirmations

### Present, first person (...)

3 kept, 0 rejected, 1 attempt

- kept (attempt 1): I welcome what I have
  - grammar: ok
  - subject: ok

## Usage

6860 tokens (5600 input, 1260 output)
````

## Test

```bash
nx run affirmancy-cli:vitest
```

The integration test starts a Postgres container, so Docker must be running.

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.
