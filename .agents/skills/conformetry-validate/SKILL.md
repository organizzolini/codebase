---
name: conformetry-validate
description: "Run a conformetry conformance check and fix its report; define instances and thresholds. Use when conformetry-validate fails."
license: MIT
---

# Checking conformance and fixing differences

Conformance measures an **instance** — generated code on disk — against the
**template** it came from. A **difference** is something the template declares
that the instance lacks.

## The one rule that governs every language

**The instance must carry everything its template declares. Anything it adds is
never a difference.**

Extra declarations, extra keys, extra lines, extra files, reordered class
members: all fine. So the fix for a difference is almost always to **add what is
missing**, never to delete what is extra. An agent that starts removing content
to make a file conform is working against the mechanism.

Implement freely inside generated files. A TypeScript function body is compared
only for the statements the template itself puts there, and a Python function
body is not compared at all.

## Core commands

```bash
nx run <project>:conformetry-validate
conformetry validate --config <path>   # --config is required without Nx
```

Narrow with `--templates`, `--instances`, and `--languages` while iterating, and
let the full run be the gate.

## Which reference to open

| When                                                           | Open                                                                 |
| -------------------------------------------------------------- | -------------------------------------------------------------------- |
| Choosing flags, a run is refused, or it checked nothing        | [references/running-and-flags.md](references/running-and-flags.md)   |
| Interpreting a report, `Could not infer`, unmatched, ambiguous | [references/reading-a-report.md](references/reading-a-report.md)     |
| Deciding whether to edit or regenerate, or a result seems odd  | [references/fixing-differences.md](references/fixing-differences.md) |
| What a difference means in one file type                       | [references/languages.md](references/languages.md)                   |
| Instance groups, tags, `exclude`, `substitutions`, thresholds  | [references/instances.md](references/instances.md)                   |
| How a path is attributed to a template                         | [references/template-matching.md](references/template-matching.md)   |

## Guardrails

- **Read the `Fix` line before inventing a remedy**: each difference names the
  construct to add.
- **Nothing is fixed automatically.** Edit the instance by hand; regenerate only
  after reading what it will destroy.
- **Never exclude or loosen an instance to pass; raise it to the user.**
- Run a clean conformance check after generating, after editing generated files,
  and before saying an implementation is finished.
