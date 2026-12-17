# Defining instances and the conformance threshold

An **instance** is generated code on disk. The `instances` field of a generator
declares where its instances live, as a list of **groups**, so substitutions and
the conformance bar can differ per set of paths. A group has optional
`patterns`, `exclude`, `tags`, `substitutions`, and `threshold`. Unlike
generator keys, a misspelled key inside a group is not rejected, so confirm a
group by its effect:

```bash
conformetry instances --config <path>
conformetry templates --config <path> --instances <path>
```

## Patterns, exclude, tags

- **`patterns`** are workspace-relative globs. Directory patterns and file
  patterns behave differently, which decides which template can win a match.
- **`exclude`** lists globs for paths that are never instances; a match is
  dropped with or without `tags`. It is for code that was never an instance,
  such as vendored or generated output among real ones
  (`exclude: ["projects/web/src/components/ui/**"]`).
- **`tags`**, under the Nx plugin, change a group's meaning:
  - **A group with tags is a project selector**: it applies to a project
    carrying _every_ tag, and its `patterns` are read _inside_ each selected
    project, so `src/modules/*` means the same in every project.
  - **A group without tags is a plain workspace glob**, used verbatim.
  - **Tags with no patterns select without locating**, scoping which projects a
    generator may target while validating nothing.

The command-line host cannot locate a tagged group at all (there is no project
root to join), so it leaves it out and says so. Use the Nx targets or pass
`--instances`.

**Never exclude, narrow, untag, or lower an instance to make a check pass.**
That removes it from the only check keeping it conformant. If an instance truly
cannot conform, stop and raise it to the user with the instance, the difference,
and why editing or regenerating will not work. Adding an `exclude` is the user's
call, even for genuine vendored code.

**After changing a pattern, a tag, or a project's tags, prove the check still
runs.** A run that checks fewer files passes just as green, and a passing run
prints no count, so an instance that stops matching is lost without a failure.
In each affected project, break one instance the old pattern matched, such as by
renaming its export, confirm `conformetry-validate` fails, then restore it. The failed run's `Total`
line gives the instance count, which must not be lower than the same break gives
on `main`.

## Substitutions

`substitutions` supplies placeholder values for a group's instances and always
beats inference. A supplied empty value (`owner: ""`) is an answer; only an
absent key is a hole. Use it when a placeholder cannot be read from the instance
(Python, Jupyter, comments, and file paths capture nothing). Adding a
placeholder to a template means adding its substitution in the same change
unless every instance shows the value where the comparison aligns.

## How conformance is measured

Each instance is scored against the template that explains it; differences carry
weights and the score is the share of weighed requirements honoured. The
instance fails when the score is below its threshold. An unmatched instance (no
template) fails at any threshold, as does `Could not infer {{…}}`.

## Thresholds

The lowest score an instance may have, resolved narrowest-first: the group's
`threshold`, then the generator's, then a run-level `--threshold` (the Nx
executor's `threshold` option), then `1`.

**Leave it unset unless migrating.** The default `1` is a perfect match, which
makes a template a standard rather than a suggestion. Lower it deliberately to
bring existing instances onto a new template gradually, and raise it back as they
catch up; a permanently lowered threshold is a template that no longer describes
its instances. A lowered threshold does not hide anything: differences still
print for an instance that cleared its bar, so check the score summary rather
than assuming a report with differences failed.
