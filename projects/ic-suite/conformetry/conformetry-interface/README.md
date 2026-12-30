# 👔 Conformetry Interface

[![npm](https://img.shields.io/npm/v/@conformetry/interface?logo=npm&label=npm)](https://www.npmjs.com/package/@conformetry/interface)

The shared contract every other [Conformetry](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/conformetry/conformetry-cli/README.md)
package builds on. It is the contracts leaf of the six-package shape: `input`,
`output`, `core`, `cli`, and `nx` all import it, and it imports none of them.
Its only runtime values are constants and the error classes a user sees, plus a
placeholder `ConformetryInterfaceService` and `ConformetryInterfaceModule` that
carry no behavior. Importing a result type from here therefore drags nothing
behind it.

**What belongs here.** A type or value goes in this package only if a user meets it: what they write (the config shape, hook signatures), what they are handed (hook arguments, the JSON result shape, verdicts), or what they see (anchor markers, check names, format names, error classes). Every other type lives in the lowest package that uses it.

```bash
npm install --save-dev @conformetry/interface
```

## What it owns

| File                                 | Responsibility                                                                                                                                                                                              |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conformetry-interface.types.ts`     | The configuration and generator shapes, the structured `ConformetryDifference` and its unions, the file results a report prints, the inventory shapes (templates, instances, pairings), and `InstanceScore` |
| `conformetry-interface.constants.ts` | `DEFAULT_ERROR_WEIGHT`, `PERFECT_SCORE`, and the errors a user is refused with: `InputError`, `ConfigurationPathRequiredError`, `MissingTemplateError`, `UnknownConfigurationFileTypeError`                 |

The behavior these types describe lives above them. The difference and scoring
primitives, the file-existence pass, and every per-format validator, and the
envelope that wraps a validator, are in
[`@conformetry/core`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/conformetry/conformetry-core/README.md); rendering is in
[`@conformetry/output`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/conformetry/conformetry-output/README.md).

"Language" here means a validator for one file format — TypeScript, JSON,
markdown, Python. The word "plugin" is reserved for the Nx plugin in
[`@conformetry/nx`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/conformetry/conformetry-nx/README.md), and is deliberately not used
for these.

## Writing a language validator

A validator supplies a descriptor and a single-document comparison. The
`ConformetryLanguageValidator` contract, with the document and result shapes it
speaks, lives in [`@conformetry/core`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/conformetry/conformetry-core/README.md), beside
the validators that implement it: no user writes one, so it is not part of this
package. Extension filtering, grouping differences under their file, and
assembling the result are handled once by `RunnerService`, so a validator
contains only its comparison logic.

## Weight and score

A validator reports how much the template asked for alongside what it found.
`totalWeight` counts every requirement the comparison weighed — conforming ones
included, because leaving them out would score an instance only against the
parts of itself that are already wrong.

Each difference may carry a `weight`, defaulting to 1. It says how many
requirements that one finding stands in for: a validator reports a missing
class once, however many members it held, so weighing the finding by its
subtree is what keeps deleting a class from costing the same as deleting an
import. No per-kind weight table is needed — a class is worth more because it
contains more.

```text
score = (totalWeight - sum(difference.weight ?? 1)) / totalWeight
```

`ScoringService`, in `@conformetry/core`, owns that arithmetic, including
the two cases worth getting right once: the default weight of a finding that
declares none, and an empty template whose denominator is zero and which
therefore conforms perfectly.

[`@conformetry/core`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/conformetry/conformetry-core/README.md) drives the
registered validators; they are never responsible for discovering files or
loading configuration.

## Structured differences

Differences carry the location on both sides — instance and template — along
with the expected value and a concrete `fix`. That last field is the point:
reports are meant to be actionable by whoever, or whatever, has to make the
file conform. Prefer populating `instanceLine`/`templateLine` (or
`instancePath` for document formats) over folding a location into the message.

## Exports

Values: `ConfigurationPathRequiredError`, `DEFAULT_ERROR_WEIGHT`, `InputError`,
`MissingTemplateError`, `PERFECT_SCORE`, `UnknownConfigurationFileTypeError`,
`ConformetryInterfaceModule` and `ConformetryInterfaceService`. Types:
`ConformetryDifference`, `ConformetryDifferenceLanguage`,
`ConformetryDifferenceType`, `DirectoryEntry`, `FileSystemAdapter`,
`GeneratorDefinition`, `GeneratorHook`, `GeneratorHookContext`,
`GeneratorHooks`, `InstanceScore`, `InventoriedInstance`, `InventoriedPairing`,
`InventoriedTemplate`, and `ValidationFileResult`, among others.

## License

MIT, see [LICENSE](https://github.com/Organizzolini/codebase/blob/main/LICENSE).
