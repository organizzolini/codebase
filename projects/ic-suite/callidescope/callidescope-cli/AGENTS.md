# callidescope-cli

Traces call stacks through injected dependencies and flags the ones that are too deep, reading the limits it enforces from `callidescope.config.ts` via `@callidescope/input`. ### Run Locally

The run itself lives in `@callidescope/core`; each command here only parses its arguments, calls `RunService` around `CallidescopeService`, `AddressLookupService`, or `LimitsService`, prints, and sets the exit code. The commands keep their own log lines, so the log order is the same packed or from source.

## Commands

- `breadth` — Print the direct callers and callees of one or more callables, each addressed as `<file>#<qualified-name>`. (`src/modules/breadth/breadth.command.ts`)
- `callidescope` — The default command: traces call stacks and gates their depth and breadth, so `callidescope --check depth` runs without naming it. (`src/modules/callidescope/callidescope.command.ts`)
- `depth` — Print every call stack above and below one or more callables, each addressed as `<file>#<qualified-name>`. (`src/modules/depth/depth.command.ts`)
- `limits` — List every project's resolved call-stack and React limits, and the file each came from. (`src/modules/limits/limits.command.ts`)

Render measurements use only successfully resolved `entryPoints.addresses` as roots; shared components remain templates, not additional roots.

All six limit fields are flat under `limits`: `maximumCallableDepth`,
`maximumCallableBreadth`, `maximumComponentDepth`,
`maximumComponentBreadth`, `maximumDomDepth`, and `maximumDomBreadth`.
`CallGraphSummary.maximumDepth` remains the measured summary value, not a limit.
