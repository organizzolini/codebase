# 🪙 Configuration Failures

One fixture, four configurations, and every message coinagerie fails with when
a configuration or destination cannot run.

## Run it

```bash
cd examples/configuration-failures/project
coinagerie measure --config bad-shape.config.ts --check
```

That exits 1. Swap `bad-shape` for another configuration name to reproduce the
others.

## What it shows

Every configuration scans the same
[`src/lunar-phase.service.ts`](project/src/lunar-phase.service.ts), and the two
that declare an output point at
[`glossaries/missing.md`](project/glossaries/missing.md).

| Configuration | Exit | Message |
| ------------- | ---- | ------- |
| `no-destination` | 1 | `Found no glossary destination to check` |
| `bad-shape` | 1 | `Rejected the configuration`: `exclude` must be an object |
| `throwing-words` | 1 | `Rejected the configuration`: `exclude.words` threw, and the file is named |
| `empty-fold` | 1 | `Rejected the configuration`: `fold` returned an empty string |

Add `--write` and each refusal still exits 1 before anything is written, leaving
[`glossaries/missing.md`](project/glossaries/missing.md) byte for byte as it
was.

## Next

Back to the [guided tour](../../README.md).
