# Codometer limits

See [configuration.md](configuration.md) for the file shape.

Any metric can carry a limit; a metric without one is measured and not gated.

```ts
limits: [
  { metric: "compiled.size", value: "8 KB" },
  { label: "Interfaces", metric: "typescript.interfaces", value: 500 },
  { metric: "linesOfCode", severity: "warn", value: 100_000 },
],
```

| Field      | Required | Default | Meaning                                 |
| ---------- | -------- | ------- | --------------------------------------- |
| `metric`   | yes      | none    | Dotted path of the metric               |
| `value`    | yes      | none    | Ceiling: a number or a string with unit |
| `severity` | no       | `fail`  | `fail` stops the run; `warn` reports    |
| `label`    | no       | path    | What the report calls the limit         |

A metric is addressed as its input's name plus its path within it.
`defaultInput` lets an unqualified path resolve to that input, but only where
no competing input name exists; write the input name in full wherever one
could be ambiguous. An ambiguous path, an unknown one, or one from an analysis
its input never ran is refused, never guessed. Units are decimal and the
trailing `b` is required: `"8 KB"` is 8000 bytes, and `"8 K"` is refused. An
input matching no files fails the run only if a limit is written against it.

**Never raise a limit's `value` to make a breach pass.** If the breach is a
real regression, reduce what is measured. If the limit was wrong as a standing
decision, change it deliberately and explain it. See
[failures.md](failures.md).
