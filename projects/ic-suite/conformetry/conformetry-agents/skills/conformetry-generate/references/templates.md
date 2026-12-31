# Configuring generators and writing templates

A **generator** pairs a name with a **template** folder and the inputs needed to
render it. The template folder is the whole definition; nothing registers its
files. The configuration default-exports `{ generators: [...] }`, one entry per
generator, and optionally `python: { command: "uv run python" }`, the command
that checks Python files (`python3` by default).

| Field          | Required | Meaning                                                      |
| -------------- | -------- | ------------------------------------------------------------ |
| `name`         | yes      | How the generator is invoked                                 |
| `templatePath` | yes      | Template folder, relative to the workspace root              |
| `inputs`       | no       | Values the template renders with, as JSON Schema fragments   |
| `description`  | no       | Shown when generators are listed                             |
| `hooks`        | no       | `preGenerate` and `postGenerate`; see [Hooks](#hooks)        |
| `instances`    | no       | Where its output lives; see the `conformetry-validate` skill |
| `threshold`    | no       | Lowest conformance score its instances may have; same skill  |

Unknown keys on a generator or under `hooks` are **rejected** (`aliases` was
removed), but a misspelled key inside an instance group is not, so check those
by their effect. Confirm an entry took effect with `conformetry templates
--config <path>`. A generator with neither `inputs` nor `instances` is legal: a
fixed template nothing validates.

**Four collisions refuse to load:** two generators sharing a `name`; two naming
the same `templatePath` (validation could not attribute an instance); a `name`
that is empty or holds a path separator (it becomes a filename in the emitted
plugin); a `name` of `all` (reserved: `validate --templates all` means every
template).

## Inputs

Each input is a JSON Schema fragment. The command-line host honors these keys;
the Nx plugin hands the whole fragment to Nx as the schema:

| Key                       | Effect                                                |
| ------------------------- | ----------------------------------------------------- |
| `description`             | The prompt text                                       |
| `enum`                    | Turns the prompt into a list, and restricts the value |
| `minLength` / `maxLength` | Length validation                                     |
| `pattern`                 | Tested as a unicode regular expression                |

Under Nx `project`, `module`, `type`, and `directory` steer where output lands,
and a `project` input on a generator with tagged groups becomes a project
picker. `config`, `help`, `instancePath`, and `template` are reserved. `name` is
not reserved.

## Hooks

`preGenerate` runs before anything is written (empty `generatedFilePaths`; throw
to refuse). `postGenerate` runs after rendering, before formatting, with the
sorted `generatedFilePaths`. JSON cannot hold a function, so hooks need a
JavaScript or TypeScript configuration, typed with `GeneratorHookContext` from
`@conformetry/input`. Three rules keep a hook correct under both hosts:

- **Write through `context.filesystem`, never `node:fs`**, so Nx `--dry-run` and
  failed runs stay clean.
- **Pass it absolute paths inside the workspace**, built from
  `context.configurationDirectoryPath`.
- **Push each path you wrote onto `context.generatedFilePaths`** so the host
  formats and reports it.

On the command line a throwing `postGenerate` leaves the rendered files on disk.

## Writing a template

Folder layout, placeholders, case variants, section tags, and free values are in
[placeholders.md](placeholders.md).

## After changing the configuration

The Nx generator namespace is emitted from the configuration and the workspace's
projects, and generate and validate runs **refuse while it is stale**. Adding a
project whose tags a generator selects makes it stale too:

```bash
nx sync
```

A generator naming a template folder that does not exist fails too: fix
`templatePath` or create the folder. A dependency install only warns when
emission fails, so a warning there is real.

Every `conformetry` command requires `--config <path>`; a run without it fails
with `ConfigurationPathRequiredError`.
