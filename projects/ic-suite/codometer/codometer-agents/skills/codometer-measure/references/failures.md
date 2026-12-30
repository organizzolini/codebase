# Acting on a codometer failure

A `--check` run reports three kinds of finding, and each calls for a different
response. Read which one occurred rather than reacting to "the check failed."
A breach and staleness are separate findings even from one run: never read one
as a symptom of the other.

## A breach

A metric went past a limit declared for it. The report names the metric, the
limit's value, and its severity. `warn` prints and leaves the exit code alone;
`fail` exits `1`, and only where `--check limits` or `--check weigh` asked for
a gate. A bare run measuring the same breach reports nothing wrong.

**A breach is a finding about the code, never an invitation to raise the
limit's `value` or relax a budget.** The limit keeps a promise about the
codebase's shape; loosening it in the change that broke the promise erases the
evidence the check exists to produce. Reduce what is measured instead:

- **Size**: shrink the input's own output (trim a dependency, split a bundle,
  delete dead code). A size larger than the code explains usually means the
  input measures more than it should; see
  [configuration.md](configuration.md#inputs).
- **Convention count** (too many or too few): the count is usually accurate.
  Fix the code the counter watches, not the counter.
- **Comment budget**: `instances` names a file and line per breaching block.
  Condense the block, or move the detail into documentation with room for it.
  Check which reader measured it first: shell, TOML, SQL, and HCL use a line
  scanner that reads a comment marker inside a string as a comment.
- **`could not measure Python`**: the message says why. When the interpreter
  could not start, set `python: { command }` in the configuration, such as
  `uv run python`. A script named there must pass on its arguments, which begin
  with `-c`.
- **Tree ceiling**: names a directory. For breadth, nest the parts under the
  unit that uses them, or extract a package, never a topic folder, and never
  raise the ceiling to pass. See [tree-ceilings.md](counters/tree-ceilings.md).
  For depth, flatten the subtree or lift a nested part out as its own module.
  Use `exclude` only for a directory nobody arranges by hand (vendored code,
  generated migrations), and say why beside it.
- **An unbudgeted language is not a breach.** Blocks in a language no `comment`
  selector names run with no budget; that is a missing declaration, not a tool
  false negative.

If a limit was wrong as a standing decision, rather than because of this
change, edit it deliberately and explain it on its own, never as a side effect
of passing one check.

## Staleness

`--check reports` compares a committed report with a fresh measurement and
fails when they disagree, with or without any limit. Two causes:

- **The code changed** and the report was never re-measured. Regenerate it with
  `--output-json` or `--output-markdown`; a stale report means regenerate, not
  edit by hand.
- **The runtime changed.** Compressed sizes depend on the Node release's
  bundled zlib, so a report written on one Node and checked on another reads
  stale with no source change. Check on the runtime the repository pins before
  concluding the source moved.

## A run that failed outright

The run could not finish; each cause is collected into `failures` in the
report rather than folded into a metric.

- **A limit bound to nothing.** The metric path names no measurement: it is
  misspelled, names an analysis its input never ran, or is ambiguous between
  two inputs. Fix the path; see
  [limits.md](limits.md).
- **An input matched no files while carrying a limit.** Declaring a limit
  asserts the files exist, so the glob stopped matching or the build that
  produces them never ran. Check the build before touching the configuration.
  `--check limits` measures only the source tree and needs no build;
  `--check weigh` gates compiled inputs and fails until the build has run. An
  input nobody limited that matches nothing is unremarkable.
- **The configuration was rejected at load.** Typical reasons: a missing
  `format`, two `outputs` of one type, a custom statistic naming none of
  `patterns`, `symbols`, `comment`, or `tree`, or an output selecting a
  `custom` label never declared. A configuration exporting a function is not
  recognized and falls back to an empty one, which then fails on the missing
  `format` rather than naming the real cause. A run with no `--config` is
  refused before measuring. Fix the configuration, not the command line.

Every failure in one run is reported together, so a report naming three is
three things to fix, not one flaky run to retry.

## Flag mistakes that read like failures

- An `--output-*` flag beside `--check reports` is refused: nothing can be
  stale in a report the same run wrote. Drop one of the two.
- `--inputs [globs...]` replaces every configured input for one run and is
  refused beside `--check limits` or `--check weigh`, since no limit is written
  against raw globs.
- `measure` has no `--directory`; a run measures the working directory. Only
  the `configuration` subcommand accepts `-d, --directory`, to list what a
  directory's configuration resolves to.
