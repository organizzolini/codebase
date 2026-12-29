# Reading a report and the kinds of difference

A clean run prints `All checked files conform.` One ending in _"so nothing was
checked"_ found no instance, or no file in the `--languages` asked for, and is no
pass. A report with differences opens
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
free — see [languages.md](languages.md).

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

**A file that could not be compared** — Python did not run, or the file or its
template does not parse. The score reads `not wholly checked` and the instance
fails at any threshold. Fix the interpreter or the syntax, then re-run.

**An unmatched instance** — no template explains this path: it is not generated
code and should not be in the instance globs, or it has drifted past
recognition. It fails at any threshold.

**An ambiguous instance** — two templates fit equally well and only partially.
Give the templates distinguishing files, or narrow the glob.

## Diagnosing attribution

The last two are attribution failures rather than content failures, and they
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
[template-matching.md](template-matching.md) explains how attribution works.
