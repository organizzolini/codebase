# conformetry-core

Analysis and the run for Conformetry: template discovery and rendering, instance discovery, template generation, per-language conformance comparison, validation orchestration, and the run that resolves a configuration and renders through the output layer. It depends on `@conformetry/interface`, `@conformetry/input`, and `@conformetry/output`.

## Modules

- `generation/` — `GenerationService` renders a template tree onto disk through the shared renderer (`GenerationModule`). `generation/modules/parent/` finds the unit a new one nests under (`ParentService`).
- `instance-discovery/` — Expands instance globs and groups into instances, matches directories against glob patterns, and matches instances to templates (`InstanceDiscoveryService`). Its submodules are `instance-discovery-directories/` (`InstanceDiscoveryDirectoriesService`), `instance-discovery-locating/`, `instance-discovery-matching/`, and `instance-group/`, which reads an instance group's own fields for every host that resolves one (`InstanceGroupService`).
- `languages/` — One comparison engine per file family (`json`, `markdown`, `python`, `text`, `typescript`, `jupyter`), plus scoring and differences, each language nesting its own parts under `modules/`. The `ConformetryLanguageValidator` contract and its result shapes live in `languages.types.ts`; `PreparedValidationDocument` lives in `template-discovery/template-discovery.types.ts`. The Python bridge reads `src/python/`.
- `rendering/` — Renders conformetry template placeholders (`RenderingService`).
- `run/` — The whole run behind the command line and the Nx plugin: resolves the configuration, narrows templates and instances, analyzes, renders through the output layer, and writes (`RunService`). A refused command line or configuration (an unknown template, a missing directory, a removed option, a configuration that cannot be loaded, a refused input) comes back as a `RejectedRun` carrying a `rejection` with its `kind` and `reasons`, never as a throw; an empty selection stays a result, since it exits 0. Hosts keep option parsing (the commander `--config` parser and Nx's own schema validation refuse before any run starts), printing, logging, and exit codes (`RunModule`).
- `template-discovery/` — Reads template folders, asserts they exist, and maps their files onto instance files (`TemplateDiscoveryService`).
- `validation/` — Matches instances to templates, routes each document to its validator, deduplicates, and scores (`ValidationModule`). Its submodules are `files/` (file and directory existence checks), `runner/`, `validation-deduplication/`, `validation-findings/`, and `validation-scoring/`.

## Test

```bash
nx run conformetry-core:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
