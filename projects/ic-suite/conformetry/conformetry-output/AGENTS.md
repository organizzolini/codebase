# conformetry-output

Console rendering, JSON reporting, and formatting for Conformetry conformance results. It depends on `@conformetry/interface` alone: the figures it prints arrive as arguments.

## Modules

- `inventory/` — Renders the template and instance inventory as readable lines (`InventoryService`).
- `reporting/` — Renders conformance differences as human-readable text (`ReportingService`).

## Test

```bash
nx run conformetry-output:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
