---
name: conformetry-validate
description: "Run a conformetry conformance check and fix its report; define instances and thresholds. Use when conformetry-validate fails."
license: MIT
---

# Checking conformance and fixing differences

Conformance measures an **instance** — generated code on disk — against the
**template** it came from. A **difference** is something the template declares
that the instance lacks.

## The one rule that governs every language

**The instance must carry everything its template declares. Anything it adds is
never a difference.**

Extra declarations, extra keys, extra lines, extra files, reordered class
members: all fine. So the fix for a difference is almost always to **add what is
missing**, never to delete what is extra. An agent that starts removing content
to make a file conform is working against the mechanism.

Implement freely inside generated files. A TypeScript function body is compared
only for the statements the template itself puts there, and a Python function
body is not compared at all.

## Running it

Per project, or across the workspace:

```bash
nx run <project>:conformetry-validate
nx run-many --targets=conformetry-validate
```

Without Nx, the command-line host does the same, given `--config <path>` — the
flag is required and no default file is assumed:

```bash
conformetry validate --config configuration/ic-suite/conformetry.config.ts
```

In Nx the path comes from the `configurationPath` option of the `@conformetry/nx`
plugin in `nx.json`. A run with no path is refused with a
`ConfigurationPathRequiredError`.

Under Nx, a run also refuses while the emitted plugin is stale (fix: `nx sync`)
or a generator's template folder does not exist.

Both accept a language filter, and the command-line host also accepts a one-off
glob override in place of the configured instances and a `--templates` filter
naming which templates to measure against. The language names are `typescript`,
`markdown`, `python`, `json`, `jupyter`, and `text`; the Nx executor takes them
as `languages`. Narrowing is for iterating; let the full run be the gate.

```bash
conformetry validate --config configuration/ic-suite/conformetry.config.ts --templates nestjs-service-module
conformetry validate --config configuration/ic-suite/conformetry.config.ts --templates nestjs-service-module --languages typescript
```

`--templates` and `--instances` narrow opposite halves of the pairing and the
run is their intersection — neither overrides the other. Naming a template that
does not exist is refused with the real names listed, and a selection matching
no instances is reported as _"no instances belong to …"_ rather than as a clean
report, so a typo cannot read as a pass.

**A template whose instance groups carry `tags` cannot be located by the
command-line host**, so it can report nothing to check while
`nx run <project>:conformetry-validate` checks plenty. Use the Nx targets, or
pass `--instances` with the paths (see
[references/instances.md](references/instances.md)).

**An agent shell is not a terminal**, so omitting `--templates` validates every
template and never waits on a picker; `--templates all` says the same, and `all`
cannot name a template.

## Reading a report

A clean run prints `All checked files conform.` A report with differences opens
with a score summary when anything scored below a perfect match, then lists each
file with its own requirements-met fraction, the instance and template it
compared, and every difference with a suggested fix:

```text
  1. file: orders.service.ts — 13/14 requirements met (92.9%)
     Instance: packages/widgets/src/modules/orders/orders.service.ts
     Template: configuration/ic-suite/conformetry-templates/nestjs-service-module/…

     1. Missing Decorator "Injectable"
        Instance: Line 12, Column 1
        Template: Line 8, Column 1
        Fix     : Add the missing Decorator "Injectable" to the instance file.
```

**Read the `Fix` line before inventing a remedy**: each difference carries one
naming the specific construct. Some print `Expected` and `Actual`, and a `Weight`
when one finding stands in for many requirements. Locations are 1-based; JSON
differences report a path such as `scripts.build[0]` instead.

For what a difference means in a particular file type — why a string literal is
required verbatim, why a heading is pinned to its level, why a function body is
free — see [references/languages.md](references/languages.md).

## The kinds of difference, and what each asks of you

**A missing file or directory.** Checked before any content comparison, and a
missing _directory_ suppresses reporting for the files inside it. So create the
directory, re-run, and expect a new batch naming its contents. That is the check
working, not a regression.

**A missing declaration or comment.** Add it. Comments are compared as an ordered
subsequence, so a section marker in the wrong position reads as missing even
though the text is present.

**`Could not infer {{…}}: no instance node aligned with the template text that
uses it`** — the template uses a placeholder no substitution supplies, and no
instance node lined up with the template text around it, so validation could
not read its value. The instance fails at any threshold; its other findings are
still reported. Either restore that template text in the instance, with the
real value in the placeholder's place, or supply the value in the instance
group's `substitutions`. When the value _was_ read, a later use that disagrees
with it shows up as an ordinary difference instead — fix whichever occurrence is
wrong. The `conformetry-generate` skill explains how the value is read.

**An unmatched instance** — no template explains this path: it is not generated
code and should not be in the instance globs, or it has drifted past
recognition. It fails at any threshold.

**An ambiguous instance** — two templates fit equally well and only partially.
Give the templates distinguishing files, or narrow the glob.

Those last two are attribution failures rather than content failures, and they
are the hardest to act on from the report alone. Diagnose them by asking which
templates explain the path:

```bash
conformetry templates --config configuration/ic-suite/conformetry.config.ts --instances packages/widgets/src/modules/orders
```

```text
  nestjs-service-module (nsm)
    Instances:
      packages/widgets/src/modules/orders 5/5 files 100%
  nestjs-command-module (ncm)
    Instances:
      packages/widgets/src/modules/orders 3/5 files 60%
```

**Every template that explains the path is listed, not just the winner.** Read it
as a ranking: an expected template sitting low means its files are not where the
instance has them.

The complement asks the other direction — what generated code exists, and what
each piece answers to:

```bash
conformetry instances --config configuration/ic-suite/conformetry.config.ts
conformetry instances --config configuration/ic-suite/conformetry.config.ts --templates nestjs-service-module
```

Each path it prints is usable as `--instances` above, and `--templates` lists
every instance a template change would affect. Both accept `--json`.
[references/template-matching.md](references/template-matching.md) explains how
attribution works.

## Three behaviors that look like bugs and are not

**A second run can report new differences after you fixed everything.** Only the
smallest matching template's requirements are reported per file. Once those are
satisfied, requirements unique to a larger template surface. Iterate until clean
rather than treating the second report as a regression.

**A missing Python interpreter is reported as a difference, not a crash.** Install
`python3`; do not change the template.

**Nothing is fixed automatically.** There is no autofix; `--threshold` only
changes what passes. Remediation is editing the instance by hand or regenerating
it, and regeneration overwrites unconditionally.

## Editing or regenerating

Edit the instance: nearly always right. Regenerate only when it has drifted so
far that reconstructing it is worse, and after reading what will be destroyed.

## Defining instances and thresholds

Which paths are instances, how tags select projects, `exclude`, `substitutions`,
and the conformance `threshold` are covered in
[references/instances.md](references/instances.md). The report prints a
`Conformance scores:` summary above the differences, listing each instance below
a perfect match and whether it met its threshold. The default threshold is `1`,
and lowering one permits drift without hiding it. **Never exclude or loosen an
instance to pass; raise it to the user.**

## Before claiming the work is done

Run a clean conformance check after generating, after editing generated files,
and before saying an implementation is finished.

## Reproducing a difference in a sandbox

The `conformetry-examples` package carries one deliberately broken instance per
kind of difference: `drift-catalogue` (missing file, directory, export, comment,
renamed class), `structural-not-textual`, `scoring-thresholds`,
`ambiguous-attribution`, and `failure-modes`. The broken instances are broken on
purpose; do not repair them.
