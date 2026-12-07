import type { CallidescopeConfiguration } from "@callidescope/configuration";

/** Fixture trace settings. Not named `callidescope.config.ts`, or discovery reads it. */
const callidescopeConfiguration: CallidescopeConfiguration = {
  /**
   * The workspace configuration project is not a project configuration.
   *
   * Its `callidescope.config.ts` is this run's own file and sets workspace-only
   * fields (`excludeCallees`, `excludeFrom`, `write.json`) that a project file
   * must not set. When the closure reaches `configuration`, excluding
   * it here keeps the run scoped to fixture code and toolchain dependencies.
   *
   * The shared testing package is excluded for the same reason: every
   * toolchain package's `testing/setup.ts` imports it, which would otherwise
   * drag the common packages it wraps into the closure of a run about the
   * fixtures.
   */
  exclude: ["configuration/**", "projects/common/testing/**"],
  limits: {
    /**
     * The tool's own default, so the deliberately deep fixtures are findings.
     *
     * Seven frames and up are reported; `DeepStackService` and
     * `ForwardingStackService` are eight apiece, and both are meant to fail.
     */
    maximumCallableDepth: 6,
  },
  /** Where each fixture project keeps its own file, relative to its root. */
  projectConfigurationPath: "configuration/callidescope.config.ts",
  /** Where each fixture project keeps its tsconfig, relative to its root. */
  projectTsconfigPath: "configuration/tsconfig.json",
  write: {
    /** The whole run as JSON, which is the machine-readable shape. */
    json: {
      path: "projects/ic-suite/callidescope/callidescope-examples/output/report.json",
    },
    /** The printed trees, spliced between anchors. */
    markdown: {
      path: "projects/ic-suite/callidescope/callidescope-examples/output/report.md",
    },
    /** The same stacks drawn as one flowchart instead of printed. */
    mermaid: {
      path: "projects/ic-suite/callidescope/callidescope-examples/output/diagram.md",
    },
  },
};

export default callidescopeConfiguration;
