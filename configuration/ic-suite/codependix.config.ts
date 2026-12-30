import type {
  CodependixConfiguration,
  CodependixProjectConfiguration,
} from "@codependix/interface";

/** Settings a project's `codependix.config.ts` spreads for its README graph. */
export const projectDefaults = {
  /**
   * Each anchor is named after the `codependix-core` module that builds the
   * graph it holds — `codependix-file-imports`, `codependix-nestjs-modules`,
   * `codependix-nx-projects` — so a block in a README names the thing that
   * wrote it rather than an abbreviation of it. The modules were packages
   * before they folded into `codependix-core`, and the names stayed.
   *
   * **Renaming one of these is a two-place change, and doing half of it
   * stops every release.** An anchor a README no longer carries is not an
   * error: `--write` appends a fresh section below the orphaned block
   * instead of replacing it, and the duplicate `###` headings then fail
   * `markdown-lint` inside the pre-commit hook that `@semantic-release/git`
   * fires for the version commit. That happens in `prepare`, before
   * `publish`, so nothing reaches a registry — the release simply never
   * happens, and the failure names a markdown rule rather than an anchor.
   * #842 renamed these anchors in every README and not here, and no release
   * was published between it and #857.
   *
   * So rename here and re-splice every README in the same commit, and let
   * `configuration:codependix-measure:write` prove it: run it and read the diff for a
   * block that was replaced, not appended. Nothing runs it on a pull
   * request, so a pull request cannot catch this.
   */
  fileImports: {
    markdown: {
      anchor: "codependix-file-imports",
      path: "documentation/codependix.md",
    },
    target: "markdown",
  },
  nestjsModules: {
    markdown: {
      anchor: "codependix-nestjs-modules",
      path: "documentation/codependix.md",
    },
    target: "markdown",
  },
  nxProjects: {
    markdown: {
      anchor: "codependix-nx-projects",
      path: "documentation/codependix.md",
    },
    target: "markdown",
  },
} satisfies CodependixProjectConfiguration;

/**
 * Workspace-level codependix configuration. Worked examples of every field
 * live in `projects/ic-suite/codependix/codependix-examples`.
 */
const codependixConfiguration: CodependixConfiguration = {
  /** Where each project's own configuration file sits, relative to its root. */
  projectConfigurationPath: "configuration/codependix.config.ts",
  /** Where each project's TypeScript configuration sits, relative to its root. */
  projectTsconfigPath: "configuration/tsconfig.json",
  /**
   * Rules every built graph is judged against, keyed by graph level and
   * gated by `--check boundaries` — never by `--check reports`, which is
   * about stale exports and belongs on the default branch. A broken boundary
   * is caused by the branch and fixed by it, so it gates every pull request.
   *
   * Every rule was verified to hold across every project under `projects/`
   * before it was written down. That is deliberate, and the same
   * reasoning `callidescope.config.ts` sets out for its `maximumCallableDepth`: a rule
   * that arrives red is a backlog rather than a gate, and a red pipeline
   * nobody can act on teaches people to ignore it.
   *
   * The ic-suite rules are stated twice on purpose, and the two statements
   * catch different mistakes. Six generic rules keyed on `layer:*` say the
   * six-package spine once for all five toolchains, `interface <- input,
   * output <- core <- cli, nx`: interface reaches nothing, input and output
   * reach interface, core reaches those three and itself, and cli and nx each
   * reach those four and never each other. They gate a package nobody wrote a
   * name rule for.
   * The per-package `name:*` rules below them stay, and catch what a generic
   * rule waves through: a package tagged into the wrong layer, and a
   * cross-toolchain edge, which `layer:*` cannot express at all because there
   * is no `suite:*` tag. Rules are ANDed, so a name rule only ever tightens a
   * generic one. No generic rule carries an exception for any one toolchain,
   * which is what the convergence had to be able to say.
   *
   * One of the six is a forbid because the contracts leaf reaches nothing, and the
   * schema compels that one to be a forbid: `boundarySelectorSchema` in
   * `codependix-input` refuses a selector with no `id`, `path`,
   * `project` or `tags`, so an allow reaching nothing cannot be written down.
   * The four `*-core-is-a-leaf` rules below already set the idiom.
   *
   * What the generic rules do not reach, stated here rather than left to be
   * discovered: every one selects `from` by `layer:*`, so an untagged package
   * is gated only as a target — a tagged consumer reaching it fails, which is
   * the common case. A new untagged package that merely consumes ic-suite
   * packages is selected by nothing, since no generic rule matches its `from`
   * and nobody wrote it a name rule. That hole is inherent: `*-agents` and
   * `*-examples` deliberately carry no layer tag, so a rule forbidding
   * untagged consumers would fire on them. The `layer:*` tag being part of a
   * new ic-suite package's definition of done is what closes it, and that is
   * a review question rather than a gate.
   *
   * `configuration` is tagged `name:configuration` and is not a layer. No
   * ic-suite package's source imports it, but every project's own
   * `configuration/*.config.ts` does, and this graph counts those edges, so
   * each `allow` rule below names that tag as a permitted target. ESLint
   * reads only source imports and so allows it nowhere in a package's name
   * rule. Rules are ANDed, so the generic layer rules' allowance is dead for
   * a package a name rule covers. Each `*-is-a-leaf` rule reaches every
   * project but it. It reaches nothing in return (`implicitDependencies` in its
   * `project.json` removes the edges to the packages it imports), which is what
   * keeps the graph free of cycles.
   *
   * The `nxProjects` block restates all 43 `depConstraints` from
   * `configuration/eslint.config.ts`, translated mechanically:
   * `onlyDependOnLibsWithTags` is an `allow` rule, `notDependOnLibsWithTags`
   * is a `forbid` rule, and an empty `onlyDependOnLibsWithTags` — "may depend
   * on nothing" — is a `forbid` reaching everything.
   *
   * **This is a deliberate duplication, and it costs something.** Two places
   * now state the same layering, and a change to one has to be made in the
   * other. It is kept because the two gates do not see the same graph:
   * `@nx/enforce-module-boundaries` reads import statements, so an
   * `implicitDependencies` entry is invisible to it, while these rules read
   * the project graph and see both. Every rule here therefore gates at least
   * as much as its ESLint counterpart, and most gate more.
   *
   * One rule needed narrowing to arrive green, and it is the whole
   * demonstration: `conformetry-examples` declares an implicit dependency on
   * `conformetry-cli` that no import backs, which ESLint has nothing to flag.
   * It carries `edges: { implicit: false }` and says why. Nothing else needed
   * it.
   *
   * ESLint keeps one advantage this cannot match: it reports at the import
   * site, with a line number. Deleting the `depConstraints` in favour of these
   * would trade that away, so both run.
   *
   * One was drafted and dropped — "no `*.command.ts` imports another
   * `*.command.ts`". It does not hold: `lexico-cli` and
   * `integration` both compose an aggregate command out of the commands
   * beneath it, which is nest-commander's own subcommand arrangement rather
   * than a layering mistake. Fourteen edges is a backlog, so it is written
   * here as a note instead of there as a rule.
   *
   * No Python rules yet under `fileImports`, and that costs nothing:
   * `BoundaryCheckService` never builds a level nothing judges, so a level
   * named here is the only kind that is ever built.
   *
   * No `acyclic` rule at the `nestjsModules` level either, and the reason is
   * the level itself rather than the workspace. `NestjsModuleGraph`
   * identifies a module by its class name and nothing else, so two
   * same-named modules in two different packages collapse into one node —
   * `codometer-cli` draws `ChangesModule --> ChangesModule` and
   * `ConfigurationModule --> ConfigurationModule` for exactly that reason. A
   * cycle rule there reports those name collisions as self-loops, which is a
   * backlog about the graph's identity model rather than a finding about the
   * code. It can be seeded once `codependix-nestjs-modules` learns each
   * module's declaring file.
   */
  boundaries: {
    fileImports: {
      typescript: [
        {
          from: { path: ["**/*.types.ts"] },
          kind: "forbid",
          message:
            "A *.types.ts file must not import a service. Types are the leaf of a module: a service importing its own types is the direction that works, and the reverse is what makes a module impossible to read from its type declarations alone.",
          name: "types-files-do-not-reach-services",
          to: { path: ["**/*.service.ts"] },
        },
        {
          from: { path: ["**/*.constants.ts"] },
          kind: "forbid",
          message:
            "A *.constants.ts file must not import a service. A constant that needs a service is not a constant, and the module-file layering AGENTS.md declares under NestJS class file shape says so — enforced until now only as far as where a file sits, never what it may reach.",
          name: "constants-files-do-not-reach-services",
          to: { path: ["**/*.service.ts"] },
        },
      ],
    },
    nestjsModules: [
      {
        from: { id: ["*"] },
        kind: "forbid",
        message:
          "A root module composes an application; nothing inside one may import it back. This is the one rule at this level, and the level had no gate of any kind before — neither this repository nor the ESLint ecosystem enforces anything about a NestJS container's shape, because a module edge is what the container resolved rather than what a file declared.",
        name: "nothing-imports-a-root-module",
        to: {
          id: [
            "MainModule",
            "AffirmancyCliModule",
            "CallidescopeCliModule",
            "CodependixCliModule",
            "CodometerCliModule",
            "CoinagerieCliModule",
            "ComplianceModule",
            "ConformetryCliModule",
            "InterfaceModule",
          ],
        },
      },
    ],
    nxProjects: [
      {
        from: { tags: ["type:application"] },
        kind: "allow",
        message:
          "An application composes packages; it never composes another application. Two applications that depend on each other cannot be deployed or versioned apart.",
        name: "applications-depend-only-on-packages",
        to: { tags: ["name:configuration", "type:package"] },
      },
      // 🧬 The ic-suite spine
      {
        from: { tags: ["layer:interface"] },
        kind: "forbid",
        message:
          "An interface leaf declares what a user meets and reaches nothing in its toolchain. This is the six-package ic-suite spine stated once for every toolchain: interface <- input, output <- core <- cli, nx. A forbid because the configuration schema refuses a selector naming no nodes, so the allow that would say the same thing cannot be written.",
        name: "interface-is-a-leaf",
        to: { id: ["!(configuration|testing)"] },
      },
      {
        from: { tags: ["layer:input"] },
        kind: "allow",
        message:
          "The input layer resolves the config file and the command line into one object, and the only layer beneath it is the interface leaf whose vocabulary that object is written in.",
        name: "input-layer-reaches-interface",
        to: {
          tags: [
            "layer:interface",
            "name:configuration",
            "name:observability",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["layer:output"] },
        kind: "allow",
        message:
          "The output layer owns every render target and reads only the interface leaf, so it renders what the run produced without running any analysis or resolving any input of its own.",
        name: "output-layer-reaches-interface",
        to: {
          tags: [
            "layer:interface",
            "name:configuration",
            "name:observability",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["layer:core"] },
        kind: "allow",
        message:
          "The core layer holds all analysis and the run itself: it reaches the interface leaf, the input and output layers beneath it, the shared processes package, and itself, never a cli or nx wrapper above it.",
        name: "core-layer-reaches-spine",
        to: {
          tags: [
            "layer:core",
            "layer:input",
            "layer:interface",
            "layer:output",
            "name:configuration",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["layer:cli"] },
        kind: "allow",
        message:
          "The cli layer is a thin wrapper that composes the interface, input, output, and core layers, delivers a comparison's report through the shared processes package, and implements none of them. It never reaches the nx layer beside it: the two wrap the same four packages and neither delegates to the other.",
        name: "cli-layer-reaches-spine",
        to: {
          tags: [
            "layer:core",
            "layer:input",
            "layer:interface",
            "layer:output",
            "name:configuration",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["layer:nx"] },
        kind: "allow",
        message:
          "The nx layer is a thin wrapper that composes the interface, input, output, and core layers over the shared processes package, and implements none of them. It never reaches the cli layer beside it: the two wrap the same four packages and neither delegates to the other.",
        name: "nx-layer-reaches-spine",
        to: {
          tags: [
            "layer:core",
            "layer:input",
            "layer:interface",
            "layer:output",
            "name:configuration",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      // 🔬 Callidescope
      {
        from: { tags: ["name:callidescope-interface"] },
        kind: "forbid",
        message:
          "The callidescope chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`: interface is the contracts leaf, input resolves the file and the flags, output renders from the contracts alone, core analyzes and runs, the command-line host composes them, and the Nx plugin sits beside it so `@nx/devkit` never reaches a package that traces.",
        name: "callidescope-interface-is-a-leaf",
        to: { id: ["!(configuration|testing)"] },
      },
      {
        from: { tags: ["name:callidescope-input"] },
        kind: "allow",
        message:
          "The callidescope chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`: interface is the contracts leaf, input resolves the file and the flags, output renders from the contracts alone, core analyzes and runs, the command-line host composes them, and the Nx plugin sits beside it so `@nx/devkit` never reaches a package that traces.",
        name: "callidescope-input-layer",
        to: {
          tags: [
            "name:configuration",
            "name:callidescope-interface",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:callidescope-core"] },
        kind: "allow",
        message:
          "The callidescope chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`: interface is the contracts leaf, input resolves the file and the flags, output renders from the contracts alone, core analyzes and runs over the shared processes package, the command-line host composes them, and the Nx plugin sits beside it so `@nx/devkit` never reaches a package that traces.",
        name: "callidescope-core-layer",
        to: {
          tags: [
            "name:configuration",
            "name:callidescope-core",
            "name:callidescope-input",
            "name:callidescope-interface",
            "name:callidescope-output",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:callidescope-output"] },
        kind: "allow",
        message:
          "The callidescope chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`: interface is the contracts leaf, input resolves the file and the flags, output renders from the contracts alone, core analyzes and runs, the command-line host composes them, and the Nx plugin sits beside it so `@nx/devkit` never reaches a package that traces.",
        name: "callidescope-output-layer",
        to: {
          tags: [
            "name:configuration",
            "name:callidescope-interface",
            "name:observability",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:callidescope-cli"] },
        kind: "allow",
        message:
          "The callidescope chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`: interface is the contracts leaf, input resolves the file and the flags, output renders from the contracts alone, core analyzes and runs, the command-line host composes them, delivering a comparison's report through processes, and the Nx plugin sits beside it so `@nx/devkit` never reaches a package that traces.",
        name: "callidescope-cli-layer",
        to: {
          tags: [
            "name:configuration",
            "name:callidescope-input",
            "name:callidescope-interface",
            "name:callidescope-core",
            "name:callidescope-output",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:callidescope-nx"] },
        kind: "allow",
        message:
          "The callidescope chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`: interface is the contracts leaf, input resolves the file and the flags, output renders from the contracts alone, core analyzes and runs, the command-line host composes them, and the Nx plugin sits beside it, listing affected projects through the shared processes package, so `@nx/devkit` never reaches a package that traces.",
        name: "callidescope-nx-layer",
        to: {
          tags: [
            "name:configuration",
            "name:callidescope-input",
            "name:callidescope-interface",
            "name:callidescope-core",
            "name:callidescope-output",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      // 🕸️ Codependix
      {
        from: { tags: ["name:codependix-interface"] },
        kind: "forbid",
        message:
          "The codependix chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`: interface is the contracts leaf, input resolves the config file and the command line, output renders, core analyzes and runs, and the command-line host composes the lot.",
        name: "codependix-interface-is-a-leaf",
        to: { id: ["!(configuration|testing)"] },
      },
      {
        from: { tags: ["name:codependix-input"] },
        kind: "allow",
        message:
          "The codependix chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`: interface is the contracts leaf, input resolves the config file and the command line, output renders, core analyzes and runs, and the command-line host composes the lot.",
        name: "codependix-input-layer",
        to: {
          tags: [
            "name:configuration",
            "name:codependix-interface",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:codependix-core"] },
        kind: "allow",
        message:
          "codependix-core holds every analysis and the whole run behind `measure` and `path`: the three graph builders, the boundary check that reads them, and the passes that hand each result to the renderer. It reads the interface, the input, and the output package it delivers through, starts each side of a comparison through processes, is called by a host rather than calling one, and may never reach the host above it.",
        name: "codependix-core-layer",
        to: {
          tags: [
            "name:configuration",
            "name:codependix-core",
            "name:codependix-input",
            "name:codependix-interface",
            "name:codependix-output",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:codependix-output"] },
        kind: "allow",
        message:
          "codependix-output renders and delivers what it is handed, and writes or checks the files. It reads only the contracts leaf: the core package builds each graph and the input package resolves each destination, then pass them in, so nothing here may reach either.",
        name: "codependix-output-layer",
        to: {
          tags: [
            "name:configuration",
            "name:codependix-interface",
            "name:observability",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:codependix-cli"] },
        kind: "allow",
        message:
          "The codependix chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`: interface is the contracts leaf, input resolves the config file and the command line, core runs the whole map and path, and the command-line host only parses options, prints, logs, sets the exit code, and delivers a comparison's report through the shared processes package.",
        name: "codependix-cli-layer",
        to: {
          tags: [
            "name:configuration",
            "name:codependix-core",
            "name:codependix-input",
            "name:codependix-interface",
            "name:codependix-output",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:codependix-nx"] },
        kind: "allow",
        message:
          "The codependix Nx plugin sits beside the command line on top of `interface <- input, output <- core`, runs core in-process, and lists affected projects through the shared processes package, so `@nx/devkit` never reaches a package that builds or judges a graph. It never reaches codependix-cli, and nothing in the chain may depend back on it.",
        name: "codependix-nx-layer",
        to: {
          tags: [
            "name:configuration",
            "name:codependix-core",
            "name:codependix-input",
            "name:codependix-interface",
            "name:codependix-output",
            "name:processes",
            "name:testing",
          ],
        },
      },
      // ⏲️ Codometer
      {
        from: { tags: ["name:codometer-interface"] },
        kind: "forbid",
        message:
          "The codometer chain points one way: `interface <- input, output <- core <- cli, nx`. The interface package is the leaf: it holds what a user writes, is handed, and sees, and imports nothing in the toolchain.",
        name: "codometer-interface-is-a-leaf",
        to: { id: ["!(configuration|testing)"] },
      },
      {
        from: { tags: ["name:codometer-input"] },
        kind: "allow",
        message:
          "The codometer chain points one way: `interface <- input, output <- core <- cli, nx`. The input package resolves the config file and the command line over the interface, and reaches nothing above it.",
        name: "codometer-input-layer",
        to: {
          tags: [
            "name:configuration",
            "name:codometer-interface",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:codometer-core"] },
        kind: "allow",
        message:
          "The codometer chain points one way: `interface <- input, output <- core <- cli, nx`. The core package holds every analysis and the whole run: it reads the interface, the input, the output it renders and writes through, and the shared processes package, and never reaches the hosts above it.",
        name: "codometer-core-layer",
        to: {
          tags: [
            "name:configuration",
            "name:codometer-core",
            "name:codometer-input",
            "name:codometer-interface",
            "name:codometer-output",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:codometer-output"] },
        kind: "allow",
        message:
          "The codometer chain points one way: `interface <- input, output <- core <- cli, nx`. The output package owns every render target, including report diffing, reads only the interface, and never reaches core or the hosts above it.",
        name: "codometer-output-layer",
        to: {
          tags: [
            "name:configuration",
            "name:codometer-interface",
            "name:observability",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:codometer-cli"] },
        kind: "allow",
        message:
          "The codometer chain points one way: `interface <- input, output <- core <- cli, nx`. The command-line host only parses options, prints, logs, and sets the exit code over the four packages below it; the run itself is core's.",
        name: "codometer-cli-layer",
        to: {
          tags: [
            "name:configuration",
            "name:codometer-core",
            "name:codometer-input",
            "name:codometer-interface",
            "name:codometer-output",
            "name:observability",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:codometer-nx"] },
        kind: "allow",
        message:
          "The codometer Nx plugin sits beside the command line on top of `interface <- input, output <- core`, runs core in-process, and finds the workspace's project through the shared processes package, so `@nx/devkit` never reaches a package that measures a codebase. It never reaches codometer-cli, nothing in the chain may depend back on it, and it reaches no other toolchain.",
        name: "codometer-nx-layer",
        to: {
          tags: [
            "name:configuration",
            "name:codometer-core",
            "name:codometer-input",
            "name:codometer-interface",
            "name:codometer-output",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      // 🪙 Coinagerie
      {
        from: { tags: ["name:coinagerie-interface"] },
        kind: "forbid",
        message:
          "The coinagerie chain is the ic-suite spine: `interface <- input, output <- core <- cli`. Interface is the contracts leaf, input resolves the config file and the command line, output owns every render target and the glossary comparison, core turns source into headwords and runs the whole collect, check, and write, and the command-line host only wraps it. No coinagerie package imports another toolchain; it re-implements what it needs.",
        name: "coinagerie-interface-is-a-leaf",
        to: { id: ["!(configuration|testing)"] },
      },
      {
        from: { tags: ["name:coinagerie-input"] },
        kind: "allow",
        message:
          "The coinagerie chain is the ic-suite spine: `interface <- input, output <- core <- cli`. Interface is the contracts leaf, input resolves the config file and the command line, output owns every render target and the glossary comparison, core turns source into headwords and runs the whole collect, check, and write, and the command-line host only wraps it. No coinagerie package imports another toolchain; it re-implements what it needs.",
        name: "coinagerie-input-layer",
        to: {
          tags: [
            "name:configuration",
            "name:coinagerie-interface",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:coinagerie-core"] },
        kind: "allow",
        message:
          "The coinagerie chain is the ic-suite spine: `interface <- input, output <- core <- cli`. Interface is the contracts leaf, input resolves the config file and the command line, output owns every render target and the glossary comparison, core turns source into headwords, runs the whole collect, check, and write, and compares two refs, starting each side through processes, and the command-line host only wraps it. No coinagerie package imports another toolchain; it re-implements what it needs.",
        name: "coinagerie-core-layer",
        to: {
          tags: [
            "name:configuration",
            "name:coinagerie-core",
            "name:coinagerie-input",
            "name:coinagerie-interface",
            "name:coinagerie-output",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:coinagerie-output"] },
        kind: "allow",
        message:
          "The coinagerie chain is the ic-suite spine: `interface <- input, output <- core <- cli`. Interface is the contracts leaf, input resolves the config file and the command line, output owns every render target and the glossary comparison, core turns source into headwords and runs the whole collect, check, and write, and the command-line host only wraps it. No coinagerie package imports another toolchain; it re-implements what it needs.",
        name: "coinagerie-output-layer",
        to: {
          tags: [
            "name:configuration",
            "name:coinagerie-interface",
            "name:observability",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:coinagerie-cli"] },
        kind: "allow",
        message:
          "The coinagerie chain is the ic-suite spine: `interface <- input, output <- core <- cli`. Interface is the contracts leaf, input resolves the config file and the command line, output owns every render target and the glossary comparison, core turns source into headwords and runs the whole collect, check, and write, and the command-line host only wraps it. No coinagerie package imports another toolchain; it re-implements what it needs.",
        name: "coinagerie-cli-layer",
        to: {
          tags: [
            "name:configuration",
            "name:coinagerie-core",
            "name:coinagerie-input",
            "name:coinagerie-interface",
            "name:coinagerie-output",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:coinagerie-nx"] },
        kind: "allow",
        message:
          "The coinagerie Nx plugin sits beside the command line on top of `interface <- input, output <- core`, runs core in-process, and lists affected projects through the shared processes package, so `@nx/devkit` never reaches a package that reads a codebase. It never reaches coinagerie-cli, nothing in the chain may depend back on it, and it reaches no other toolchain.",
        name: "coinagerie-nx-layer",
        to: {
          tags: [
            "name:configuration",
            "name:coinagerie-core",
            "name:coinagerie-input",
            "name:coinagerie-interface",
            "name:coinagerie-output",
            "name:observability",
            "name:processes",
            "name:testing",
          ],
        },
      },
      // 👔 Conformetry
      {
        from: { tags: ["name:conformetry-interface"] },
        kind: "forbid",
        message:
          "The conformetry chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`, and `conformetry-interface` is the contracts leaf, so it declares types and reaches nothing at all, bar the testing package its tests use.",
        name: "conformetry-interface-is-a-leaf",
        to: { id: ["!(configuration|testing)"] },
      },
      {
        from: { tags: ["name:conformetry-input"] },
        kind: "allow",
        message:
          "The conformetry chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`, and the input layer resolves the config file, the CLI flags, and the placeholder substitution every template path needs, so it reaches only the contracts leaf.",
        name: "conformetry-input-layer",
        to: {
          tags: [
            "name:configuration",
            "name:conformetry-interface",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:conformetry-core"] },
        kind: "allow",
        message:
          "The conformetry chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`, and core holds all analysis and owns the run: generation, the per-language comparisons, and validation share one package, which resolves through the input layer and renders through the output layer, so the hosts only wrap it.",
        name: "conformetry-core-layer",
        to: {
          tags: [
            "name:configuration",
            "name:conformetry-core",
            "name:conformetry-input",
            "name:conformetry-interface",
            "name:conformetry-output",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:conformetry-output"] },
        kind: "allow",
        message:
          "The conformetry chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`, and the output package owns every render target, so it renders what it is handed and reads nothing from the toolchain but the contracts leaf.",
        name: "conformetry-output-layer",
        to: {
          tags: [
            "name:configuration",
            "name:conformetry-interface",
            "name:observability",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:conformetry-cli"] },
        kind: "allow",
        message:
          "The conformetry chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`, and the command-line host holds command modules only, so it composes every layer beneath it and implements none of them.",
        name: "conformetry-cli-layer",
        to: {
          tags: [
            "name:configuration",
            "name:conformetry-core",
            "name:conformetry-input",
            "name:conformetry-interface",
            "name:conformetry-output",
            "name:observability",
            "name:testing",
          ],
        },
      },
      {
        from: { tags: ["name:conformetry-nx"] },
        kind: "allow",
        message:
          "The conformetry chain is the ic-suite spine, `interface <- input, output <- core <- cli, nx`, and the Nx plugin is a second entrypoint at the same layer as the command-line host rather than a layer of its own.",
        name: "conformetry-nx-layer",
        to: {
          tags: [
            "name:configuration",
            "name:conformetry-core",
            "name:conformetry-input",
            "name:conformetry-interface",
            "name:conformetry-output",
            "name:observability",
            "name:testing",
          ],
        },
      },
      {
        edges: { implicit: false },
        from: { tags: ["name:conformetry-examples"] },
        kind: "allow",
        message:
          "The examples package sits above every runtime package and above the Nx host, and may not import the command-line host — the claim its embedding example makes. Narrowed to explicit edges because its `implicitDependencies` entry on conformetry-cli is a task-graph dependency, so its examples re-run when the host changes, rather than an import.",
        name: "conformetry-examples-layer",
        to: {
          tags: [
            "name:configuration",
            "name:conformetry-core",
            "name:conformetry-input",
            "name:conformetry-interface",
            "name:conformetry-nx",
            "name:conformetry-output",
            "name:testing",
          ],
        },
      },
      // The infrastructure project is typed apart, `type:infrastructure`, so
      // this rule leaves it free to depend on any project, applications too.
      {
        from: { tags: ["type:package"] },
        kind: "forbid",
        message:
          "A package is shared code and must stay usable without whatever application happens to consume it.",
        name: "packages-do-not-depend-on-applications",
        to: { tags: ["type:application"] },
      },
      {
        from: { tags: ["framework:react"] },
        kind: "forbid",
        message:
          "A React project must not pull a NestJS container into a browser bundle. The interface package is the one exception: it is a NestJS command project, but its `./client` entry imports no Nest and its codegen configuration is all a client takes from it.",
        name: "react-does-not-depend-on-nestjs",
        to: { project: ["!(interface)"], tags: ["framework:nestjs"] },
      },
      ...[
        "affirmancy",
        "caelundas",
        "enumerrans",
        "lexico",
        "meanderaw",
        "sempientor",
      ].map((domain) => ({
        from: { tags: [`domain:${domain}`] },
        kind: "forbid" as const,
        message:
          "The domains share no code by design; anything genuinely common belongs in a package none of them owns.",
        name: `${domain}-does-not-reach-other-domains`,
        to: { tags: [`domain:!(${domain})`] },
      })),
      {
        from: { tags: ["name:testing"] },
        kind: "allow",
        message:
          "The testing package depends on observability and processes alone: observability for the logger token its Nest module builder mocks, processes for the fake that stands in for process execution, so every project can use it without inheriting another package.",
        name: "testing-reaches-only-observability-and-processes",
        to: {
          tags: ["name:configuration", "name:observability", "name:processes"],
        },
      },
      {
        kind: "acyclic",
        message:
          "Two projects that depend on each other cannot be built, released, or reasoned about apart. Stated here rather than left to Nx because an implicit edge closes a cycle just as a real import does, and `@nx/enforce-module-boundaries` has no import statement to flag for one.",
        name: "no-project-cycles",
      },
    ],
  },
  /**
   * Every project participates in the workspace-level graphs and boundary
   * checking, stated rather than assumed.
   *
   * `include` defaults to nothing so that participation is always declared —
   * see `DEFAULT_INCLUDE_GLOBS`. This no longer implies per-project README
   * output on its own: a project matched here that carries no
   * `codependix.config.ts` of its own contributes to the workspace-level
   * graphs below and is judged by `boundaries`, but produces no export of
   * its own. Getting one requires the project's own file, spreading
   * `projectDefaults` above.
   */
  include: ["**"],
  /**
   * The root module each NestJS application boots from, keyed by Nx project
   * name. Nothing about where one lives is assumed, so every application is
   * named here and a `framework:nestjs` project that is not is graphed as a
   * library: rooted in a synthetic module built from every module it defines.
   * `lexico-api` is left out on purpose — it has always been graphed that way,
   * and naming it would change its committed graph.
   */
  nestjsModules: {
    rootModules: {
      "caelundas-api": {
        export: "CaelundasApiModule",
        file: "src/caelundas-api.module.ts",
      },
      "caelundas-cli": {
        export: "MainModule",
        file: "src/caelundas-cli.module.ts",
      },
      "callidescope-cli": {
        export: "CallidescopeCliModule",
        file: "src/callidescope-cli.module.ts",
      },
      "callidescope-nx": {
        export: "MainModule",
        file: "src/callidescope-nx.module.ts",
      },
      "codependix-cli": {
        export: "CodependixCliModule",
        file: "src/codependix-cli.module.ts",
      },
      "codependix-nx": {
        export: "MainModule",
        file: "src/codependix-nx.module.ts",
      },
      "codometer-cli": {
        export: "CodometerCliModule",
        file: "src/codometer-cli.module.ts",
      },
      "codometer-nx": {
        export: "MainModule",
        file: "src/codometer-nx.module.ts",
      },
      "coinagerie-cli": {
        export: "CoinagerieCliModule",
        file: "src/coinagerie-cli.module.ts",
      },
      "coinagerie-nx": {
        export: "MainModule",
        file: "src/coinagerie-nx.module.ts",
      },
      "conformetry-cli": {
        export: "ConformetryCliModule",
        file: "src/conformetry-cli.module.ts",
      },
      "conformetry-nx": {
        export: "MainModule",
        file: "src/conformetry-nx.module.ts",
      },
      "enumerrans-api": {
        export: "EnumerransApiModule",
        file: "src/enumerrans-api.module.ts",
      },
      "enumerrans-cli": {
        export: "EnumerransCliModule",
        file: "src/enumerrans-cli.module.ts",
      },
      "lexico-cli": { export: "MainModule", file: "src/lexico-cli.module.ts" },
      "meanderaw-cli": {
        export: "MainModule",
        file: "src/meanderaw-cli.module.ts",
      },
    },
  },
  /**
   * All three graph types are exported once for the whole repository, each
   * spliced into its own anchor under the root README's `## 🕸️ Codependix`
   * heading.
   *
   * The anchor names are the same three `projectDefaults` uses, rather than
   * a `codependix-workspace-*` set of their own. An anchor is resolved
   * within one file, and these three are the only blocks the root
   * `README.md` carries: the workspace export writes there, and a
   * per-project export writes to its own project's README. Nothing collides
   * until the root itself gets a `codependix.config.ts` — which would then
   * be a fourth through sixth block in this same file, and would need its
   * own `path` or its own anchors.
   */
  workspace: {
    fileImports: {
      markdown: {
        anchor: "codependix-file-imports",
        path: "documentation/codebase/codependix.md",
      },
      target: "markdown",
    },
    nestjsModules: {
      markdown: {
        anchor: "codependix-nestjs-modules",
        path: "documentation/codebase/codependix.md",
      },
      target: "markdown",
    },
    nxProjects: {
      markdown: {
        anchor: "codependix-nx-projects",
        path: "documentation/codebase/codependix.md",
      },
      target: "markdown",
    },
  },
};

export default codependixConfiguration;
