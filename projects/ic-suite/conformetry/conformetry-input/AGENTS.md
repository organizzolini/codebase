# conformetry-input

Configuration loading, flags, prompts, and schema validation for Conformetry. It depends on `@conformetry/interface`.

## Modules

- `configuration/` — The single entry point for configuration questions: load a config file, resolve generator inputs, and prompt for them (`ConfigurationService`). Its submodules are `input/` (resolves generator inputs, `InputService`), `input-prompting/`, and `input-schema/`; `input/modules/input-options/` parses command-line options into generator inputs (`InputOptionsService`).

## Test

```bash
nx run conformetry-input:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
