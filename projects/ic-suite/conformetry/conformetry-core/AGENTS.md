# conformetry-core

Analysis for Conformetry: template discovery and rendering, instance discovery, template generation, per-language conformance comparison, and validation orchestration. It depends on `@conformetry/interface`.

## Modules

- `generation/` — `GenerationService` renders a template tree onto disk through the shared renderer (`GenerationModule`).
- `instance-discovery/` — Expands instance globs into instances and matches them to templates (`InstanceDiscoveryService`).
- `instance-group/` — Reads an instance group's own fields, for every host that resolves one (`InstanceGroupService`).
- `languages/` — One comparison engine per file family (`json`, `markdown`, `python`, `text`, `typescript`, `jupyter`), plus file checks, scoring, and differences. The Python bridge reads `src/python/`.
- `rendering/` — Renders conformetry template placeholders (`RenderingService`).
- `template-discovery/` — Reads template folders and maps their files onto instance files (`TemplateDiscoveryService`).
- `validation/` — Matches instances to templates, routes each document to its validator, deduplicates, and scores (`ValidationModule`).
