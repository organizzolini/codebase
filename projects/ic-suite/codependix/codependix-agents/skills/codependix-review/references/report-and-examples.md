# Report shape and worked examples

## Report shape

```markdown
## Dependency review: <branch or PR title>

**Scope:** <N projects>. Base `<ref>`. Levels gathered: nx ✅ files ✅ modules ⚠️ (<why not>)

### Summary

<Two sentences: do the new edges make sense, and what is the headline finding?>

### Findings

1. **<One-line finding>** — <rename | refactor | question> · <project>
   - Evidence: <the edge or path, quoted>
   - Why it matters: <the sentence that does not read>
   - Proposed change: <the smallest fix>

### Needs a decision

- <the design question, with two options>

### Looked at and fine

- <an edge you checked and are not flagging>
```

Keep it short and ranked. Quote evidence so the report stands without the
tools. No finding proposes a looser rule.

## Example 1: an edge that fails the sentence

The fresh Nx graph has a new edge `calendar-ui --> lexicon-db`. The gate
passes because both are packages. Read aloud: "the calendar UI needs the
lexicon database". Nothing justifies that.

`codependix path calendar-ui lexicon-db` shows a single direct edge, and the
file import graph in `calendar-ui` shows `month-label.ts` importing
`formatMonthName` from `lexicon-db`. The helper drags a database package into
every consumer of the UI.

**Finding (refactor):** `formatMonthName` has nothing to do with a lexicon
database. Move it to the shared locale package both already depend on, and the
edge disappears. `lexicon-db` has five dependents and none use the helper, so
the move is safe. **Not the fix:** an exception in the boundary rule.

## Example 2: a path that did not exist

No single new edge looks wrong: `reports-api --> billing-core`. But
`codependix path reports-api payments-gateway` returned no path at the base
ref and now returns `reports-api -> billing-core -> payments-gateway`. A
read-only reporting service now transitively needs a payment gateway.

**Finding (question):** is reporting meant to reach payments? If not, the
dependency belongs behind a narrower package: split the one function reports
needs out of `billing-core`.

## Example 3: a container edge with no consumer

The NestJS graph gains `CacheModule --> AuditModule`, and nothing else in the
change calls the audit module. Read aloud: "the cache needs the audit log".
The import was added to reach one logging provider.

**Finding (refactor):** inject the logger from the shared observability module
the cache already imports, and remove the edge. Run `--check boundaries` over
the project to confirm the real container still boots.
