# affirmancy-core

The prompts, research and LangGraph.js graphs of `affirmancy`. Each graph runs as
a checkpoint thread in Postgres, not rows in tables; only the affirmations that
passed both validators are stored. The affirmation graph writes facets for the subject,
matches them to the grammars, writes each grammar in parallel, and then rewrites clashing affirmations over up to three
rounds, keeping any repeat it cannot clear. `ThreadsService.listThreads`, `viewThread`, `renderThread` and `renderThreads`
read the threads back. See `AGENTS.md` for the details.

## Rate limit

Every chat call the graphs make through `@codebase/inference`'s `InferenceService` takes a slot from the shared rate limiter (the free-tier ceilings of 20 requests a minute and 1,000 a day), so a graph run waits when the minute is spent and a spent day surfaces as `DailyQuotaExhaustedError`.

## Test

```bash
nx run affirmancy-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
