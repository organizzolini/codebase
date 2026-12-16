# conformetry-input

Configuration loading, flags, prompts, and schema validation for Conformetry. It depends on `@conformetry/interface`.

## Modules

- `configuration/` — The single entry point for configuration questions: load a config file, resolve generator inputs, and prompt for them (`ConfigurationService`).
- `input/` — Parses command-line options into generator inputs (`InputOptionsService`).
