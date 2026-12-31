# callidescope-cli

Traces call stacks through injected dependencies and flags the ones that are too deep, reading the limits it enforces from `callidescope.config.ts` via `@callidescope/input`. ### Run Locally

The run itself lives in `@callidescope/core`; each command here only parses its arguments, calls `RunService` around `CallidescopeService`, `BranchComparisonService`, `AddressLookupService`, or `LimitsService`, prints, and sets the exit code. `breadth` and `depth` parse the same flags and hand them to `CallableReportService` (`src/modules/callable-report/`), which locates the workspace, prompts for missing addresses, prints the report, and logs refusals. The other commands keep their own log lines, so the log order is the same packed or from source. `ComparisonDeliveryService` of the private `@codebase/processes`, bundled into the build, checks a comparison's report destination and writes or prints it.

## Commands

- `breadth` — Print the direct callers and callees of one or more callables, each addressed as `<file>#<qualified-name>`. (`src/modules/breadth/breadth.command.ts`)
- `compare` — Report how the call stacks changed between two git refs. (`src/modules/compare/compare.command.ts`)
- `depth` — Print every call stack above and below one or more callables, each addressed as `<file>#<qualified-name>`. (`src/modules/depth/depth.command.ts`)
- `limits` — List every project's resolved call-stack and React limits, and the file each came from. (`src/modules/limits/limits.command.ts`)
- `measure` — Trace call stacks, print them, check every limit unless `--write` stands alone. (`src/modules/measure/measure.command.ts`)
- No command — Prints the help and fails; there is no default command. (`src/callidescope-cli.command.ts`)

Render measurements use only successfully resolved `entryPoints.addresses` as roots; shared components remain templates, not additional roots.

All six limit fields are flat under `limits`: `maximumCallableDepth`,
`maximumCallableBreadth`, `maximumComponentDepth`,
`maximumComponentBreadth`, `maximumDomDepth`, and `maximumDomBreadth`.
`CallGraphSummary.maximumDepth` remains the measured summary value, not a limit.

## Start

```bash
nx run callidescope-cli:start
```

## Test

```bash
nx run callidescope-cli:vitest
```

## 👔 Conformetry

Generated from the `nestjs-command-project` template in `configuration/ic-suite/conformetry-templates/`.
