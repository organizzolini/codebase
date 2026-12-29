# codometer-input

Configuration loader, limit definitions, and counter resolution for Codometer. It depends on `@codometer/interface`.

## Modules

- `configuration/` — Answers what a codometer run is configured to do: the file says what to measure, the flags say what to do with it (`ConfigurationService`). Its `listSources` names the file and every one it imports, for a cache to hash (`ConfigurationSourcesService`). `changes-schema.constants.ts` validates `changes`: its objects are strict, and each refusal names the type's label and what to do.
