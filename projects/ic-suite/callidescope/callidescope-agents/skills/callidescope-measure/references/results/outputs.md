# Report destinations

## `write`

Every destination is optional. A run naming none reports to the console and
exits non-zero on violations, so nothing it writes can go stale.

| Key              | Purpose                                                                        |
| ---------------- | ------------------------------------------------------------------------------ |
| `write.json`     | A machine-readable report at `path`, indented by `indentation`. Workspace-only |
| `write.markdown` | A marker-delimited block spliced into `path`                                   |
| `write.mermaid`  | The same block with the stacks drawn as one flowchart                          |

```ts
write: { markdown: { path: "docs/call-stacks.md" }, mermaid: { path: "docs/call-stacks-diagram.md" } },
```

Markdown and mermaid destinations also take `description`, `heading` (set it
when splicing into a file that already has a title), and `previewCount`
(stacks shown before the rest fold away, three by default). `render` and
`writeBlock` hooks exist for custom output.

## After changing any of this

A configuration change usually moves the numbers and stales every committed
report. Re-run `--write` in the same change, linting first. If a run is refused
or a report reads stale, see [failures.md](../failures.md).
