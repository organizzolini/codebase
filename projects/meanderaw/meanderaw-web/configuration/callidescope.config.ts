import { projectDefaults } from "@codebase/configuration/callidescope.config";

/**
 * What meanderaw-web is held to beside the workspace defaults.
 *
 * `maximumComponentDepth` and `maximumDomBreadth` are set **at** what it
 * measures: eleven components from the index page to a menu row's input, and 21
 * elements in the page's `div`, where results that never show together are summed.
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
    maximumCallableBreadth: 8,
    maximumCallableDepth: 6,

    maximumComponentBreadth: 5,
    maximumComponentDepth: 11,
    maximumDomBreadth: 21,
    maximumDomDepth: 11,
  },
};
