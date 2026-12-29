# 👔 Conformetry Output

[![npm](https://img.shields.io/npm/v/@conformetry/output?logo=npm&label=npm)](https://www.npmjs.com/package/@conformetry/output)

Every render target [Conformetry](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/conformetry/conformetry-cli/README.md) has. It renders
the figures it is handed, and reads nothing from the toolchain but
[`@conformetry/interface`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/conformetry/conformetry-interface/README.md): it runs no
analysis and computes no score of its own.

```bash
npm install --save-dev @conformetry/output
```

## What it owns

| Module      | Responsibility                                                                                                             |
| ----------- | -------------------------------------------------------------------------------------------------------------------------- |
| `reporting` | Renders structured conformance differences, and the per-instance score summary above them, as readable and actionable text |
| `inventory` | Renders the template and instance inventory: the indent ladder, the headings, and the match percentage                     |

Both are rendering, and both used to live in
[`@conformetry/interface`](https://github.com/Organizzolini/codebase/blob/main/projects/ic-suite/conformetry/conformetry-interface/README.md) — which is why that package
could not be a contracts leaf. They are here so that "the host composes, the
output renders" is true of conformetry the way it is of its three siblings, and
so that adding a render format has exactly one home.

## Where a host gets them

This package reads only `@conformetry/interface`, so it renders what it is
handed and nothing more. `@conformetry/core` computes the figures and hands
them on, and owns the run that calls these two services: a host takes
`RunModule` from core rather than wiring `ReportingModule` or `InventoryModule`
itself.

```ts
@Module({ imports: [RunModule] })
class EmbeddedConformetryModule {}
```

## Paths

Paths arrive absolute, because that is the only stable way for discovery to
name an instance to another process. Shortening them against a working
directory is offered as a separate step rather than folded into rendering —
only a host knows which directory a person is standing in.

## License

MIT, see [LICENSE](https://github.com/Organizzolini/codebase/blob/main/LICENSE).
