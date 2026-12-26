# coinagerie-output

Renders and parses the markdown and JSON glossaries and compares them with the vocabulary of a codebase. It depends on `@coinagerie/interface`.

## Modules

- `reconciliation/` — Finds where a glossary and the codebase's vocabulary disagree, and reconciles one to the other (`ReconciliationService`).
- `delivery/` — Checks and writes every configured glossary destination (`DeliveryService`).
- `json/` — Renders and parses the JSON glossary: a flat object sorted by word, each value a definition or empty (`JsonService`).
- `markdown/` — Renders, parses, and splices the markdown glossary block: a `## 🪙 Coinagerie` heading, an optional description, and one `- **word**: definition` bullet per word, between anchors (`MarkdownService`).
