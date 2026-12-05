import { projectDefaults } from "@codebase/configuration/callidescope.config";

/**
 * TODO: Measure this application's stacks and set its limits at what they
 * measure, then ratchet them down from there.
 */
export default {
  ...projectDefaults,
  entryPoints: {
    ...projectDefaults.entryPoints,
    addresses: [
      "projects/caelundas/caelundas-web/src/routes/__root.tsx#RootDocument",
      "projects/caelundas/caelundas-web/src/routes/index.tsx#IndexError",
      "projects/caelundas/caelundas-web/src/routes/index.tsx#IndexPage",
      "projects/caelundas/caelundas-web/src/routes/index.tsx#IndexPending",
    ],
  },
  /**
   * The generated route tree describes a code generator's output rather than
   * anything a person structured, so a depth finding there is not actionable.
   */
  exclude: ["src/graphql/generated/**", "src/routeTree.gen.ts"],
  limits: {
    maximumBreadth: 8,
    maximumDepth: 6,
  },
  render: {
    limits: {
      maximumComponentBreadth: 9,
      maximumComponentDepth: 6,
      maximumDomBreadth: 9,
      maximumDomDepth: 11,
    },
  },
};
