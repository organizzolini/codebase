import {
  DEFAULT_ENTRY_POINT_DECORATORS,
  DEFAULT_PROJECT_README_HEADING,
} from "@callidescope/interface";

import type {
  CallidescopeConfiguration,
  CallidescopeLimits,
  CallidescopeProjectConfiguration,
} from "@callidescope/interface";

// Breadth only descends, from what a project measures today. Depth may rise
// in the commit that lowers breadth, since narrowing a callable adds frames.

/** Starting defaults every project spreads and overrides, never ceilings. */
export const workspaceLimits = {
  /**
   * `configuration/` project's own breadth, and the number the six
   * conformetry leaf analyzers took before this ticket measured their own.
   *
   * Two, from `bodyCoAuthoredOnly` and `footerCoAuthoredOnly` in
   * `configuration/repository/commitlint.config.ts`, tied at the widest — each filters
   * trailers and checks every one of them, ordinary fan-out rather than a
   * closed enumeration. `configuration/` is judged by this number directly,
   * since it is the one traced project with no `callidescope.config.ts` of
   * its own to write a boundary-tested number into.
   */
  maximumCallableBreadth: 2,
  /**
   * The depth `projectDefaults` carries into a project that overrides nothing
   * of its own.
   *
   * Each traced project declaring its own `callidescope.config.ts` is judged by
   * that number: boundary-tested, passing at the value written and failing one
   * below. Lower a project's depth there, never here. Depth may rise in the
   * commit that lowers breadth, because narrowing a callable adds frames.
   * `nx run callidescope-cli:start -- limits --config
   * configuration/ic-suite/callidescope.config.ts` prints every number and the
   * file it is written in.
   *
   * Seventeen is this default, not the deepest stack: conformetry's projects
   * declare 24. `LexicoIngestionCommand.run`, and callidescope-nx's
   * `depthExecutor` and `breadthExecutor`, reach seventeen. Reaching 16 by collapsing one of those frames would buy
   * the number and cost the code, which is the trade this comment refuses.
   */
  maximumCallableDepth: 17,
} satisfies CallidescopeLimits;

/**
 * What a project's own `callidescope.config.ts` spreads, then overrides. See the
 * `callidescope-measure` skill.
 */
export const projectDefaults = {
  entryPoints: {
    addresses: [],
    decorators: [...DEFAULT_ENTRY_POINT_DECORATORS],
    includeExports: true,
    includeOrphans: true,
    includeTests: false,
  },
  exclude: [],
  limits: {
    /**
     * The end-of-refactor breadth. A project spreading these defaults is held
     * to it; one measuring wider writes its own number, which only descends.
     */
    maximumCallableBreadth: 8,
    /** The same ceiling for the components a React project renders. */
    maximumComponentBreadth: 8,
    maximumCallableDepth: workspaceLimits.maximumCallableDepth,
  },
  write: {
    /**
     * The report a project publishes into its own `callidescope.md`, beside its README.
     *
     * The path is read relative to the project's own root, so this reaches
     * `<project>/documentation/callidescope.md` — and a project moving its section somewhere else,
     * or writing `undefined` to publish nothing at all, is a one-line edit in
     * the file that owns the document. There is no workspace declaration left
     * that could reach the same file from the other direction.
     */
    markdown: {
      heading: DEFAULT_PROJECT_README_HEADING,
      path: "documentation/callidescope.md",
    },
    /**
     * No diagram by default.
     *
     * A project's README carries the table today and nothing else, and turning
     * a diagram on for every project at once is a decision about thirty-eight
     * documents rather than a default. A project that wants one writes it here.
     */
    mermaid: undefined,
  },
} satisfies CallidescopeProjectConfiguration;

/** Published on main only; branches run just the depth gate. */
const callidescopeConfiguration: CallidescopeConfiguration = {
  /** Conformetry's generated baselines, and what the examples and command lines write. */
  exclude: ["**/.conformetry/**", "**/output/**"],
  /**
   * `LoggerService` sits behind nearly every other callable in this
   * repository. A call to it is a fact about instrumentation, not about
   * how deep or wide the code around it is, and counting it would move
   * every other callable's depth and breadth on a change that has nothing
   * to do with them.
   */
  excludeCallees: ["LoggerService.*"],
  excludeFrom: ["configuration/ic-suite/.callidescopeignore"],
  limits: workspaceLimits,
  /**
   * Where each traced project keeps its own file, relative to the project's root.
   *
   * Never searched for. It matches `projectConfigurationPath` in this plugin's `nx.json` registration, and the plugin refuses a disagreement.
   */
  projectConfigurationPath: "configuration/callidescope.config.ts",
  /**
   * Where each traced project keeps its tsconfig, relative to the project's root.
   *
   * Never searched for. It matches `projectTsconfigPath` in this plugin's `nx.json` registration, and the plugin refuses a disagreement.
   */
  projectTsconfigPath: "configuration/tsconfig.json",
  write: {
    /**
     * The workspace-scope report in `documentation/codebase/callidescope.md`.
     *
     * The root README used to carry a fanned-out project section like any
     * other project's, because the root holds a `tsconfig.json` and so was
     * discovered as a project. What it described was the four loose
     * maintenance scripts that belonged to no other project — never the
     * workspace — and it was headed "Call stacks traced through ``", the
     * project's name being its root-relative path and the root's being empty.
     * `.callidescopeignore` now drops that project, and this destination puts
     * the whole run's report there instead: the summary, one row per project
     * against its own limit, and the findings nothing gates.
     *
     * The default heading is kept: the report's own file needs no other.
     *
     * Published by `nx run configuration:callidescope-measure:write` on main, and for the
     * same reason as the per-project sections below it, never checked on a
     * pull request.
     */
    markdown: {
      description:
        "The workspace's call graph, traced by [callidescope](../../projects/ic-suite/callidescope/callidescope-cli), regenerated by `nx run configuration:callidescope-measure:write`. Projects are listed tightest-first: the rows at the top are the ones a ratchet cannot descend past.",
      heading: DEFAULT_PROJECT_README_HEADING,
      path: "documentation/codebase/callidescope.md",
    },
  },
};

export default callidescopeConfiguration;
