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

| Variable                | Default                 | Used by                                                         |
| ----------------------- | ----------------------- | --------------------------------------------------------------- |
| `AFFIRMANCY_POSTGRES_*` | the local container     | every command; `seed`, `threads` and `thread` need only this    |
| `OPENROUTER_API_KEY`    | none                    | `generate` and `semantics` (the commands that call a model)     |
| `OPENROUTER_MODEL`      | none                    | `generate` and `semantics` (the commands that call a model)     |
| `SEARXNG_HOST`          | `http://localhost:8889` | `generate` and `semantics` (`nx run infrastructure:searxng:up`) |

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
thread, saved as LangGraph checkpoints under a new thread id; running it again never overwrites an
earlier thread. Only the affirmations that passed both validators are stored in the database
(`affirmations`, with the thread id and the subject); everything else about the thread
(sources, documents, rejected attempts and their verdicts, model messages, tokens) stays in the
checkpoints, and `thread` shows it.

| Flag                    | Meaning                                                                                                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `-c, --category <slug>` | Every subject of the category, in its `rank`. Repeatable, or a comma list.                                                                                                                                   |
| `-s, --subject <slug>`  | One subject. A slug is unique only within its category, so write `<category>/<subject>` when another category shares it (an ambiguous slug is an error that lists the choices). Repeatable, or a comma list. |
| `--combination <id>`    | Write only for the grammatical combinations with these ids (default: all 16). Repeatable, or a comma list.                                                                                                   |

At least one of `--category` and `--subject` is required, and a category or subject that
does not exist is an error naming it. Categories run first, in the order given, then the
named subjects; a subject chosen twice runs once.

It needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` (checked first, naming what is
missing) and SearxNG (checked once before any subject, so no thread is created for nothing;
the error names `nx run infrastructure:searxng:up`). For each subject it logs the thread id, the
affirmations kept (summed over every combination), the combinations that used all their
attempts without passing (when any), and the tokens used (total, input, output).

A subject that fails is logged and its thread stays in the checkpoints as `failed`; the remaining
subjects still run, and then the command fails, naming each failed subject with the thread id to
read (`rune/fehu (see: thread <thread id>)`), so its exit code is non-zero. A combination that
exhausts its attempts is not a failure: it is reported, and the thread succeeds.

## 🧭 Semantics

```bash
nx run infrastructure:searxng:up
nx run affirmancy-cli:start:semantics --args="--category rune"
nx run affirmancy-cli:start:semantics --args="--subject tarot-card/the-fool --subject rune/fehu"
```

`semantics` researches each chosen subject and writes its semantic document (the
controlled-vocabulary prose used for embeddings), one subject after another. Each subject
gets a new thread of kind `semantic`, saved as checkpoints; running it again never overwrites an
earlier thread. The document is not stored in a table: `thread` shows it.

It takes the same subject flags as `generate` (`--category` and `--subject`, repeatable or
comma separated, `<category>/<subject>` when a slug is shared), and at least one is required.
It has no `--combination` flag, because a semantic document is not written per combination.

It needs `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` and SearxNG, checked before any thread exists,
as `generate` does. For each subject it logs the thread id and the tokens used
(total, input, output).

A subject that fails is logged and its thread stays in the checkpoints as `failed`; the remaining
subjects still run, and then the command fails, naming each failed subject with the thread id to
read, so its exit code is non-zero.

## 📜 List threads

```bash
nx run affirmancy-cli:start:threads
nx run affirmancy-cli:start:threads --args="--kind semantic --subject fehu --limit 5"
```

`threads` lists earlier threads, newest first, from the LangGraph checkpoints. It needs only
Postgres, not OpenRouter or SearxNG.

| Flag                   | Meaning                                                               |
| ---------------------- | --------------------------------------------------------------------- |
| `-k, --kind <kind>`    | Only threads of this kind: `affirmations`, `reference` or `semantic`. |
| `-s, --subject <slug>` | Only threads of the subject with this slug.                           |
| `-l, --limit <count>`  | How many threads at most (a whole number of at least 1; default 20).  |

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

`thread <thread id>` prints one thread: a header (kind, subject, status, start, steps and, for a
failed thread, the error), then the sources, each document the thread wrote, the affirmations per
grammatical combination with both validators' verdicts (`kept` or `rejected`, per attempt), the
validation failures, and the token usage. `--messages` (`-m`) adds the model messages and answers
of every step. An id that is not a UUID is rejected before any query, and an unknown id is an error
naming it. It needs only Postgres.

```text
Thread b425eba1-1eaf-419c-9be9-647101c8fb9c
  Kind     affirmations
  Subject  rune/fehu (3c1f0f0a-...)
  Status   completed
  Started  2026-12-02T14:03:11Z
  Steps    12

Sources
  rendered sources

Document: Reference document
  the document

Affirmations
  Present, first person (…): 3 kept, 0 rejected, 1 attempt
    kept (attempt 1): I welcome what I have
      grammar: ok; subject: ok

Usage
  6860 tokens (5600 input, 1260 output)
```

## Test

```bash
nx run affirmancy-cli:vitest
```

The integration test starts a Postgres container, so Docker must be running.

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.
