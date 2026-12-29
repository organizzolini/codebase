# conformetry-nx

Nx plugin providing dynamic generator scaffolding and conformance verification targets for Conformetry. It depends on `@conformetry/input`, `@conformetry/core`, `@conformetry/interface`.

## Modules

- `adapter/` — Backs generation with an Nx `Tree` instead of the filesystem (`AdapterService`).
- `generator/` — Derives an Nx generator plugin from the conformetry configuration (`GeneratorService`). `generator/modules/bootstrap/` emits it and links it for Nx at install time (`BootstrapService`).
- `instances/` — Resolves a project's instance groups from Nx tags and hands them to core's discovery, giving each instance to the deepest project around it and naming those no target checks (`InstancesService`).
- `options/` — Narrows the untyped options object Nx hands a plugin (`OptionsService`).
- `paths/` — Decides where a generator writes, by reading the workspace it writes into (`PathsService`). `paths/modules/patterns/` matches directories against the patterns a generator's instances use (`PatternsService`).
- `plugin/` — The plugin's whole surface: infer targets, generate, validate (`PluginService`). `plugin/modules/cache-inputs/` lists what a cached validation depends on: the configuration, what it imports, the templates, the emitted plugin and the one expected, and every instance file, never only those Nx is thought to miss (`CacheInputsService`); whatever the executor comes to read belongs there too, and it refuses a cached target without these inputs. `plugin/modules/projects/` finds the workspace's projects as Nx does and merges each one's `project.json` and `package.json` (`ProjectsService`).
- `scope/` — Reads an instance group as Nx resolves it (`ScopeService`).

## Test

```bash
nx run conformetry-nx:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
