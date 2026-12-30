# Running codometer

## One directory at a time

**Codometer measures one directory and knows nothing about workspaces, task
runners, or project graphs.** Pointed at a project, it measures that project's
own sources and whatever inputs its configuration declares — nothing else, and
nothing about sibling projects. There is no `--directory`: a run always
measures the process's working directory, with no per-invocation override.

```bash
cd packages/widgets && codometer --config codometer.config.ts --check limits
```

Do not assume it takes a project name, a package name, or anything a task
runner would resolve. If a workspace runs it per project, that iteration is the
runner's job, not codometer's. `--inputs [globs...]` narrows a single run to
exactly the globs given, running only `language` analysis over them, with no
configured input — not even the built-in `codebase` one — active. It is
refused beside `--check limits` or `--check weigh`, since no limit is written
against raw globs. A gate that must run before any build needs no such
narrowing: `--check limits` alone measures only the source tree.

Directories may also be named as arguments, as in
`codometer --config codometer.config.ts a b`. Each is measured as a run started
inside it would be, with `--config` read there, from one process; with more than
one, a JSON verdict line per directory follows the runs, and the exit code says
only that some directory failed.

## Naming the configuration

**`--config <path>` is required.** Codometer never searches for a configuration
file and has no default one: a run without the flag is refused with an error
naming it. The named file answers alone — nothing from any other file is folded
into it — and a relative path is resolved against the working directory alone.
A configuration file is always read as a plain object — exporting a function is
not recognized and falls back to an empty configuration.

`codometer configuration --limits --config <path>` lists every limit declared by
the configuration files beneath a directory without measuring anything, and
`codometer compare` reports on a branch, as below. To write or edit a
configuration, open [configuration.md](configuration.md).

`.gitignore` is already in force through file discovery, including the ones
above the measured folder up to the repository root — a build directory or
virtual environment pruned by an ignore file needs no exclusion naming it
again — and a measurement never invokes git, so an unversioned directory
measures the same way a repository does.

## Every flag is independent

`--output-json`, `--output-markdown`, `--check`, and `--format` are asked for
separately, and none of them turns another on:

| Invocation                                               | Writes | Fails on staleness | Fails on a breach  |
| -------------------------------------------------------- | ------ | ------------------ | ------------------ |
| `codometer --config <path>`                              | no     | no                 | no                 |
| `codometer --config <path> --check limits`               | no     | no                 | yes                |
| `codometer --config <path> --check reports`              | no     | yes                | no                 |
| `codometer --config <path> --check limits,reports`       | no     | yes                | yes                |
| `codometer --config <path> --output-json`                | yes    | no                 | no                 |
| `codometer --config <path> --output-json --check limits` | yes    | no                 | yes, after writing |

`--output-json`/`--output-markdown` passed **bare** write wherever the
resolved configuration's own output of that kind declares, and are refused
before anything is measured when the configuration names no such output —
there is then nowhere to write it. Passed **with a path**, that path is used
for this run alone, whether or not the configuration declares an output of
that kind: `codometer --config <path> --output-json report.json` writes there regardless of
what `outputs` says.

Combining an `--output-*` flag with `--check reports` is refused rather than
obeyed: nothing can be stale in the run that just wrote it. A run that both
writes and gates still produces **every** resolved output before it fails, so
the report on disk reflects the current measurement even when the run's exit
code says no.

A **breach** and **staleness** are different findings, never reported as one. A
`warn`-severity breach prints and leaves the exit code alone; a `fail`-severity
breach exits `1`, and only where `--check limits` (the source tree) or
`--check weigh` (the declared builds, such as compiled output) asked for a gate
at all. `--check limits` measures only the built-in `codebase` input and drops
the limits written against the others, so it needs no build; `--check weigh`
gates those others and does. When a check exits non-zero, open
[failures.md](failures.md) before changing anything.

```yaml
- run: npx @codometer/cli --config codometer.config.ts --check limits,reports
```

## Where output goes

What a run prints and what it writes are asked for separately. `--format json`
prints the report and `--format markdown` prints the rendered badges; a path
always names a file, never the console. Left off, `--format` falls back to the
resolved configuration's own required `format` field — never inferred from
which other flags are present.

Two file sinks — `--output-json [path]` and `--output-markdown [path]` —
neither of which implies the other or implies printing.

`--output-markdown` writes into a file somebody else may have written the rest
of. The block sits between two markers, named `<!-- codometer:start -->` /
`<!-- codometer:end -->` unless the configuration renames them; it is spliced
between them when they are there, appended with them when they are not, and
the file is created when it does not exist.

Every file codometer would write is excluded from what it measures, on every
run regardless of flags — a written report left in the count would be stale
the instant it landed, and a splice would move the very markdown metrics it
just wrote into.

## Listing what a branch changed

```bash
codometer compare --base main --config codometer.config.ts
```

It prints one markdown section, in this order:

1. Problems, if any: breached limits, and what could not be read or measured.
2. A row for each item created, updated, deleted or moved since the branch left
   `--base`.
3. Also changed: the files no row covers.
4. No changes: a closed fold of the types with no row, when there is a row. A
   type is left out while a file it reads is under Problems.
5. Bundle sizes that changed. They need the JSON report each project's
   configuration names in `outputs`, from a build, and `--baseline`, holding
   them at the paths named before the branch; without it only a breached size is
   reported, under Problems. Problems also names a configuration that weighs
   output and writes no JSON report, and a touched project whose sizes only the
   baseline has: build it, or name its report again. One problem naming the
   `--config` file means that it did not say, before the branch, what projects'
   configurations were called, so a baseline report may be missed.
6. The source metrics that changed, in the projects the branch touched.

On a stacked branch, give the parent branch as `--base`. `codometer compare
--base` reads both sides through git, so it needs git 2.34 or later and the
history back to that point, and leaves the index and working tree alone. It
needs no build. What counts as an item is declared in [changes.md](changes.md).

The two sides are measured at once, each in its own process. Both use the
packages installed in the checkout now, so a branch that changes dependencies
has its base measured against the new versions.

| Flag                       | Purpose                                                                   |
| -------------------------- | ------------------------------------------------------------------------- |
| `--base <ref>`             | Where the branch left: origin's default branch, else `main`, when omitted |
| `--head <ref>`             | Compare this ref, which should be the checked-out commit                  |
| `--config <path>`          | **Required.** Declares `changes`; read from where the command runs        |
| `-d, --directory <path>`   | Where the comparison runs                                                 |
| `--pull-request-url <url>` | Link every name to its file in this pull request                          |
| `--maximum-characters <n>` | Length to cut the section to where it can be; a longer one warns          |
| `--baseline <directory>`   | Saved reports from the base, for bundle sizes. Read against `--directory` |
| `--baseline-url <url>`     | The run those reports came from                                           |
| `--markdown <file>`        | Splice the section into this document, between its own markers            |
| `--output <file>`          | Write the section to this file                                            |

Without `--head`, the working tree is compared, uncommitted files included.
Project configurations and bundle reports are read from the checkout either way,
so a project configured only in the `--head` commit is reported as a problem.

It exits `0` whenever it writes the section, breaches and problems included,
and `1`, saying why, when it cannot compare: a bad flag, an unknown ref, a
configuration without `changes`, or a `changes.projects.marker` that finds no
project on either side, or none in the project whose target compares. When
nothing changed, `--output` writes an empty file.
