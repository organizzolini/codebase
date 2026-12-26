# Stale reports

A configured destination no longer holds what a fresh run would write. The run
names every drifted file.

**Re-run `--write`. That is the entire fix.**

```bash
npx @callidescope/cli measure --config callidescope.config.ts --write
```

- It is not a defect: the graph moves with the code.
- It is not something to hand-edit: the next `--write` replaces the block
  between its markers wholesale.
- It is not a reason to add `--check reports` to the pull request gate.

**Lint before regenerating, never after.** Frames carry `file:line`, and a
formatter that sorts members moves every line after it.
