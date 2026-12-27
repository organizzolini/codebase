# Acting on a codependix failure

Reading which outcome occurred is most of the work. A **boundary violation**
is a real edge in real code, a **stale export** is drift, a **failure** is a
project that never produced a graph, and a run that wrote nothing is usually
none of these.

## A boundary violation

`--check boundaries` found an edge or cycle a declared rule condemns. Each
violation names the level, scope, rule, both endpoints, the charged project or
projects, and the rule's reason.

**Start from the project the failure names.** A red
`nx run <project>:codependix-measure` means a finding is charged to that project:
a forbidden edge to the project owning its source, a cycle to every project on
it. Reproduce it with the same target, or with
`codependix measure --check boundaries --projects <project> --format json --config <path>`.
A line reading "in dependency X, not failing" is a note: fix it where it lives,
in X, not in the project that printed it.

**A re-run never fixes this.** One of two things has to give:

1. **Remove the edge.** Usually right, and smaller than it looks: move a type
   into a `*.types.ts` file, invert a dependency, or lift a shared piece into a
   package both ends may reach.
2. **Change the rule**, when the rule is what is wrong. That is a deliberate
   decision written into `codependix.config.ts` with its reason, not a quiet
   widening of a selector until the run goes green.

Never narrow a selector, add an exclusion, or delete a rule purely to pass: a
gate loosened to pass no longer protects anything.

At the `nxProjects` level, an edge with no import statement behind it is an
`implicitDependencies` entry, a real project-graph edge that
`@nx/enforce-module-boundaries` cannot see. Remove the entry, or change the
rule.

## A stale `--check reports`

A configured export disagrees with a freshly built graph; the run names the
projects. **Re-run `--write`.** The graphs move with the workspace, so a
changed project graph makes every export that drew it stale: drift to refresh,
not a defect. Never hand-edit inside anchor markers (or a standalone Markdown
file: codependix owns its whole contents). Stale is not a conformetry
difference and not evidence of a missing anchor: a project never exported has
no block to compare and reports stale like any drift.

## A project that failed

Failures are collected per project and reported by name. One failing does not
stop the rest, and every graph-type pass is attempted regardless, so three
named failures are three things to fix, not one flaky run to retry.

- **File missing under `--check reports`:** `Anchor "..." not found in <path>`
  when an anchored destination's file is absent (a missing block in an
  existing file is merely stale). `--write` creates both.
- **Missing anchor block on `--write`:** not a failure. `--write` creates it at
  one of two safe places: appended as a new `## 🕸️ Codependix` section with a
  `### <Subheading>`, or as a new `### <Subheading>` at the end of an existing
  such section. It never places a block anywhere else and never duplicates the
  heading. If it landed somewhere unwanted, move the whole marker pair by hand
  once; later writes replace content in place.
- **The Nx project graph could not be built:** charged to every judged project,
  printed as "all N judged projects". One problem, not N: look at the project
  graph itself.

### A NestJS container that failed to boot

The pass explores a container in **preview mode**, registering every module and
provider without instantiating any, so no database is ever contacted. What
fails is something that throws while modules are being _registered_: a static
`forRoot` argument reading an absent variable, a top-level throw in a module
file, or a root module not exporting what the pass expects. A value-import
cycle between entity files surfaces as `Cannot access 'X' before
initialization`: a boot failure, not an `acyclic` finding.

`Could not load <project>, at <file>: <reason>` is any failure to import the
project's files. Fix the reason in that file. A project that cannot be loaded
outside its own environment can be named in `exclude`, which leaves it out of
every graph but the Nx one, on both sides of a comparison: use it for that, not
to hide a broken rule. No rule but those of the Nx level judges it then, which
`measure` says in one line naming each such project.

The failure is charged to the project whose container failed, and names the
owner of the failing class when it differs; repair goes to the owner. An
application is rooted in its `rootModules` entry; a library is rooted in a
synthetic module built from every module it defines, so a module file
that cannot be imported alone fails a library an application would not notice.

Other reasons it may give:

- **"Cannot find module" for a package of this workspace:** its manifest's
  `main` or `exports` names a `dist` that is not built. Build it, or have them,
  or a `paths` alias in the importing project's tsconfig, name its source.
- **"Cannot find module" for an installed package of nothing but types:** a
  CommonJS project imports it for a decorated class. Each file is compiled
  alone, which cannot tell a type from a value: write `import type`.
- **"needs Node.js 22.15 or newer in the 22 line, or 24 or newer":** older
  versions cannot import the modules at all. Every other level still works
  there.
- **"Cannot read properties of undefined (reading 'exports')":** early releases
  of Node.js 22 and 24, 22.15.0 and 24.0.0 among them, fail so when an ES module
  project imports a CommonJS package that requires NestJS 12. Update Node.js.
- **"it references …, which does not exist":** a tsconfig names another
  under `references` that is gone. Correct the path, or drop the entry.

**Importing a file runs it.** `NestFactory` and `CommandFactory` start nothing
while codependix imports a project, so a `main.ts` that calls them is harmless,
and modules declared beside such a call are read. Any other statement at the top
level of a file, or in a function called there, does run: a plain server started
there does start, until the command ends. What a file prints with `console.log`
lands on standard output, before the command's own JSON or Markdown: take the
result from `--json-output` or `--markdown-output` then.

`Ignored a rejection that a project's code did not handle` is a warning, not a
failure: a promise the named project's code left alone failed, such as a
connection to a database that is not there. The project was read all the same.

Not fixes: starting or seeding a database, or a TypeScript loader in
`NODE_OPTIONS`. codependix compiles the project's own modules itself, decorators
and their metadata included, under its tsconfig, so its path aliases apply.

## Rules, but no project to judge

"declares rules, but no project of the workspace …, so none was judged" fails
every judged project: no project has a graph with anything in it at that level.
Either none is a NestJS or Python project or has the file `projectTsconfigPath`
names, or those that are hold nothing. `🫙 Read a project that holds nothing to
judge` names each of the latter with the reason: no such `sourceFolder`, no
exported module, no `.py` file, or a tsconfig that names no source file. Correct
the configuration or the project's setup, or remove the level's rules.

## A green run that judged less than expected

A `--projects` or `--tags` list naming one project that exists beside one that
does not still runs and judges only the matches, logging
`🕸️ Ignored selection entries that matched no project` on stderr. Read stderr
after a green run from a typed list and fix the spelling. A selection matching
nothing at all is refused, as is a workspace where Nx finds no project.

`🕸️ Verified codependix boundaries at some levels alone` names the `unjudged`
levels, which have rules but no graph among the selected projects. An Nx target
says `Judged nothing at <levels>`. A dependency's graph does not count.
`🕸️ Judged no codependix boundary` means no rule applied at all.

## A comparison that failed

`compare` judges nothing, so a non-zero exit means it could not compare, and
the log gives the reason. "share no commit" is a shallow clone: fetch more
history, or name another `--base`. A side that could not be measured is named:
`measure` takes no ref, so check that ref out and run `measure` there.
`compare` uses the after side's configuration on both sides. An argument, a `--projects` entry
neither ref matches, and an `--output` in a missing folder are refused first.
"neither side holds a project" means Nx finds none on either ref.

## A rejected command line

The whole command line is read first, and every mistake is collected before any
is reported:

- **`--check needs a value`:** a bare `--check`. Name the set; never drop it.
- **`--check does not accept "..."`:** a name from another tool (`limits` is
  codometer's, `depth` is callidescope's). Only `reports` is shared.
- **`--write cannot be combined with --check reports`:** see SKILL.md.
- **`measure takes no arguments`:** name projects with `--projects`, and check
  names as one comma-separated `--check` value.
- The command is `codependix measure`, not bare `codependix`, and `--config <path>`
  is required.

## A `--write` that produced no files

The quietest outcome, almost never a bug: exit 0, every export reported
current, nothing written, because **nothing was configured**. A project
resolving to `"none"` is left out of results entirely, so `0` projects in the
report means codependix was configured to produce nothing. Work down:

1. **Is `--config` the file you meant?** A missing path fails loudly; the wrong
   file reads exactly like an empty one.
2. **Is `target` set?** A graph type with destinations but no `target` is
   `"none"`.
3. **Does each project have a file at `projectConfigurationPath`?** A
   configuration still using the old `defaults`/`projects` fields loads (unknown
   keys are stripped) and does nothing.
4. **Without `--projects` or `--tags`, does the configuration name an
   `include`?** It defaults to nothing. The run warns
   `🕸️ Selected no project to export` and exits zero, and `--check boundaries`
   stays green regardless because it ignores `include`. Write `include: ["**"]`
   for whole-workspace coverage.
5. **Do the projects in question escape `exclude`, and match `include`?** Under
   `--projects` or `--tags`, `include` is ignored: check that a selected project
   has an export configured and is not excluded, and remember the `workspace`
   destinations are only written without a selection. Otherwise a project must
   match `include`. Both lists match a project's Nx name and its
   workspace-relative root.
6. **Is `--directory` the workspace root?** Nx resolves the graph from the
   working directory; pointed at one project's folder, every project resolves
   underneath it and exports land wrong or fail on a missing readme.

## A rejected configuration

Validation refuses a `"both"` or `"json"` target with no `json` destination, a
`"both"` or `"markdown"` target with no `markdown` destination, and a
`markdown` destination naming neither `anchor` nor `path`. See
[configuration.md](configuration.md).

## Whose problem the graph is

An export is a description, not a verdict; only a declared rule gates. A
diagram showing a cycle or a project depending on far more than expected is a
real finding even when no rule condemns it, and the fix belongs in the code.
Read what the graph says ([reading-output.md](reading-output.md)) before changing anything.
