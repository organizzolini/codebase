---
name: conformetry-review
description: "Review a change for how it uses generators and templates: hand edits, generator fit, template names. Use when reviewing a branch or PR."
license: MIT
---

# Reviewing a change by its generated code

`conformetry-validate` is deterministic: an instance either carries what its
template declares or it does not. It cannot say whether the change used the
right generator, whether a template edit was warranted, or whether the names
read well. This skill is that semantic counterpart. Sibling skills own the
mechanics: `conformetry-generate` scaffolds and edits generators and
templates, `conformetry-validate` fixes differences and defines instances. Other
toolchains have their own review skills (`callidescope-review`,
`codometer-review`, `coinagerie-review`, `codependix-review`); a finding seen in
two views outranks one seen in one.

## Two rules the review enforces

**Templates are rarely edited, and an edit is a refactor.** Every instance is
measured against its template, so changing one makes every existing instance
that lacks the new declaration fail. A template edit therefore means refactoring
all instances in the same change, and the review should treat one as a
deliberate, workspace-wide decision. A template edited to make one instance
pass is a finding; fix the instance instead.

**Never ignore an instance.** Adding an instance to an `exclude` list, narrowing
`patterns` so it falls out, dropping its tag, or lowering a group's `threshold`
removes it from validation, which is the only thing that keeps it conformant.
All of these are forbidden as a way to make a check pass. When an instance
truly cannot conform, stop and raise it to the user with the instance, the
difference, and why regenerating or editing it will not work. The user decides.
`exclude` is for code that was never an instance, such as vendored output, and
that is also the user's call to add.

## What to check

Read the diff for generated files, templates, and the configuration.

| Check                   | Question                                                            | A finding looks like                                                       |
| ----------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **Hand edits**          | Was a generated file edited by hand beyond filling in its behavior? | Structure added or renamed by hand that every sibling instance lacks       |
| **Repeated hand edits** | Do several instances carry the same hand edit?                      | The template is missing something, so propose one deliberate template edit |
| **Generator fit**       | Did a new shape get its own generator, or bend an existing one?     | An instance of one generator reshaped until it is a different thing        |
| **Handwritten shape**   | Was code written by hand where a generator for that shape exists?   | A module, service, or component with no generator run behind it            |
| **Template edits**      | Is each changed template backed by a refactor of its instances?     | A template changed while instances still lack the new declaration          |
| **Ignored instances**   | Did the change exclude, narrow, or lower anything to avoid a check? | An `exclude` entry, pattern change, or threshold drop beside the code      |
| **Names**               | Do the placeholders and naming-case variants read well when filled? | A generated class or file name that needs a rename to make sense           |

List what exists before judging:

```bash
conformetry templates
conformetry templates --instances <path>
conformetry instances
```

When the diff touches a pattern, a tag, or a project's tags, ask for proof that
an instance the old pattern matched still fails when broken: one that stopped
matching is an ignored instance, even in a green run. See
[instances.md](../conformetry-validate/references/instances.md#patterns-exclude-tags).

`templates --instances <path>` names which templates explain a path, so a new
file with none is handwritten where a generator may exist. Run
`conformetry validate` last: green means the change conforms, not that it was
well made.

## Judge names by reading them filled in

A placeholder looks fine in its template and wrong in a few instances. Fill it
in for the real names and read the result aloud: file, class, and folder.
A name that stutters (a module folder named after the class it exports) or
mixes casing conventions points at a template placeholder or case variant,
which is a template edit and so a refactor of every instance. Weigh that cost
before proposing one; a one-off awkward name is usually an instance rename.

## Report

Group findings by the check above, most severe first: an ignored instance, then
a template edit without its refactor, then handwritten shapes and hand edits,
then names. Say for each finding which file shows it and what to do: regenerate,
edit the instance, propose a template edit, or ask the user. Never close a
finding by loosening validation.
