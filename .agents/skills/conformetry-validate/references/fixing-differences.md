# Fixing differences

## Three behaviors that look like bugs and are not

**A second run can report new differences after you fixed everything.** Only the
smallest matching template's requirements are reported per file. Once those are
satisfied, requirements unique to a larger template surface. Iterate until clean
rather than treating the second report as a regression.

**A missing Python interpreter is reported as a difference, not a crash**, and
no threshold lets it pass. Install
`python3`, or name another command in the configuration's `python: { command }`;
do not change the template.

**Nothing is fixed automatically.** There is no autofix; `--threshold` only
changes what passes. Remediation is editing the instance by hand or regenerating
it, and regeneration overwrites unconditionally.

## Editing or regenerating

Edit the instance: nearly always right. Regenerate only when it has drifted so
far that reconstructing it is worth more than what it holds, and after reading
what will be destroyed.

## Thresholds

The report prints a `Conformance scores:` summary above the differences, listing
each instance below a perfect match and whether it met its threshold. The default
threshold is `1`, and lowering one permits drift without hiding it. Instance
groups, tags, `exclude`, and `substitutions` are in [instances.md](instances.md).
**Never exclude or loosen an instance to pass; raise it to the user.**

## Reproducing a difference in a sandbox

The `conformetry-examples` package carries one deliberately broken instance per
kind of difference: `drift-catalogue` (missing file, directory, export, comment,
renamed class), `structural-not-textual`, `scoring-thresholds`,
`ambiguous-attribution`, and `failure-modes`. The broken instances are broken on
purpose; do not repair them.
