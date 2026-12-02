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

## Test

```bash
nx run affirmancy-cli:vitest
```

The integration test starts a Postgres container, so Docker must be running.

## 👔 Conformetry

This project was generated from the [nestjs-command-project](../../configuration/conformetry-templates/nestjs-command-project) conformetry template.
