# affirmancy-core

The pipeline pieces of `affirmancy` that are not storage and not a command: the
prompts, the Zod shapes the model's answers are checked against, and the
research environment. It is a library (`@codebase/affirmancy-core`, private):
no command, no server. `affirmancy-cli` and a later API and web UI build on it.
It depends on `@codebase/inference` (the model) and `@codebase/affirmancy-db`
(the entities the inputs are shaped like). The LangGraph graphs and the SearxNG
client are added here by later commits.

## Modules

- `prompt`: `PromptService` renders each prompt of the Python `prompts.py` as
  chat messages (`{ role, content }`), and the Zod schemas the answers are
  parsed with. Every method is pure and takes one typed input object.
  `describeGrammar` derives a grammar's name, specifiers and rules from a
  combination's value rows, as the Python `Grammar` computed fields did.
- `research`: owns the SearxNG research. For now only its environment:
  `searxngEnvironmentSchema` (`SEARXNG_HOST`, default `http://localhost:8889`,
  the compose stack's published port) and `affirmancyEnvironmentSchema`, which
  merges it with the database and OpenRouter variables so a CLI validates one
  schema. `ResearchService` is empty until the client and extractors land.

## Prompts

- The wording is the Python wording, byte for byte, held in
  `prompt-template.constants.ts` and generated from `prompts.py`. Do not edit it
  for style. That includes `Tarot card:` and "for the given tarot card" in the
  generation prompt: the spec forbids rewording beyond what the port needs, so
  they stay for every subject until a later change decides otherwise.
- Placeholders are `{camelCase}` and are filled in one pass, so a value that
  holds braces (an affirmation with `{adjective}`) is never read as a
  placeholder. A placeholder with no value throws. The JSON answer shapes in the
  validation prompts are plain braces.
- The Python project took a category's plural from `inflect`; `PromptService`
  uses `pluralize` (as `persistence` does). Where they disagree on an irregular
  category name, the prompt reads slightly differently.
- A prompt method takes the database-shaped data the graphs already hold: a subject
  with its category name, and a grammar combination with its axis values loaded
  and its examples' text (`PromptGrammar`). It does no I/O.

## Schemas

- `generatedAffirmationsSchema` strips every trailing period with a Zod
  transform, as `rstrip(".")` did, so its input and output types differ. A
  caller that turns the schema into JSON Schema itself must ask for the input
  side: `z.toJSONSchema(schema, { io: "input" })`.
- `validationResultSchema` allows `reason` to be absent or null.
- Expected prompt strings in `testing/prompt.fixtures.ts` were rendered by the
  Python templates themselves (langchain-core), so the tests hold the port to
  the original. Regenerate them the same way if a prompt changes on purpose.

## Test

```bash
nx run affirmancy-core:vitest
```
