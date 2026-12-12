# Report shape

Keep it short and ranked; thirty nits hide the three findings that matter.

```markdown
## Glossary review: <branch or PR title>

**Scope:** <folders touched>. Base `<ref>`. Glossaries gathered: <list, and any not>.

### Summary

<Two sentences: do the new words read as one vocabulary, and the headline finding.>

### Findings

1. **<One line>** - <rename | definition | question> - <folder>
   - Evidence: <the added or removed bullets, quoted>
   - Why it matters: <synonym of X, subdomain, lost meaning>
   - Proposed change: <old -> existing word, definition to write, or the question>

### Needs a decision

- <the design question, with two options>

### Looked at and fine

- <words checked and accepted, in a line>
```

Rules: quote the bullets rather than pointing at them; give each rename as
`old -> existing` with the file where the word enters the code; no finding
proposes excluding a word or adding a `fold` entry to hide it.
