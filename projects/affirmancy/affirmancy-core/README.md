# affirmancy-core

The prompts, research and LangGraph.js graphs of `affirmancy`. Each graph runs as
a checkpoint thread in Postgres, not rows in tables; only the affirmations that
passed both validators are stored. `ThreadsService.listThreads`, `viewThread`, `renderThread` and `renderThreads`
read the threads back. See `AGENTS.md` for the details.

## Test

```bash
nx run affirmancy-core:vitest
```

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
