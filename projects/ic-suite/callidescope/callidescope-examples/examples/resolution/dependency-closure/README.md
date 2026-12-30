# 🌉 Dependency closure

**`this.configurationService.resolveConfiguration(…)` → a frame in another package**

## Run it

```bash
nx run callidescope-examples:examples
```

No finding — five frames is at the limit of five, not over it. Read the stack in
[the section at the bottom of the package guide](../../../README.md#-callidescope),
where the last three frames carry a `projects/ic-suite/callidescope/callidescope-input` path;
what it proves is asserted in
[the test suite](../../../testing/examples.integration.test.ts).

The hop itself is the one
[`injected-dependency`](../injected-dependency/README.md) already made — a
property whose type names the declaration — except that this time the
declaration lives in a different package. `ConfigurationService` is declared in
`@callidescope/input`, which this package depends on.

That the call lands on a frame at all is a fact about **which projects the run
built a program for**. A project's own `tsconfig.json` never lists the packages
it imports, so a run pointed at one directory used to leave every call out of
that directory in code no traced project owned — and a call into code nothing
owns has nowhere to land. A scoped run now also builds a program for every
project its imports transitively reach — its **dependency closure** — and the
call resolves into real code instead of stopping at the package boundary:

```text
🚀 DependencyClosureService.allowsDepth(…): boolean [.../dependency-closure/dependency-closure.ts]
  └─> DependencyClosureService.readDepthLimit(…): number [.../dependency-closure/dependency-closure.ts]
    └─> ConfigurationService.resolveConfiguration(…) [projects/ic-suite/callidescope/callidescope-input/.../configuration.service.ts]
      └─> ConfigurationFileService.resolveConfiguration(…) [projects/ic-suite/callidescope/callidescope-input/.../configuration-file.service.ts]
        └─> ConfigurationFileService.resolveDefaultExclude(…) [projects/ic-suite/callidescope/callidescope-input/.../configuration-file.service.ts]
```

The last three paths are the whole point: they are in a package this run was
never pointed at.

**The same stack is depth 5 with the closure and depth 2 without it**, which is
what [the test suite](../../../testing/examples.integration.test.ts) asserts: it
traces the fixtures a second time with `projects/ic-suite/callidescope/callidescope-input`
excluded, and the three dependency frames are gone. Depth is measured over the
code a run can see, so a run that cannot see a dependency reports a stack that
ends where the package does — an answer that is not wrong so much as scoped, and
scoped in a way nothing in the report said out loud.

Two projects are named as starting roots when this run starts here, and seven
arrive through the closure:

| Project                                                 | Reached because                                                                                                                                   |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `projects/ic-suite/callidescope/callidescope-examples`  | Named — the directory the run was pointed at                                                                                                      |
| `.../examples/limits/gated-leaf`                        | Named — a nested project [`gated-leaf`](../../limits/gated-leaf/README.md) explains, and says why it is named rather than reached                 |
| `projects/ic-suite/callidescope/callidescope-input`     | The fixture above imports it                                                                                                                      |
| `projects/ic-suite/callidescope/callidescope-interface` | The fixture above and [`callidescope.workspace.config.ts`](../../../callidescope.workspace.config.ts) import types from it                        |
| `projects/ic-suite/codependix/codependix-interface`     | The shared `configuration/ic-suite/codependix.config.ts` imports types from it, and this package's own `codependix.config.ts` spreads that file   |
| `projects/ic-suite/coinagerie/coinagerie-interface`     | The shared `configuration/ic-suite/coinagerie.config.ts` imports it, and this package's own `coinagerie.config.ts` re-exports that file           |
| `projects/ic-suite/codometer/codometer-interface`       | The shared `configuration/ic-suite/codometer.config.ts` imports it, and this package's own `codometer.config.ts` spreads that file                |
| `projects/common/observability`                         | The shared `configuration/eslint.config.ts` imports `@codebase/observability/eslint`, and this package's own `eslint.config.ts` spreads that file |
| `projects/common/processes`                             | `@codebase/testing` imports it, and this package's test suite imports `@codebase/testing`                                                         |

The last five arrive through a directory that is not itself traced, which is not
the contradiction it looks like. This run's own `exclude` leaves out both
`configuration/` and `projects/common/testing`. That does nothing to the files
those directories import, which the compiler still reads, and which join the
closure through their own packages like anything else.

## What widens a closure, and what does not

A closure is derived from what the compiler really read — every file in a
project's program, not the dependency list its `package.json` declares. A
manifest says what a package may import; the program says what it did. The two
part company in both directions: a declared dependency nothing imports never
widens a closure, and a package no manifest here names widens one all the same
if some file the compiler read imported it — which is how `projects/common/observability`
gets into this run, through a shared configuration file rather than through
anything this package declares.

A type-only import is enough. `callidescope.workspace.config.ts` imports a type from
`@callidescope/interface` and nothing else, and the compiler reads the package
all the same — so that package would be in this closure even without the fixture
above.

Two kinds of destination are refused, because without them a single leaf package
drags the whole workspace in:

- **An excluded project.** A repository's shared settings are read by every
  project rather than depended on by any, and only its configuration can say
  which folder that is. This run exercises the rule: this package's program
  really reads files under
  [`configuration/`](../../../../../../../configuration) — the shared
  configuration files that this package's own ones build on, plus a type
  declaration one of its `paths` entries names. Admit that
  directory and its program covers every configuration file in it, which reaches
  every toolchain the repository configures.
- **The workspace root.** A project whose root contains every other project
  cannot be a meaningful dependency of any of them.

What the rules cost is that a call into a refused directory resolves to no
frame, the way every call out of a package did before closures existed.

## What a closure never widens

Publishing. A run writes a `## 🔬 Callidescope` section for the projects it was
**scoped** to and for no others, so this run publishes into the guides of its
two starting projects and leaves every reached package alone — measurement
reaches into a dependency, publishing does not. A closure that widened both
would have this target rewriting an anchor block in packages that never asked
for it, and `nx run configuration:callidescope-measure:write` — which reads different
limits — writing the opposite content back into the same blocks on its next run.

The whole-workspace run is unaffected, for the same reason the two rules above
leave a starting project alone: a run naming no directory has every project as a
scoped one, so every project's section is still published.

## Next

[computed member](../../opaque/computed-member/README.md).
