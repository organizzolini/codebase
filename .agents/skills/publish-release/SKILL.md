---
name: publish-release
description: "Build, pack, and publish this repository's packages: package exports, publishConfig, dist output, and rehearsing a publish on the local Verdaccio registry. Use when changing what a package ships, when a released package resolves wrongly, when retiring a renamed package, or before trusting a publish change."
license: MIT
---

# Publish and Release

## Build Output and Publishing

- **Every build writes into its own project's `dist/`** — `projects/common/observability/dist`,
  `projects/caelundas/caelundas-cli/dist` — never a top-level one. `dist` is already
  gitignored and in the folder-structure rule's `ignorePatterns`.
- **`configuration/tsconfig.json` sets `declaration: true`**, so every build
  emits `.d.ts` beside its `.js`. Turning it off silently removes the types a
  published package ships.
- **A package's `main`, `types`, and `exports` point at TypeScript sources**, and
  `publishConfig` carries the emitted `dist/` paths beside them — pnpm applies
  those at publish time, so one manifest serves the workspace and a published
  consumer. **Verify a change here by packing, not by reading:** `pnpm pack` in
  the package, then inspect the tarball's `package.json`.
- **`files` must name `dist`.** Without it, packing falls back to the ignore
  files and the tarball ships no build output at all.
- **A plugin entry's `resolvePluginService` must stay a static import.** A
  dynamic `import()` escapes the `@swc-node/register` require hook into Node's
  own ESM resolver, and `nx g` then fails with
  `Cannot find module './modules/plugin/plugin-context.utilities'`.

The manifest fields stay on sources: pnpm applies only some `publishConfig`
fields, and shrinking the Nx plugin closure buys nothing. **Do
not point `main` or `exports` at `dist/`** — it deadlocks the plugin graph load
and breaks `fallow-dead-code` and `vitest`.

## Retiring a Package

When a package is renamed or folded into another, deprecate the old name once a
release has published its successor, so installs warn instead of silently
pinning dead code:

```bash
npm deprecate @codometer/measurement "Retired: moved into @codometer/core. Install @codometer/core instead."
```

- **Find the successor by where the files moved**, not by name:
  `git diff -M --name-status <before> <merge>` lists each old file's new home.
- **Check no published package still depends on the old name**
  (`npm view <package> dependencies`) before deprecating it.
- It covers every version and is undone with `npm deprecate <package> ""`.
  GitHub Packages has no deprecate, so its copies stay as published.

## Rehearsing a Publish

**Before trusting a publish change, rehearse it** against the local registry:
publish the packed tarball to Verdaccio and import it from a project outside
the workspace. A naive rehearsal reaches the real npmjs.org registry, so follow
[local-registry-rehearsal.md](local-registry-rehearsal.md) step by step.
