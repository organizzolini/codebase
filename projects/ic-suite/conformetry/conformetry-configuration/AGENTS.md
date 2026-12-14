# conformetry-configuration

Configuration reader, schema validation, and template discovery for Conformetry. It depends on `@conformetry/core`.

## Modules

- `configuration/` — The single entry point for configuration questions: load a config file, find templates and instances, and prompt for inputs (`ConfigurationService`). Its submodules are `input/` (parses command-line options into generator inputs, `InputService`, with `input-options/` below it), `input-prompting/`, `input-schema/`, `instance-discovery/` (expands instance glob patterns into instances, `InstanceDiscoveryService`, with `instance-discovery-locating/` and `instance-discovery-matching/` below it), `instance-group/` (reads an instance group's own fields, for every host that resolves one, `InstanceGroupService`) and `template-discovery/` (reads template folders and maps their files onto instance files, `TemplateDiscoveryService`).
- `rendering/` — Renders conformetry template placeholders (`RenderingService`).
