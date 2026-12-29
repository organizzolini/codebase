# 👔 Conformetry Core

[![npm](https://img.shields.io/npm/v/@conformetry/core?logo=npm&label=npm)](https://www.npmjs.com/package/@conformetry/core)

All of [Conformetry](../conformetry-cli/README.md)'s analysis in one package:
it renders templates into files, compares every file type against its
template, and orchestrates the validation run that ties the two together.

```bash
npm install --save-dev @conformetry/core
```

## Modules

| Module        | Responsibility                                                                                                                                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `generation/` | `GenerationService` walks a template tree, renders every path and file, runs the `preGenerate` and `postGenerate` hooks, and writes the result.                                                                                    |
| `languages/`  | One comparison engine per file family (`json`, `markdown`, `python`, `text`, `typescript`, `jupyter`), plus file-existence checks, scoring, and the structured differences they report.                                            |
| `run/`        | `RunService` is the whole run: it resolves the configuration, narrows templates and instances, generates, validates, and lists, rendering through `@conformetry/output`. Hosts only parse options, print, log, and set exit codes. |
| `validation/` | Matches instances to templates, checks declared files exist, routes each document to the validator that claims its extension, and deduplicates and scores the findings.                                                            |

Python files are compared through the interpreter's own `ast` module, by the
bridge in `src/python/`. `python: { command, workingDirectory }` says how the
interpreter is started: `python3` in the current directory when left out.

## Usage

```ts
import { ValidationService } from "@conformetry/core";

const result = validationService.validate({
  instances, // from the caller's discovery step
  templates,
  languageNames: ["typescript"], // optional filter
  threshold: 0.9, // optional run-level conformance floor
});
// → { ok, fileResults, checkedPaths, scores, unmatched }
```

Instances arrive from the caller as plain paths and groups: this package
expands globs, but does not scan the workspace for `project.json` files or infer
scope from generator names, so it stays independent of any one repository's
layout. `InstanceDiscoveryService.findGroupInstances` expands groups inside a
folder, and `TemplateDiscoveryService.assertTemplatesExist` refuses a missing
template, so every host resolves instances by the same rules.

## Exports

The union of the three modules' public surface: the generation, languages, and
validation modules and services, the runner, the scoring constants, and the
types their signatures use.

## Test

```bash
nx run conformetry-core:vitest
```

## License

MIT — see [LICENSE](../../../../LICENSE).

## 👔 Conformetry

This project was generated from the [nestjs-service-project](../../configuration/conformetry-templates/nestjs-service-project) conformetry template.
