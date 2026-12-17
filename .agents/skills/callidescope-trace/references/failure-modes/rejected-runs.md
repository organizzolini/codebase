# Rejected and empty runs

Runs that never produced a verdict on the code: a rejected command line, a
refused project configuration, an unreadable project, or nothing traced.

## A rejected command line

Nothing was traced. The message lists every reason; the usual ones:

- **`--config` is missing.** Every command that loads a configuration needs it.
- **`--check` has no value, or an unrecognized one.** An empty set is refused
  because `--check "$GATES"` with the variable unset would otherwise pass
  forever. Accepted values are listed in the message.
- **`--write` combined with `--check reports`.** A report cannot be stale in
  the run that wrote it. Run them separately.
- **A destination flag with no verb.** `--json`, `--markdown`, and `--mermaid`
  say where a report goes; add `--write` or `--check reports`.
- **A flag overriding something nobody declared.** Destination and limit flags
  only change a declared value. Declare the `write.*` or limit in the
  configuration first, then override it.
- **`--format` with an unknown value.** It takes `markdown`, `mermaid`, or
  `json`.
- **`depth` or `breadth` with no address.** At a terminal outside CI they
  prompt; in a script or CI job a missing address is a rejection.

## A refused project configuration

The workspace configuration file, or the file at `projectConfigurationPath`
under a traced project's root, was missing or refused. Nothing was printed or written. `limits` prints the same
failures under the same headline.

**No workspace configuration file.** `Configuration file not found: <path>` or
`Unknown configuration file type: <path>`: nothing was read. Point `--config`
at an existing configuration file of a supported type.

**No project file at all.** Every traced project needs one. Add it at the configured
path, spreading `projectDefaults` and overriding what it means to:

```ts
import { projectDefaults } from "../../configuration/callidescope.config.js";

export default { ...projectDefaults };
```

The import path is illustrative; write it relative to the project. A file
overriding nothing still states that the project takes every default.

**Unreadable or incomplete.** `Failed to read the callidescope configuration
for <project> at <path>: <reason>`. The schema names the field: a missing
`entryPoints`, `exclude`, `limits`, or `write` member, a limit that is not a
positive integer, a non-string address. Every field is required, so spread
`projectDefaults` first.

**A field only the workspace may set.** `<project> sets <field>, which only the
workspace configuration may set.` Either the project spread the workspace's
default export (spread `projectDefaults` instead), or the field is genuinely
workspace-level (`directories`, `excludeFrom`, `excludeCallees`, `write.json`)
and has no per-project form.

**A declared address that is unresolved, ambiguous, or malformed.**

- _Resolves to nothing_: the callable was renamed, moved, or excluded. Correct
  or delete the address. **Do not silence it**: a rename that silently dropped
  a declared root would loosen a gate in a commit nobody checks. If the address
  is right but outside what the run traced, the scope is the problem.
- _Matches more than one declaration_: the message lists candidates as
  addresses; copy one (`<address>:<line>`). Two declarations on one line
  cannot be told apart that way; rename one or name another callable.
- _Malformed_: usually a bare path, a bare name, or a path separator where
  `#` belongs. The form is `src/foo.service.ts#FooService.bar`, optionally
  `:<line>`.

All unresolved addresses are collected before refusing, so fix them as a set.

**A misspelled key** fails as unrecognized rather than being kept. If a limit
still seems ignored after the schema passed, ask what it resolved to:

```bash
npx callidescope limits --config callidescope.config.ts
```

A project's `exclude` goes quiet when written workspace-relative: globs are
anchored to the project root, so write `src/generated/**`, not
`packages/thing/src/generated/**`. Noise spanning projects belongs in the
run's own `exclude`.

## A project it could not read

A project's tsconfig is missing or did not parse, and the run stopped, so a
partial graph never publishes depths measured through a workspace missing a
project. The message carries the path and the compiler's diagnostic.

- **Broken by accident**: fix it.
- **Broken on purpose** (a committed fixture): exclude the project by adding
  its directory to an `excludeFrom` file or an `exclude` glob. Exclusions apply
  before the tsconfig is opened; excluding the project's files does not.

## A run that traced nothing

The run failed on its own emptiness; it is never a clean result.

1. **Is the code excluded?** `exclude` is additive to built-in defaults, and
   `excludeFrom` files are easy to forget.
2. **Is `--directories` pointed correctly?** It takes paths holding a tsconfig
   at `projectTsconfigPath`, not project names.

A run that traced real code and found no stacks is the normal clean outcome.
