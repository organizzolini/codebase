# 🔌 Embedding

Nothing depends on `@conformetry/cli`. Embedding conformetry means depending on
the runtime packages directly — the command line is one host among others, and
holds no logic of its own. This example proves it: a single script that
generates and validates with no CLI anywhere in the process.

## Run it

```bash
pnpm exec nx run conformetry-examples:embedding
```

```text
Generated 1 file(s) into /var/folders/…/conformetry-embedding-a1b2c3
All checked files conform.
```

The script is [`embed.ts`](embed.ts), and it is about a hundred lines.

## What it wires

Everything is a NestJS provider, so a host wires conformetry the way it wires
anything else. `@conformetry/core` owns the run, so the simplest host imports
`RunModule` and calls `RunService`:

```ts
@Module({ imports: [RunModule] })
class EmbeddedConformetryModule {}

const context = await NestFactory.createApplicationContext(
  EmbeddedConformetryModule,
  { abortOnError: false, logger: false },
);
const runService = context.get(RunService);
```

`RunService` resolves the configuration, narrows templates and instances,
renders the report through `@conformetry/output`, and returns results, or a
`rejection` when it refuses the run. It never logs or sets an exit code: the host does.

| Method              | What it is asked for                                                         |
| ------------------- | ---------------------------------------------------------------------------- |
| `generate`          | `{ configurationPath, directory, rawArguments, template, workingDirectory }` |
| `generateInstance`  | `{ configurationPath, definition, inputs, instancePath, workingDirectory }`  |
| `validate`          | `{ configurationPath, instanceGlobs, templateNames, workingDirectory }`      |
| `validateInstances` | `{ configuration, instances, workingDirectory }`                             |

[`embed.ts`](embed.ts) shows the layer beneath: it wires `ConfigurationModule`,
`GenerationModule`, `InstanceDiscoveryModule`, `TemplateDiscoveryModule`,
`ValidationModule` and `ReportingModule` itself, for a host that needs to
expand instances its own way. Either way, nothing here knows what a workspace
is: an Nx plugin filters by project tags and a command-line host reads a
config, so each supplies its own instances.

## Where the seams are

Filesystem and formatter access go through **adapters** —
`FileSystemAdapter` and `FormatterAdapter`, both exported from
`@conformetry/core` — which is how `@conformetry/nx` reuses this runtime
unchanged against a virtual `Tree`. This script supplies neither, so generation
falls back to the real filesystem and no formatter, which is what the
command-line host does too.

Rendering deliberately is **not** an adapter. Validation has to substitute
exactly as generation does, or validation would flag the files the generator
itself produced.

## Decorator metadata is not optional

The script needs `reflect-metadata` imported first, and it needs to be compiled
by something that preserves decorator metadata:

```json
{
  "compilerOptions": {
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true
  }
}
```

The target that runs it uses `@swc-node/register` for that reason. A loader that
merely strips types — `tsx`, plain esbuild, Node's own type stripping — erases
the metadata NestJS constructor injection reads, and the failure is quiet: the
services construct with `undefined` dependencies rather than erroring at import.

## The package graph

Conformetry is split so that embedding it does not mean depending on a CLI.
`@conformetry/interface` is the leaf — it depends on nothing else in the graph — and
every other package declares exactly which siblings it may import. This example
imports five of them, and this repository's own Nx boundary rules forbid it from
importing `@conformetry/cli` at all, which is the same claim enforced rather
than asserted.

## Next

[hooks](../../contracts/hooks/README.md), for running your own code before and after a
generator writes.
