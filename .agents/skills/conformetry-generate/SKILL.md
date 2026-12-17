---
name: conformetry-generate
description: "Scaffold code with a conformetry generator, or add or change a generator or its template. Use when adding a module, component, service, or package."
license: MIT
---

# Generating with conformetry

Conformetry generators render a **template** — an ordinary folder of ordinary
files — into an **instance** on disk. The same template is then the standard the
instance is measured against, so generating is not a convenience. Code written
by hand in a shape a template already describes starts life failing conformance.

## Before you write a file by hand, check for a generator

A generator name you guess at is rejected, so read the registry:

```bash
conformetry templates --config configuration/ic-suite/conformetry.config.ts
nx list conformetry
```

Every `conformetry` command requires `--config <path>`; no default file is
assumed. In Nx the emitted plugin answers the same question, and the
`configurationPath` option of the `@conformetry/nx` plugin in `nx.json` supplies
the path. Both read the live configuration, so never cache the output in a note.

## Generation overwrites, unconditionally

There is no existence check, skip-if-exists, merge, or conflict detection. Every
template file is rendered over whatever is there.

**Never point a generator at a path that already holds work you want.** To
change an existing instance, edit it. Regenerate only to discard what is there,
after reading what will be replaced. The Nx path writes through a `Tree`, so
`--dry-run` is honest:

```bash
nx g conformetry:<generator> --name=<name> --project=<project> --dry-run
```

## The two entrypoints

|               | Nx plugin                           | Command-line host                                                           |
| ------------- | ----------------------------------- | --------------------------------------------------------------------------- |
| Invocation    | `nx g conformetry:<name>`           | `conformetry generate --config <path> --template <name> --directory <path>` |
| Inputs        | required unless marked optional     | required unless marked optional                                             |
| Missing input | prompts at a terminal, else refuses | prompts at a terminal, else refuses naming the flag                         |
| Destination   | resolved from the workspace         | `--directory` required, no default                                          |
| Nesting       | `parent` input, with `project`      | `--parent <name>`, with `--directory` as the scope root to search           |

- **Pass every input explicitly**, plus `--template` and `--directory` at the
  command line. An agent shell is not a terminal, so nothing is prompted: a
  missing input is a hard error naming the flag, never a silent default.
- **The flag is `--template`, not `--generator`**; the old flag is refused by
  name. Names are full, with no short aliases.
- **An optional input** is a zod `.optional()` field in `defineInputs`, which
  writes `optional: true` on its definition. The Nx schema leaves it out of
  `required`, the command line neither demands nor prompts for it, and a
  template that names it renders empty when nobody supplied it (`parent` is one).
- A placeholder that is not a declared input, and that nobody supplied, is
  refused with `MissingSubstitutionError`.

## Where the output lands

On the Nx path, first match wins:

1. An explicit `--directory`. If the generator's untagged instance globs hold a
   wildcard, a directory outside them is refused.
2. No `project` input: a new project, placed by its `type` input beside projects
   of that type, else by the first untagged instance glob, else refused.
3. A `parent` input: a new unit nested under an existing one, in
   `<parent>/<scope folder>/`. See [Generating under a parent](#generating-under-a-parent).
4. A `module` input: that existing module, an instance or a folder of that name
   inside any folder named like the generator's scoped directory, at any depth.
   An unknown module is an error.
5. The generator's own scoped directory, from its first tagged pattern.
6. The directory already holding the most instances of that generator.
7. The project root.

Steps 5 and 6 are why a generator usually needs no destination. On the
command-line host only `--directory` applies: the parent folder, so a template
that produces a folder lands in a child of it.

End a path-valued flag (`--directory`, `--type`, `--workspaceRelativePrefix`)
with a trailing slash. The generator concatenates it with the name, so a
missing slash glues the folder and the name into one segment.

## After generating

1. **Check conformance.** A generated instance conforms by construction, so a
   difference means the destination was wrong, an input was empty, or you
   overwrote something. See the `conformetry-validate` skill.
2. **Implement inside the generated files.** Do not build a parallel structure
   beside them. The template's section comments and declarations are the
   contract; adding is always allowed, removing is what breaks. A generated
   file the project does not use stays anyway, because `conformetry-validate`
   requires every file the generator emits.

## Generating under a parent

Modules, components and hooks nest the same way: `<kind>/<name>/<kind>/<child>`.
Name the existing unit, and the new one lands in its `<kind>/` folder. The kind
comes from the generator's first instance pattern, so a hook generator whose
pattern is `src/components/**/hooks/use-*` writes to `hooks/` inside a component.

- **Nx plugin:** pass `parent: <unit>` beside `project`. The unit is searched
  for under the generator's scoped directory, such as `src/components`.
- **Command line:** pass `--parent <unit>`, and `--directory <scope root>` names
  the folder to search, such as `projects/x/src/components`. Without `--parent`,
  `--directory` is the destination as before.

Both entry points write the same tree: `parent: "events-calendar"` writes
`src/components/events-calendar/components/<name>/` with a component generator
and `src/components/events-calendar/hooks/<name>/` with a hook generator. The
parent sits directly in the scope root, or at any depth in a folder named like
the scope root or the new unit's kind. An unknown parent is an
error naming the scope root, and a name matching two units is an error listing
both paths: pass the generator a parent that is unique.

## When a generator or template must change

Adding a generator is a configuration change, not a code change. Changing a
template is rarer and heavier: **every instance is measured against it, so an
edit is a refactor of all existing instances in the same change.** Never edit a
template to make one instance pass; fix the instance. Never ignore or exclude an
instance to pass a check; raise it to the user.

- [references/templates.md](references/templates.md) — the configuration, a
  generator's inputs and hooks, and refreshing the emitted plugin.
- [references/placeholders.md](references/placeholders.md) — writing a template:
  folder layout, placeholders, case variants, and free values.
- [references/languages.md](references/languages.md) — what a template can
  declare in each file type, and what that pins in every instance.

Under Nx, run `nx sync` after any configuration change: the plugin's generate
and validate runs refuse while the emitted plugin is stale.

## Reproducing it in a sandbox

The `conformetry-examples` package holds self-contained examples, each with a
configuration, template, instances, and command. Run `hello-template` (the
smallest generator, generated then validated) and `case-variants` (every derived
case variant) before scaffolding something unfamiliar.
