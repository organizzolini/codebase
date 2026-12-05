import { projectDefaults } from "@codebase/configuration/callidescope.config";

/**
 * TODO: Measure this application's stacks, and set limits here at what they
 * measure where the workspace defaults do not fit.
 */
export default {
  ...projectDefaults,
  entryPoints: {
    ...projectDefaults.entryPoints,
    addresses: [
      "projects/meanderaw/meanderaw-web/src/routes/__root.tsx#RootDocument",
      "projects/meanderaw/meanderaw-web/src/routes/index.tsx#IndexError",
      "projects/meanderaw/meanderaw-web/src/routes/index.tsx#IndexPage",
    ],
  },
  /**
   * The generated route tree describes a code generator's output rather than
   * anything a person structured, so a depth finding there is not actionable.
   */
  exclude: ["src/routeTree.gen.ts"],
  limits: {
    maximumBreadth: 8,
    maximumDepth: 6,
  },
  render: {
    limits: {
      maximumComponentBreadth: 5,
      maximumComponentDepth: 8,
      maximumDomBreadth: 8,
      maximumDomDepth: 11,
    },
  },
};
