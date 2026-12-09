# Kinds, ratios, report shape, and examples

## Healthy versus suspicious, by kind

| Kind that grew    | A healthy reason                                                       | A suspicious reason                                                                  |
| ----------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Interfaces, types | A new contract between modules, or a data shape at a boundary          | Many one-use types, an interface beside a single implementation, a type per function |
| Enums, constants  | A closed vocabulary with real members                                  | Constants restating a literal used once                                              |
| Classes, services | New behavior that deserved a home                                      | A new class beside an existing one that does nearly the same thing                   |
| Decorators        | New wiring (routes, commands, providers) following an existing pattern | A count rising with no new behavior                                                  |
| Generics          | A truly parameterized abstraction with two or more users               | A generic with one concrete use                                                      |
| Static methods    | Pure utilities with no dependencies                                    | Methods that belong to a service, hiding a dependency behind `static`                |
| Doc comments      | New public surface                                                     | Comments ballooning while code stays put: explanation standing in for clarity        |
| Test files        | New behavior was tested                                                | Source grew and tests did not, or tests grew hugely for tiny source                  |
| External packages | A capability the project lacks                                         | A package added for a few lines the standard library covers                          |
| Folders, files    | A new module with real content                                         | A folder holding one file, or breadth creeping toward a directory ceiling            |
| Compiled size     | New shipped code                                                       | Shipped bytes growing from code only tests use                                       |
| Lines of code     | Proportional to the stated purpose                                     | Large growth with no new interfaces, functions, or tests: pasted or generated bulk   |

## Ratios

- **Behavior to contract.** A change adding twelve interfaces and one function
  built shapes, not behavior.
- **Source to test.** Judge against the project's own history.
- **Public to private.** Exports and doc comments growing faster than internal
  declarations means the surface grew faster than the substance.
- **Dependencies per line.** One new package for twenty lines is a smell.

## Report shape

```markdown
## Codometer review: <change title>

**Scope:** <projects touched>. Base `<ref>`. Runtime `<node version>`.

### Summary

<Two sentences: does the mix of additions fit the purpose, and the headline finding?>

### Findings

1. **<One-line finding>** — <refactor | question> · <project>
   - Evidence: <metric names with before and after>
   - Why it matters: <the mix that is off>
   - Smallest fix: <the proposed change>

### Looked at and fine

- <a kind that grew and was justified, in one line>
```

Rank findings seen in several views first, then dependency or structure issues,
then unnecessary additions by kind, then the rest.

## Worked examples

### Shapes without behavior

A project's deltas: TypeScript files 16 to 24, interfaces 20 to 41, classes 3 to
4, test files 2 to 3, generic declarations 0 to 3, static methods 0 to 6.

Eight files bought one class, three generics, six statics, and 21 interfaces,
with one new test file. That is contract without behavior, and barely tested.
Checking the diff shows the three generics each have one concrete use and 14 of
the 21 interfaces have one user. Finding (refactor): inline the one-use types and
generics, move the statics onto the service that supplies their configuration,
and ask for tests of the new class. Not a finding: the file count alone.

### Prose where names should be

Doc comments rise by 30 while functions rise by 2, and a comment-budget metric now
reports four instances. Each instance names a file and line of an over-budget
block. Finding (refactor): the long blocks explain functions with vague names.
Rename and split them, then trim the comments. Not the fix: raising the budget.

### A dependency for a helper

External packages rise by one and lines of code by 25. The diff shows the package
is imported once, for a date helper the standard library already provides.
Finding (question): is the package needed? The smaller change drops it.

## Green is not fine

A compiled-size metric moved from 61 percent to 94 percent of its ceiling in one
change. The gate passed. Report the headroom lost and which added code caused it,
and ask whether it is intended. Never answer by raising the limit.
