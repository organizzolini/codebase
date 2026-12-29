# conformetry-interface

The contracts leaf of the conformetry package graph: the configuration and generator shapes, the structured `ConformetryDifference` and the file results the report prints, the inventory shapes, `InstanceScore`, the constants, and the errors a user is refused with. Keep it to types, constants, and error classes. It depends on no other workspace package.

## Modules

- `conformetry-interface/` — `conformetry-interface.types.ts` declares `ConformetryConfiguration`, `ConformetryGeneratorDefinition`, `ConformetryInstanceGroup`, `ConformetryPythonOptions`, `ConformetryDifference`, `FileSystemAdapter`, `GeneratorDefinition`, and the inventory types; `src/index.ts` re-exports them.

`ConformetryInterfaceService` and `ConformetryInterfaceModule` are placeholders, empty on purpose: the package template carries them, and nothing imports them.
