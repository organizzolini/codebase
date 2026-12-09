# @coinagerie/agents

Agent skills for the [coinagerie](../coinagerie-cli) toolchain.

Coinagerie lists the words a codebase uses and keeps a glossary of them in step
with the code. This package documents it for coding agents: how to run it, define
the words it finds, act on a failed check without loosening the configuration,
configure it, and review a change by the words it adds.

## Installing

The skills describe the toolchain rather than any one workspace, so they work
in any repository that uses coinagerie. Install them with the
[skills](https://github.com/vercel-labs/skills) CLI, naming the skills
directory explicitly:

```bash
npx skills add Organizzolini/codebase/projects/ic-suite/coinagerie/coinagerie-agents/skills --skill '*'
```

Naming the directory matters. A bare repository reference searches this
repository's own agent skills directory first and would offer every skill it
holds, most of which are specific to this workspace.

## The skills

| Skill                                                  | Reach for it when                                                                                                                |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| [coinagerie-define](skills/coinagerie-define/SKILL.md) | Listing, checking, or writing a glossary and defining its words; a failed check; excluded words and families (its `references/`) |
| [coinagerie-review](skills/coinagerie-review/SKILL.md) | Reviewing a change by the glossary words it added: define them, reuse an existing word, or fix an accident                       |

Collecting words is automatic bookkeeping, so it is only the first step of
defining the new terms coinagerie finds; failures and configuration are
references of the same skill. Review judges the words a change introduced.

## Why there are no bundled scripts

An installed skill is a copied directory with no manifest and no dependencies
beside it, so a script shipped inside one can import nothing but Node
built-ins. Capability an agent needs lives in `@coinagerie/cli` instead, where
it is versioned and tested, and the skills name the command.

## Editing

The skills here are the source of truth. This repository consumes them the
same way it consumes any installed skill, through `skills-lock.json`, so a copy
also appears under the repository's agent skills directory — edit the copy in
this package, never that one.

## Validating

```bash
pnpm exec nx run coinagerie-agents:lint-code --configuration=write
pnpm exec nx run coinagerie-agents:lint-code --configuration=check
pnpm exec nx run coinagerie-agents:test-code
```

Coverage is empty by nature here — there is no source to instrument — so the
corpus test in `testing/skills.unit.test.ts` and the portability test in
`testing/portability.unit.test.ts` are what protect the shipped output.

## License

MIT — see [LICENSE](../../../../LICENSE).
